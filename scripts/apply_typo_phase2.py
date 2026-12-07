#!/usr/bin/env python3
"""Validate and apply Phase 2 contextual sentence rewrites cleanly to SQLite.

Usage:
  python3 scripts/apply_typo_phase2.py --sqlite data/exam_bank.db --patches scripts/typo_phase2_patches.json --dry-run
  python3 scripts/apply_typo_phase2.py --sqlite data/exam_bank.db --patches scripts/typo_phase2_patches.json --apply
"""

from __future__ import annotations

import argparse
import json
import re
import sqlite3
from pathlib import Path
from typing import Any

REQUIRED_NONEMPTY_FIELDS: tuple[str, ...] = (
    "core_principle",
    "key_takeaway",
    "common_pitfall",
    "clinical_pearl",
    "reference",
)

ALLOWED_EXPLANATION_FIELDS: set[str] = {
    "core_principle",
    "why_correct",
    "choice_explanations",
    "key_takeaway",
    "common_pitfall",
    "clinical_pearl",
    "future_prediction",
    "reference",
}

ALLOWED_QUESTION_FIELDS: set[str] = {"question_text", "stem", "proposition"}

# Residual Phase 2 defect detectors that must be 0 after applying patches
RESIDUAL_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("bilingual_artifact", re.compile(r"[ก-์]+\s*\([A-Z][a-z]+(?:\s+[a-z]+)?\)[ก-์]|(?:โดยทั่วไป/มักจะ|รองรับ/สนับสนุน|รองรับ/ค้ำยัน|ไม่/ไม่ใช่|ไม่/ไม่ได้|สร้างขึ้น/ก่อตัว|สังเกต/ติดตาม)\s*\([A-Za-z][^)]*\)")),
    ("foreign_script", re.compile(r"[\u0600-\u06FF]+|[\u0400-\u04FF]+|[\uAC00-\uD7AF]+|\b(?:chỉ|chức|năng|cần|phải|rápido|sebelum)\b")),
    ("midword_glitch", re.compile(r"(?:แบคทีria|แมนดิบular|ลuminous|แฮnd์?|receiveจาก|ไม่help|ฟistula|sofical)")),
    ("en_conjunction", re.compile(r"(?<=[ก-์])\s*\b(?:but|usually|sufficient|especially|because|clearly|rather than|still|moreover|without|then|such as|therefore)\b\s*(?=[ก-์])")),
)


def _polarity(text: str) -> str:
    t = text.strip()
    if t.startswith("✓") or t.startswith("✅") or (re.search(r"^ถูกต้อง", t) and not re.search(r"ไม่ถูกต้อง", t[:15])):
        return "correct"
    if t.startswith("✗") or t.startswith("❌") or re.search(r"^ไม่ถูกต้อง", t):
        return "wrong"
    return "neutral"


