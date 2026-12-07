#!/usr/bin/env python3
"""Phase 3: Residual typo cleanup for subtle Thai, OCR, and Thai-Latin split glitches.

Usage:
  python3 scripts/fix_typo_phase3_residual.py --sqlite data/exam_bank.db --dry-run --diff-out /tmp/phase3_diff.txt
  python3 scripts/fix_typo_phase3_residual.py --sqlite data/exam_bank.db --apply
"""

from __future__ import annotations

import argparse
import json
import re
import sqlite3
from pathlib import Path

ORDERED_LITERAL_RULES: list[tuple[str, str]] = [
    # 1. Specific multi-word / contextual fixes FIRST (before shorter rules)
    ("แผ่นอะคริลิกหนำบริเวณฝาเหลืองหลัง", "แผ่นอะคริลิกหนาบริเวณฟันหลัง"),
    (
        "Cavity test / Cavity rest (การสะเทำะฟันเพื่อดูอาการปวด",
        "Cavity test (การกรอทดสอบเนื้อฟันโดยไม่ฉีดยาชาเพื่อดูอาการปวด",
    ),
    (
        "น้ำยาทำเคลือบฟลูออไรด์ที่ทันตแพทย์เป็นผู้ทำในคลินิก",
        "น้ำยาทาเคลือบฟลูออไรด์ที่ทันตแพทย์เป็นผู้ทาในคลินิก",
    ),
    ("เงาามีวัสดุเกะกะสบรถบดเคี้ยวผิดปกติ", "มีวัสดุอุดสูงหรือจุดสบกระแทกผิดปกติ"),
    ("มักมีวงแหวนอมbered", "มักมีสีเหลืองอำพัน (amber-colored)"),
    ("หรือไม่สstrut eruptions", "หรือไม่ขึ้นตามปกติ"),
    (
        "ซีเมนต์ยึดติด(resin cement)อิทธิพลของสี โครงสร้าง",
        "ซีเมนต์ยึดติด (resin cement) เนื่องจากโครงสร้าง",
    ),
    (
        "โรคแพ้ภูมิตัวเองเช่น (Autoimmune such as) SLE",
        "โรคแพ้ภูมิตัวเอง (Autoimmune disease) เช่น SLE",
    ),
    ("ส่วนตรงนี้/บริเวณนี้ผุและ expose", "ส่วนตำแหน่งนี้ผุและ expose"),
    ("สภาวะIrreversible pulpitis (irreversible pulpitis)", "สภาวะ Irreversible pulpitis"),
    ("Myofascial pain (หรือ Myofascial pain)", "Myofascial pain"),
    ("Myofascial pain (Myofascial pain)", "Myofascial pain"),
    ("long buccal nerve (buccal nerve)", "long buccal nerve"),
    ("ไม่ใช่/แทนที่จะเป็นเป็นหลัก", "ไม่ใช่เป็นหลัก"),
    ("ไม่ใช่/แทนที่จะเป็น", " ไม่ใช่"),
    ("ข้อมูล3 มิติ (3D) (3D)", "ข้อมูล 3 มิติ (3D)"),
    ("ประเมิน3 มิติ (3D) (3D)", "ประเมิน 3 มิติ (3D)"),
    ("(3D) (3D)", "(3D)"),
    ("(NSAIDs) (NSAIDs)", "(NSAIDs)"),
    ("(lingual)ของฟันน้ำนม", "(lingual) ของฟันน้ำนม"),
    # 2. Residual fix_thai_typos.py corruptions
    ("โน้มน้ำว", "โน้มน้าว"),
    ("แอนำฟิแล็กซิส", "แอนาฟิแล็กซิส"),
    ("แรงเสียดทำน", "แรงเสียดทาน"),
    ("กะเทำะกระดูก", "กะเทาะกระดูก"),
    ("กะเทำะอุดเดิม", "กะเทาะวัสดุอุดเดิม"),
    ("เทำ", "เทา"),
    ("หนำ", "หนา"),
    ("ระนำบ", "ระนาบ"),
    ("พรรณนำ", "พรรณนา"),
    ("คมนำคม", "คมนาคม"),
    ("สนุกสนำน", "สนุกสนาน"),
    ("ชำนำญ", "ชำนาญ"),
    ("อนำโทมิ", "อนาโตมี"),
    ("นำโน", "นาโน"),
    ("นำยกทันตแพทยสภา", "นายกทันตแพทยสภา"),
    ("นำย เอ", "นาย เอ"),
    ("splint นำน", "splint นาน"),
    ("เสียวฟันนำนถึง", "เสียวฟันนานถึง"),
    ("น้ำเย็นนำนถึง", "น้ำเย็นนานถึง"),
    ("ฟลูออไรด์นำนพอ", "ฟลูออไรด์นานพอ"),
    ("่นำจะเป็น", "น่าจะเป็น"),
    ("่นำจะ ", "น่าจะ "),
    ("ปัจจุบันทำนแคลเซียม", "ปัจจุบันทานแคลเซียม"),
    ("ผู้ป่วยทำนแคลเซียม", "ผู้ป่วยทานแคลเซียม"),
    ("ผู้ป่วยทำนแค่แคลเซียม", "ผู้ป่วยทานแค่แคลเซียม"),
    ("ยาที่ทำนประจำ", "ยาที่ทานประจำ"),
    ("เมื่อทำน Antibiotic", "เมื่อทาน Antibiotic"),
    ("ครีมทำซ้ำๆ", "ครีมทาซ้ำๆ"),
    ("เฉพาะครีมทำ ", "เฉพาะครีมทา "),
    ("วาร์นิชทำโดยทันตแพทย์", "วาร์นิชทาโดยทันตแพทย์"),
    ("ทันตแพทย์ทำเฉพาะที่คลินิก", "ทันตแพทย์ทาเฉพาะที่คลินิก"),
    ("ทำฟลูออไรด์", "ทาฟลูออไรด์"),
    ("pencil ทำที่แผล", "pencil ทาที่แผล"),
    ("acyclovir ทำบริเวณแผล", "acyclovir ทาบริเวณแผล"),
    # Missing อ after เพื่อ/เมื่อ
    ("เมื่ออกจาก", "เมื่อออกจาก"),
    ("เพื่ออกแบบ", "เพื่อออกแบบ"),
    ("เมื่ออกแบบ", "เมื่อออกแบบ"),
    ("เพื่ออกกฎหมาย", "เพื่อออกกฎหมาย"),
    ("เพื่อุด", "เพื่ออุด"),
    ("เพื่อธิบาย", "เพื่ออธิบาย"),
    ("เมื่อาการ", "เมื่ออาการ"),
    ("เพื่อาการ", "เพื่ออาการ"),
    ("เมื่อายุ", "เมื่ออายุ"),
    ("เมื่อักเสบ", "เมื่ออักเสบ"),
    ("เมื่อ้าปาก", "เมื่ออ้าปาก"),
    ("เมื่อยู่ใน", "เมื่ออยู่ใน"),
    ("เมื่อัตรา", "เมื่ออัตรา"),
    # 3. Invalid Thai clusters & residual clinical/OCR typos
    ("ไฟิล์", "ไฟล์"),
    ("ไปิ", "ไป"),
    ("ใตัว้สดุ", "ใต้วัสดุ"),
    ("แดนต์ิน", "เดนติน"),
    ("แแบบ", "แบบ"),
    ("การรักษาราคฟัน", "การรักษารากฟัน"),
    ("คลิกนิก", "คลินิก"),
    ("จินิจฉัย", "วินิจฉัย"),
    ("เขี้ยวแท่", "เขี้ยวแท้"),
    ("กระดูกท้ายท้อง", "กระดูกท้ายทอย"),
    ("ยาหยดแก้หัวด", "ยาหยดแก้หวัด"),
    ("เฉียบพันธุ์", "เฉียบพลัน"),
    ("ภูมิคุมกัน", "ภูมิคุ้มกัน"),
    ("แพ้ penicillin แบบมีผื่นผะอื่น", "แพ้ penicillin แบบมีผื่นคันเฉียบพลัน"),
    ("ความเสี่ย่", "ความเสี่ยง"),
    ("ฟันบรินอลิซิส", "ไฟบริโนไลซิส (fibrinolysis)"),
    ("และข้องระบุการใช้", "และข้อ ง ระบุการใช้"),
    ("ทำให้ดินท่อเหงือกเปิด", "ทำให้ท่อเนื้อฟัน (dentinal tubules) เปิด"),
    ('ช"อยจับคู*', "ช้อยส์จับคู่"),
    ("แบบโกล์ซีนอินซัวส์", "แบบกลาสไอโอโนเมอร์ (Glass ionomer)"),
    ("รังสีเงาเหวี่ยง", "เงารังสีโปร่งแสง (radiolucency)"),
    ("ขอบล่างของข mandible", "ขอบล่างของขากรรไกรล่าง (mandible)"),
    ("ต่ำำ", "ต่ำ"),
    ("เกิดเกิดdefective", "เกิด defective"),
    ("เกิดเกิด defective", "เกิด defective"),
    # 4. Mid-word Thai-Latin glitches & stray foreign words
    ("ทrombotic", "thrombotic"),
    ("ไฟโบรsis", "fibrous"),
    ("ฮีมโoglobin", "hemoglobin"),
    ("สplenomegaly", "splenomegaly"),
    ("ทranslucency", "translucency"),
    ("คอndyle", "condyle"),
    ("การรaline", "การ reline"),
    ("โพรosity", "porosity"),
    ("พterygoig", "pterygoid"),
    ("เมื่อพulp", "เมื่อ pulp"),
    ("ระบุพulp", "ระบุ pulp"),
    ("เกิดพattern", "เกิด pattern"),
    ("เกิดฟluorosis", "เกิด fluorosis"),
    ("เอนโดcondral", "endochondral"),
    ("ของฟrenum", "ของ frenum"),
    ("ใช้ cho Office bleach", "ใช้สำหรับ In-office bleaching"),
    ("แห้งขาวเป็นแถบ like in the picture", "แห้งขาวเป็นแถบดังในภาพ"),
    ("รองรับเรซินคอมโพสิตได้ alone หากอุด", "รองรับเรซินคอมโพสิตได้เพียงลำพัง หากอุด"),
]

