#!/usr/bin/env python3
"""Validate and apply explanation patches (Q#1674 + audited contradictions) to SQLite and PostgreSQL batches."""

from __future__ import annotations

import argparse
import json
import re
import sqlite3
from pathlib import Path
from typing import Any

APPROVED_CA_OVERRIDES: dict[int, str] = {
    342: "ก",
    970: "2",
    1383: "C",
    1741: "5",
    1936: "3",
    1941: "b",
}

GARBLED_BLOCKLIST: tuple[str, ...] = (
    "ทางเดินอาหารล่าง",
    "คอนครีตเมทัลโพสต์",
    "ช่องไซนัสแอ้นทรีย์",
    "การั่วด",
    "ฟันมolar",
    "มolars",
    "ทำรากฟันเทียม (post",
    "ความวาเคราะห์ผิว",
    "ในทางอนามัยและวิทยาเวชศาสตร์ฟัน",
)

REQUIRED_NONEMPTY_FIELDS: tuple[str, ...] = (
    "core_principle",
    "key_takeaway",
    "common_pitfall",
    "clinical_pearl",
    "reference",
)

DOLLAR_TAG = "$json_nl$"


def load_patches(patches_path: Path) -> list[dict[str, Any]]:
    data = json.loads(patches_path.read_text(encoding="utf-8"))
    patches = data.get("patches")
    if not isinstance(patches, list):
        raise ValueError(f"Expected 'patches' list in {patches_path}")
    return patches