def validate_and_prepare(
    sqlite_path: Path,
    patches: list[dict[str, Any]],
) -> tuple[list[tuple[str | None, str | None, str | None, str, int]], list[tuple[str, int, str]], bool]:
    conn = sqlite3.connect(sqlite_path)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    q_updates: list[tuple[str | None, str | None, str | None, str, int]] = []
    c_updates: list[tuple[str, int, str]] = []
    fts_dirty = False
    seen_qids: set[int] = set()

    for p in patches:
        qid = int(p["id"])
        if qid in seen_qids:
            raise RuntimeError(f"Duplicate patch for Q#{qid}")
        seen_qids.add(qid)

        if "correct_answer" in p or "new_correct_answer" in p:
            raise RuntimeError(f"Q#{qid}: Phase 2 patches must never set correct_answer")

        row = cur.execute(
            "SELECT id, question_text, stem, proposition, correct_answer, explanation FROM questions WHERE id = ?",
            (qid,),
        ).fetchone()
        if row is None:
            raise RuntimeError(f"Q#{qid} not found in SQLite")

        db_choices = {
            str(r["label"]).strip(): str(r["text"] or "")
            for r in cur.execute("SELECT label, text FROM choices WHERE question_id = ?", (qid,)).fetchall()
        }
        db_choices_upper = {k.upper(): k for k in db_choices}
        ca = str(row["correct_answer"] or "").strip()

        qt, st, pr = row["question_text"], row["stem"], row["proposition"]
        q_fields = p.get("question_fields") or {}
        unknown_qf = set(q_fields.keys()) - ALLOWED_QUESTION_FIELDS
        if unknown_qf:
            raise RuntimeError(f"Q#{qid}: disallowed question_fields {sorted(unknown_qf)}")
        if "question_text" in q_fields:
            qt = str(q_fields["question_text"]).strip()
            fts_dirty = True
        if "stem" in q_fields:
            st = str(q_fields["stem"]).strip()
            fts_dirty = True
        if "proposition" in q_fields:
            pr = str(q_fields["proposition"]).strip()
            fts_dirty = True

        # Validate no residual defect in updated question fields
        for fn, val in (("question_text", qt), ("stem", st), ("proposition", pr)):
            if val and fn in q_fields:
                for pat_name, rx in RESIDUAL_PATTERNS[:3]:
                    if rx.search(val):
                        raise RuntimeError(f"Q#{qid}.{fn}: residual {pat_name} still present in {val[:80]!r}")

        ch_patch = p.get("choices") or {}
        for lbl, new_txt in ch_patch.items():
            lu = str(lbl).strip().upper()
            if lu not in db_choices_upper:
                raise RuntimeError(f"Q#{qid}: choice label '{lbl}' not in {sorted(db_choices.keys())}")
            canon_lbl = db_choices_upper[lu]
            nt = str(new_txt).strip()
            if not nt:
                raise RuntimeError(f"Q#{qid} choice.{canon_lbl}: empty text")
            for pat_name, rx in RESIDUAL_PATTERNS[:3]:
                if rx.search(nt):
                    raise RuntimeError(f"Q#{qid} choice.{canon_lbl}: residual {pat_name} in {nt[:80]!r}")
            if nt != db_choices[canon_lbl]:
                c_updates.append((nt, qid, canon_lbl))

        expl = json.loads(row["explanation"])
        if not isinstance(expl, dict):
            raise RuntimeError(f"Q#{qid}: explanation is not JSON object")

        upd = p.get("updated_fields") or {}
        unknown_ef = set(upd.keys()) - ALLOWED_EXPLANATION_FIELDS
        if unknown_ef:
            raise RuntimeError(f"Q#{qid}: disallowed explanation fields {sorted(unknown_ef)}")

        orig_ce = expl.get("choice_explanations") or {}
        orig_ce_upper = {str(k).strip().upper(): str(v or "") for k, v in orig_ce.items()}

        for fk, fv in upd.items():
            if fk == "choice_explanations":
                if not isinstance(fv, dict) or not fv:
                    raise RuntimeError(f"Q#{qid}: choice_explanations must be non-empty dict")
                merged_ce = dict(orig_ce)
                for ck, cv in fv.items():
                    cu = str(ck).strip().upper()
                    if cu not in db_choices_upper:
                        raise RuntimeError(f"Q#{qid}: CE key '{ck}' not in choices {sorted(db_choices.keys())}")
                    canon_ck = db_choices_upper[cu]
                    old_val = orig_ce_upper.get(cu, "")
                    new_val = str(cv).strip()
                    if not new_val:
                        raise RuntimeError(f"Q#{qid} CE[{canon_ck}]: empty value")
                    if _polarity(old_val) != _polarity(new_val):
                        raise RuntimeError(
                            f"Q#{qid} CE[{canon_ck}]: polarity changed ({_polarity(old_val)} -> {_polarity(new_val)})"
                        )
                    for pat_name, rx in RESIDUAL_PATTERNS:
                        if rx.search(new_val):
                            raise RuntimeError(f"Q#{qid} CE[{canon_ck}]: residual {pat_name} in {new_val[:100]!r}")
                    merged_ce[canon_ck] = new_val
                expl["choice_explanations"] = merged_ce
            else:
                if not isinstance(fv, str) or not fv.strip():
                    raise RuntimeError(f"Q#{qid}.{fk}: must be non-empty string")
                nv = fv.strip()
                for pat_name, rx in RESIDUAL_PATTERNS:
                    if rx.search(nv):
                        raise RuntimeError(f"Q#{qid}.{fk}: residual {pat_name} in {nv[:100]!r}")
                expl[fk] = nv

        # Verify required fields & final CE integrity
        for req in REQUIRED_NONEMPTY_FIELDS:
            if not str(expl.get(req) or "").strip():
                raise RuntimeError(f"Q#{qid}: missing/empty required field '{req}'")
        ce_final = expl.get("choice_explanations") or {}
        if {k.upper() for k in ce_final.keys()} != set(db_choices_upper.keys()):
            raise RuntimeError(f"Q#{qid}: final CE keys mismatch")
        if str(expl.get("correct_answer") or "").strip().upper() not in ("", ca.upper()):
            raise RuntimeError(f"Q#{qid}: explanation.correct_answer mismatch")

        new_expl_str = json.dumps(expl, ensure_ascii=False)
        if q_fields or upd:
            q_updates.append((qt, st, pr, new_expl_str, qid))

    conn.close()
    return q_updates, c_updates, fts_dirty


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--sqlite", default="data/exam_bank.db")
    parser.add_argument("--patches", default="scripts/typo_phase2_patches.json")
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    if args.apply and args.dry_run:
        raise SystemExit("Specify either --apply or --dry-run, not both")

    data = json.loads(Path(args.patches).read_text(encoding="utf-8"))
    patches = data.get("patches") if isinstance(data, dict) else data
    if not isinstance(patches, list):
        raise SystemExit("Invalid patches format")

    q_updates, c_updates, fts_dirty = validate_and_prepare(Path(args.sqlite), patches)
    print(f"Validated {len(patches)} patches -> {len(q_updates)} question updates, {len(c_updates)} choice updates (fts_dirty={fts_dirty})")

    if args.apply:
        conn = sqlite3.connect(args.sqlite)
        cur = conn.cursor()
        cur.executemany(
            "UPDATE questions SET question_text = ?, stem = ?, proposition = ?, explanation = ? WHERE id = ?",
            q_updates,
        )
        cur.executemany(
            "UPDATE choices SET text = ? WHERE question_id = ? AND label = ?",
            c_updates,
        )
        if fts_dirty:
            cur.execute("INSERT INTO questions_fts(questions_fts) VALUES('rebuild')")
        conn.commit()
        conn.close()
        print("Applied Phase 2 updates cleanly.")


if __name__ == "__main__":
    main()