_DOUBLE_SPACE_MAICHAI = re.compile(r" {2,}(?=ไม่ใช่)|(?<=ไม่ใช่) {2,}")


def clean_text(text: str | None) -> str | None:
    if not text:
        return text
    out = text
    had_maichai_slash = "ไม่ใช่/แทนที่จะเป็น" in out
    for old, new in ORDERED_LITERAL_RULES:
        if old in out:
            out = out.replace(old, new)
    if had_maichai_slash:
        out = _DOUBLE_SPACE_MAICHAI.sub(" ", out)
    return out


def clean_explanation(raw: str | None) -> tuple[str | None, list[tuple[str, str, str]]]:
    if not raw:
        return raw, []
    try:
        obj = json.loads(raw)
    except Exception:
        cleaned = clean_text(raw)
        return cleaned, [("raw", raw, cleaned)] if cleaned != raw else []

    if not isinstance(obj, dict):
        return raw, []

    diffs: list[tuple[str, str, str]] = []

    def walk(node: object, path: str) -> object:
        if isinstance(node, str):
            new_s = clean_text(node) or ""
            if new_s != node:
                diffs.append((path, node, new_s))
            return new_s
        if isinstance(node, list):
            return [walk(item, f"{path}[{i}]") for i, item in enumerate(node)]
        if isinstance(node, dict):
            out_d = {}
            for k, v in node.items():
                if k == "correct_answer":
                    out_d[k] = v
                else:
                    out_d[k] = walk(v, f"{path}.{k}" if path else k)
            return out_d
        return node

    new_obj = walk(obj, "explanation")
    if not diffs:
        return raw, []
    serialized = json.dumps(new_obj, ensure_ascii=False)
    json.loads(serialized)  # Assert valid JSON round-trip
    return serialized, diffs