def validate_and_prepare(
    sqlite_path: Path,
    patches: list[dict[str, Any]],
) -> tuple[list[tuple[int, str | None, str]], list[int]]:
    """Validate all patches against SQLite and return prepared updates + skipped QIDs."""
    conn = sqlite3.connect(sqlite_path)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    updated_rows: list[tuple[int, str | None, str]] = []
    skipped_qids: list[int] = []

    for patch in patches:
        qid = int(patch["id"])
        is_skip = bool(patch.get("skip", False))
        new_ca_raw = (patch.get("new_correct_answer") or "").strip()
        upd = patch.get("updated_fields") or {}

        if is_skip:
            if qid in APPROVED_CA_OVERRIDES or qid == 1674:
                raise RuntimeError(f"Q#{qid}: skip=True is forbidden on override/flagship question")
            if new_ca_raw or upd:
                raise RuntimeError(f"Q#{qid}: skip=True cannot carry new_correct_answer or updated_fields")
            skipped_qids.append(qid)
            continue

        if new_ca_raw:
            if qid not in APPROVED_CA_OVERRIDES:
                raise RuntimeError(f"Q#{qid}: unauthorized new_correct_answer='{new_ca_raw}'")
            if new_ca_raw != APPROVED_CA_OVERRIDES[qid]:
                raise RuntimeError(
                    f"Q#{qid}: new_correct_answer='{new_ca_raw}' != approved '{APPROVED_CA_OVERRIDES[qid]}'"
                )
        elif qid in APPROVED_CA_OVERRIDES:
            raise RuntimeError(f"Q#{qid}: missing required approved new_correct_answer='{APPROVED_CA_OVERRIDES[qid]}'")

        if not upd:
            raise RuntimeError(f"Q#{qid}: skip=False but updated_fields is empty")

        row = cur.execute(
            "SELECT id, correct_answer, explanation FROM questions WHERE id = ?",
            (qid,),
        ).fetchone()
        if row is None:
            raise RuntimeError(f"Q#{qid} not found in {sqlite_path}")

        db_choices = {
            str(r["label"]).strip().upper(): str(r["label"]).strip()
            for r in cur.execute("SELECT label FROM choices WHERE question_id = ?", (qid,)).fetchall()
        }
        old_ca = str(row["correct_answer"] or "").strip()
        final_ca = new_ca_raw if new_ca_raw else old_ca
        if final_ca.upper() not in db_choices:
            raise RuntimeError(f"Q#{qid}: final_ca '{final_ca}' not in choices {sorted(db_choices.values())}")
        final_ca = db_choices[final_ca.upper()]

        expl = json.loads(row["explanation"])
        if not isinstance(expl, dict):
            raise RuntimeError(f"Q#{qid}: explanation is not a JSON object")

        allowed_fields = {
            "core_principle",
            "key_takeaway",
            "common_pitfall",
            "clinical_pearl",
            "why_correct",
            "reference",
            "choice_explanations",
        }
        unknown = set(upd.keys()) - allowed_fields
        if unknown:
            raise RuntimeError(f"Q#{qid}: unexpected patch field(s): {sorted(unknown)}")

        for fk, fv in upd.items():
            if fk == "choice_explanations":
                if not isinstance(fv, dict) or not fv:
                    raise RuntimeError(f"Q#{qid}: choice_explanations must be non-empty dict")
                norm_ce: dict[str, str] = {}
                for ck, cv in fv.items():
                    cu = str(ck).strip().upper()
                    if cu not in db_choices:
                        raise RuntimeError(f"Q#{qid}: CE key '{ck}' not in choices {sorted(db_choices.values())}")
                    norm_ce[db_choices[cu]] = str(cv).strip()
                expl["choice_explanations"] = norm_ce
            else:
                if not isinstance(fv, str) or not fv.strip():
                    raise RuntimeError(f"Q#{qid}: field '{fk}' must be non-empty string")
                expl[fk] = fv.strip()

        expl["correct_answer"] = final_ca

        # Structural validation on final merged explanation
        ce_final = expl.get("choice_explanations")
        if not isinstance(ce_final, dict) or not ce_final:
            raise RuntimeError(f"Q#{qid}: final choice_explanations missing/empty")

        ce_upper = {str(k).strip().upper(): str(v or "").strip() for k, v in ce_final.items()}
        if set(ce_upper.keys()) != set(db_choices.keys()):
            raise RuntimeError(
                f"Q#{qid}: final CE keys {sorted(ce_upper.keys())} != choices {sorted(db_choices.keys())}"
            )

        for lbl_u, txt in ce_upper.items():
            is_correct_lbl = lbl_u == final_ca.upper()
            has_check = txt.startswith("✓") or txt.startswith("✅") or bool(
                re.search(r"^ถูกต้อง", txt) and not re.search(r"ไม่ถูกต้อง", txt[:15])
            )
            has_cross = txt.startswith("✗") or txt.startswith("❌") or bool(re.search(r"^ไม่ถูกต้อง", txt))
            if is_correct_lbl:
                if not has_check or has_cross:
                    raise RuntimeError(f"Q#{qid} [{lbl_u}]: CA choice explanation must mark ✓ ถูกต้อง: {txt[:80]}")
            else:
                if has_check or not has_cross:
                    raise RuntimeError(f"Q#{qid} [{lbl_u}]: non-CA choice explanation must mark ✗ ไม่ถูกต้อง: {txt[:80]}")

        for req_f in REQUIRED_NONEMPTY_FIELDS:
            val = str(expl.get(req_f) or "").strip()
            if not val:
                raise RuntimeError(f"Q#{qid}: required field '{req_f}' is empty after merge")

        new_expl_json = json.dumps(expl, ensure_ascii=False)
        for bad in GARBLED_BLOCKLIST:
            if bad in new_expl_json:
                raise RuntimeError(f"Q#{qid}: garbled/hallucinated phrase '{bad}' remains in merged JSON")
        if DOLLAR_TAG in new_expl_json or DOLLAR_TAG in final_ca:
            raise RuntimeError(f"Q#{qid}: forbidden dollar tag {DOLLAR_TAG} present")

        updated_rows.append((qid, final_ca if new_ca_raw else None, new_expl_json))

    conn.close()
    return updated_rows, skipped_qids