def rebuild_fts(cur: sqlite3.Cursor) -> None:
    cur.execute("DROP TRIGGER IF EXISTS questions_fts_ai")
    cur.execute("DROP TRIGGER IF EXISTS questions_fts_ad")
    cur.execute("DROP TRIGGER IF EXISTS questions_fts_au")
    cur.execute("DROP TABLE IF EXISTS questions_fts")
    cur.execute(
        """
        CREATE VIRTUAL TABLE questions_fts USING fts5(
            question_text,
            stem,
            proposition,
            category,
            task,
            content='questions',
            content_rowid='id',
            tokenize='trigram'
        )
        """
    )
    cur.execute(
        "INSERT INTO questions_fts(rowid, question_text, stem, proposition, category, task) "
        "SELECT id, question_text, IFNULL(stem,''), IFNULL(proposition,''), category, task FROM questions"
    )
    cur.execute(
        """
        CREATE TRIGGER questions_fts_ai AFTER INSERT ON questions BEGIN
            INSERT INTO questions_fts(rowid, question_text, stem, proposition, category, task)
            VALUES (new.id, new.question_text, IFNULL(new.stem,''), IFNULL(new.proposition,''), new.category, new.task);
        END
        """
    )
    cur.execute(
        """
        CREATE TRIGGER questions_fts_ad AFTER DELETE ON questions BEGIN
            INSERT INTO questions_fts(questions_fts, rowid, question_text, stem, proposition, category, task)
            VALUES ('delete', old.id, old.question_text, IFNULL(old.stem,''), IFNULL(old.proposition,''), old.category, old.task);
        END
        """
    )
    cur.execute(
        """
        CREATE TRIGGER questions_fts_au AFTER UPDATE ON questions BEGIN
            INSERT INTO questions_fts(questions_fts, rowid, question_text, stem, proposition, category, task)
            VALUES ('delete', old.id, old.question_text, IFNULL(old.stem,''), IFNULL(old.proposition,''), old.category, old.task);
            INSERT INTO questions_fts(rowid, question_text, stem, proposition, category, task)
            VALUES (new.id, new.question_text, IFNULL(new.stem,''), IFNULL(new.proposition,''), new.category, new.task);
        END
        """
    )