def apply_sqlite(sqlite_path: Path, updated_rows: list[tuple[int, str | None, str]]) -> None:
    conn = sqlite3.connect(sqlite_path)
    cur = conn.cursor()
    for qid, new_ca, new_expl_json in updated_rows:
        if new_ca is not None:
            cur.execute(
                "UPDATE questions SET correct_answer = ?, explanation = ? WHERE id = ?",
                (new_ca, new_expl_json, qid),
            )
        else:
            cur.execute(
                "UPDATE questions SET explanation = ? WHERE id = ?",
                (new_expl_json, qid),
            )
    conn.commit()
    integ = cur.execute("PRAGMA integrity_check").fetchone()[0]
    if integ != "ok":
        conn.close()
        raise RuntimeError(f"SQLite PRAGMA integrity_check failed after update: {integ}")
    conn.close()


def dump_postgres_sql(
    updated_rows: list[tuple[int, str | None, str]],
    out_dir: Path,
    batch_size: int = 25,
) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob("pg_batch_*.sql"):
        old.unlink()

    statements: list[str] = []
    for qid, new_ca, new_expl_json in updated_rows:
        assert DOLLAR_TAG not in new_expl_json, f"Dollar-quote collision on Q#{qid}"
        if new_ca is not None:
            statements.append(
                f"UPDATE questions SET correct_answer = {DOLLAR_TAG}{new_ca}{DOLLAR_TAG}, "
                f"explanation = {DOLLAR_TAG}{new_expl_json}{DOLLAR_TAG} WHERE id = {qid};"
            )
        else:
            statements.append(
                f"UPDATE questions SET explanation = {DOLLAR_TAG}{new_expl_json}{DOLLAR_TAG} WHERE id = {qid};"
            )

    files: list[Path] = []
    for idx in range(0, len(statements), batch_size):
        chunk = statements[idx : idx + batch_size]
        batch_num = (idx // batch_size) + 1
        p = out_dir / f"pg_batch_{batch_num:02d}.sql"
        p.write_text("BEGIN;\n" + "\n".join(chunk) + "\nCOMMIT;\n", encoding="utf-8")
        files.append(p)
    return files


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate and apply explanation contradiction fixes.")
    parser.add_argument("--sqlite", default="data/exam_bank.db", help="Path to SQLite database")
    parser.add_argument(
        "--patches",
        default="scripts/core_explanation_patches.json",
        help="Path to core_explanation_patches.json",
    )
    parser.add_argument("--dry-run", action="store_true", help="Validate only without modifying SQLite")
    parser.add_argument("--apply-sqlite", action="store_true", help="Apply validated patches to SQLite")
    parser.add_argument("--dump-pg-sql", default="", help="Directory to dump batched PostgreSQL SQL files")
    parser.add_argument("--batch-size", type=int, default=25, help="Statements per PostgreSQL batch file")
    args = parser.parse_args()

    sqlite_path = Path(args.sqlite)
    patches = load_patches(Path(args.patches))
    updated_rows, skipped_qids = validate_and_prepare(sqlite_path, patches)
    ca_updates = [qid for qid, new_ca, _ in updated_rows if new_ca is not None]

    print(
        f"Validated {len(patches)} patch entries: "
        f"{len(updated_rows)} updates ({len(ca_updates)} CA overrides: {ca_updates}), "
        f"{len(skipped_qids)} skipped."
    )

    if args.apply_sqlite and not args.dry_run:
        apply_sqlite(sqlite_path, updated_rows)
        print(f"Applied {len(updated_rows)} updates cleanly to {sqlite_path} (integrity_check=ok).")

    if args.dump_pg_sql:
        files = dump_postgres_sql(updated_rows, Path(args.dump_pg_sql), batch_size=args.batch_size)
        print(f"Dumped {len(files)} PostgreSQL batch files to {args.dump_pg_sql}:")
        for f in files:
            print(f"  - {f}")


if __name__ == "__main__":
    main()