def run(sqlite_path: Path, apply: bool, diff_out: Path | None) -> None:
    conn = sqlite3.connect(sqlite_path)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    q_rows = cur.execute(
        "SELECT id, question_text, stem, proposition, explanation FROM questions ORDER BY id"
    ).fetchall()
    c_rows = cur.execute(
        "SELECT id, question_id, label, text FROM choices ORDER BY question_id, id"
    ).fetchall()

    diff_lines: list[str] = []
    q_updates: list[tuple[str | None, str | None, str | None, str | None, int]] = []
    c_updates: list[tuple[str | None, int]] = []
    touched_qids: set[int] = set()

    for r in q_rows:
        qid = r["id"]
        qt0, st0, pr0, ex0 = r["question_text"], r["stem"], r["proposition"], r["explanation"]
        qt1 = clean_text(qt0)
        st1 = clean_text(st0)
        pr1 = clean_text(pr0)
        ex1, ex_diffs = clean_explanation(ex0)

        if (qt1 != qt0) or (st1 != st0) or (pr1 != pr0) or bool(ex_diffs):
            touched_qids.add(qid)
            q_updates.append((qt1, st1, pr1, ex1, qid))
            for fname, oldv, newv in [("question_text", qt0, qt1), ("stem", st0, st1), ("proposition", pr0, pr1)]:
                if oldv != newv:
                    diff_lines.append(f"[Q#{qid} question.{fname}]\n  - {oldv}\n  + {newv}\n")
            for fpath, oldv, newv in ex_diffs:
                diff_lines.append(f"[Q#{qid} {fpath}]\n  - {oldv}\n  + {newv}\n")

    for r in c_rows:
        cid, qid, lbl, txt0 = r["id"], r["question_id"], r["label"], r["text"]
        txt1 = clean_text(txt0)
        if txt1 != txt0:
            touched_qids.add(qid)
            c_updates.append((txt1, cid))
            diff_lines.append(f"[Q#{qid} choice.{lbl} (cid={cid})]\n  - {txt0}\n  + {txt1}\n")

    summary = (
        f"Phase 3 summary: {len(q_updates)} question rows, {len(c_updates)} choice rows "
        f"across {len(touched_qids)} unique QIDs (mode={'APPLY' if apply else 'DRY-RUN'})."
    )
    print(summary)

    if diff_out is not None:
        diff_out.write_text(summary + "\n\n" + "\n".join(diff_lines), encoding="utf-8")
        print(f"Wrote diff report to {diff_out} ({len(diff_lines)} field changes)")

    if apply:
        cur.execute("DROP TRIGGER IF EXISTS questions_fts_ai")
        cur.execute("DROP TRIGGER IF EXISTS questions_fts_ad")
        cur.execute("DROP TRIGGER IF EXISTS questions_fts_au")
        cur.execute("DROP TABLE IF EXISTS questions_fts")
        cur.executemany(
            "UPDATE questions SET question_text = ?, stem = ?, proposition = ?, explanation = ? WHERE id = ?",
            q_updates,
        )
        cur.executemany("UPDATE choices SET text = ? WHERE id = ?", c_updates)
        rebuild_fts(cur)
        conn.commit()
        print("Applied Phase 3 updates and rebuilt FTS5 trigram index + triggers.")

    conn.close()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--sqlite", default="data/exam_bank.db")
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--diff-out", default=None)
    args = parser.parse_args()

    if args.apply and args.dry_run:
        raise SystemExit("Specify either --apply or --dry-run, not both")

    diff_path = Path(args.diff_out) if args.diff_out else None
    run(Path(args.sqlite), apply=bool(args.apply), diff_out=diff_path)


if __name__ == "__main__":
    main()
