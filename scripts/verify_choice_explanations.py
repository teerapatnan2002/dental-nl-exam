#!/usr/bin/env python3
"""Regression verifier checking all 2,443 questions for choice-to-explanation and key integrity."""

import argparse
import json
import re
import sqlite3
from itertools import permutations
from pathlib import Path

EXPECTED_80_QIDS = {
    163, 270, 344, 518, 585, 604, 655, 664, 667, 737, 782, 847, 985, 1063,
    1147, 1447, 1457, 1484, 1486, 1530, 1670, 1672, 1766, 1769, 1815, 1816,
    1817, 1852, 1902, 1914, 1915, 1918, 1919, 1921, 1927, 1929, 2062, 2123,
    2205, 2206, 2211, 2401, 2405, 2406, 2411, 2412, 2413, 2414, 2415, 2416,
    2420, 2421, 2430, 2431, 2432, 2433, 2434, 2435, 2436, 2440, 2441, 2442,
    2446, 2450, 2451, 2452, 2453, 2454, 2455, 2470, 2472, 2473, 2474, 2475,
    2476, 2480, 2481, 2482, 2483, 2484,
}

STOP_EN = {
    "the", "and", "for", "with", "from", "that", "this", "are", "was", "were",
    "not", "can", "may", "use", "used", "using", "have", "has", "had", "all",
    "one", "two", "per", "day", "more", "less", "than", "high", "low", "type",
    "class", "grade", "stage", "tooth", "teeth", "dental", "root", "canal",
    "crown", "bone", "lesion", "pain", "patient", "treatment", "normal",
    "increase", "decrease", "test", "exam", "case", "option", "choice", "left",
    "right", "upper", "lower", "first", "second", "third", "only", "most",
    "best", "non", "pre", "post", "sub", "over", "under", "anti", "auto",
    "intra", "extra", "inter", "para", "peri", "endo", "exo", "hemi", "poly",
    "mono", "multi", "micro", "macro",
}


def strip_prefix(text: str) -> str:
    return re.sub(r"^[✓✗✅❌\s]*(ไม่ถูกต้อง|ถูกต้อง)?[\s—:\-–()]*", "", str(text).strip())


def is_placeholder(choice_text: str) -> bool:
    t = choice_text.strip()
    if not t or set(t) <= {".", "…", "-", "—", " "}:
        return True
    return "ไม่มีข้อมูล" in t or "ไม่ระบุ" in t or "ต้นฉบับ" in t


def get_sig_terms(text: str) -> set[str]:
    low = text.lower()
    terms: set[str] = set()
    for m in re.findall(r"[a-z][a-z0-9\-\+]{2,}", low):
        if m not in STOP_EN:
            terms.add(m)
    for m in re.findall(r"\b[A-Z]{2,6}\b", text):
        if m not in {"THE", "AND", "FOR", "NOT", "ALL", "ONE", "TWO"}:
            terms.add(m.lower())
    for m in re.findall(r"\d+(?:\.\d+)?\s*(?:%|mg|mm|ml|cm|g|kg|iu|hr|hrs|min|sec|วัน|เดือน|ปี|ชั่วโมง|บาท|หน่วย)?", low):
        m = m.strip()
        if len(m) >= 2:
            terms.add(m)
    return terms


def verify_sqlite(sqlite_path: Path) -> list[str]:
    conn = sqlite3.connect(sqlite_path)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    errors: list[str] = []

    # Integrity & FTS5 check
    integ = cur.execute("PRAGMA integrity_check").fetchone()[0]
    if integ != "ok":
        errors.append(f"SQLite PRAGMA integrity_check returned: {integ}")
    try:
        fts_cnt = cur.execute("SELECT COUNT(*) FROM questions_fts WHERE questions_fts MATCH 'Resin'").fetchone()[0]
        if fts_cnt < 1:
            errors.append("questions_fts returned 0 matches for 'Resin'")
    except Exception as exc:
        errors.append(f"questions_fts query failed: {exc}")

    questions = cur.execute("SELECT id, correct_answer, explanation, source_exam FROM questions ORDER BY id").fetchall()
    choices_rows = cur.execute("SELECT question_id, label, text FROM choices ORDER BY question_id, id").fetchall()
    choices_by_q: dict[int, list[tuple[str, str]]] = {}
    for r in choices_rows:
        choices_by_q.setdefault(r["question_id"], []).append((str(r["label"]).strip(), str(r["text"] or "").strip()))

    seen_ids: set[int] = set()
    for q in questions:
        qid = q["id"]
        seen_ids.add(qid)
        ca = str(q["correct_answer"] or "").strip()
        ch_list = choices_by_q.get(qid, [])
        ch_map = {lbl.upper(): txt for lbl, txt in ch_list}

        if ca.upper() not in ch_map:
            errors.append(f"Q#{qid}: correct_answer '{ca}' not in choices {sorted(ch_map)}")

        try:
            expl = json.loads(q["explanation"])
            assert isinstance(expl, dict)
        except Exception as exc:
            errors.append(f"Q#{qid}: invalid explanation JSON ({exc})")
            continue

        expl_ca = str(expl.get("correct_answer") or "").strip()
        if expl_ca and ca and expl_ca.upper() != ca.upper():
            errors.append(f"Q#{qid}: explanation.correct_answer '{expl_ca}' != questions.correct_answer '{ca}'")

        ce_raw = expl.get("choice_explanations")
        if not isinstance(ce_raw, dict) or not ce_raw:
            errors.append(f"Q#{qid}: missing or empty choice_explanations")
            continue

        ce = {str(k).strip().upper(): str(v or "") for k, v in ce_raw.items()}
        if set(ce.keys()) != set(ch_map.keys()):
            errors.append(f"Q#{qid}: CE keys {sorted(ce.keys())} != choice keys {sorted(ch_map.keys())}")

        checkmarks = [
            k for k, v in ce.items()
            if v.strip().startswith("✓") or v.strip().startswith("✅")
            or (re.search(r"^ถูกต้อง", v.strip()) and not re.search(r"ไม่ถูกต้อง", v.strip()[:15]))
        ]
        if len(checkmarks) != 1 or checkmarks[0] != ca.upper():
            errors.append(f"Q#{qid}: checkmarks={checkmarks} vs correct_answer='{ca}'")

        for lbl, txt in ch_list:
            lu = lbl.upper()
            body = strip_prefix(ce.get(lu, ""))
            if len(body) < 3:
                errors.append(f"Q#{qid} [{lbl}]: blank choice_explanation body '{ce.get(lu, '')}'")
            if not is_placeholder(txt) and len(txt.strip()) >= 3:
                if any(p in body for p in ("ไม่ระบุตัวเลือก", "ไม่มีข้อมูลตัวเลือกนี้", "ไม่ได้ระบุตัวเลือก", "ไม่มีตัวเลือกนี้ในข้อสอบ", "ไม่มีตัวเลือกในต้นฉบับ")):
                    errors.append(f"Q#{qid} [{lbl}]: real choice '{txt[:35]}' explained as missing '{body[:50]}'")

        # Permutation swap detector (exclude Q#1996 / known minor spelling alias if needed; check strict threshold)
        labels = [lbl.upper() for lbl, _ in ch_list if lbl.upper() in ce]
        if 2 <= len(labels) <= 6:
            raw_terms = {l: get_sig_terms(ch_map[l]) for l in labels}
            thai_chunks = {}
            for l in labels:
                t = ch_map[l].strip()
                chunks = {t.lower()} if len(t) >= 4 else set()
                for part in re.split(r"[\s,/()\[\]\+\-]+", t):
                    if len(part) >= 5:
                        chunks.add(part.lower())
                thai_chunks[l] = chunks
            cnt: dict[str, int] = {}
            for l in labels:
                for tok in raw_terms[l] | thai_chunks[l]:
                    cnt[tok] = cnt.get(tok, 0) + 1
            uniq = {l: {tok for tok in (raw_terms[l] | thai_chunks[l]) if cnt[tok] == 1} for l in labels}

            n = len(labels)
            score = [[0] * n for _ in range(n)]
            for i, li in enumerate(labels):
                full_i = ch_map[li].strip().lower()
                for j, lj in enumerate(labels):
                    ej = strip_prefix(ce[lj]).lower()
                    ej60, ej130 = ej[:60], ej[:130]
                    s = 0
                    if len(full_i) >= 4 and full_i in ej60:
                        s += 4
                    elif len(full_i) >= 4 and full_i in ej130:
                        s += 2
                    for u in uniq[li]:
                        if len(u) < 3:
                            continue
                        if u in ej60:
                            s += 2
                        elif u in ej130:
                            s += 1
                    score[i][j] = s

            id_score = sum(score[i][i] for i in range(n))
            best_score = id_score
            best_perm = tuple(range(n))
            for p in permutations(range(n)):
                sc = sum(score[i][p[i]] for i in range(n))
                if sc > best_score:
                    best_score = sc
                    best_perm = p
            if best_score >= id_score + 4 and best_perm != tuple(range(n)):
                strong = [i for i in range(n) if best_perm[i] != i and score[i][i] == 0 and score[i][best_perm[i]] >= 2]
                if len(strong) >= 2:
                    errors.append(f"Q#{qid}: permutation swap detected (id={id_score}, best={best_score})")

    missing_80 = EXPECTED_80_QIDS - seen_ids
    if missing_80:
        errors.append(f"Missing expected fixed QIDs: {sorted(missing_80)}")

    # Specific spot checks for Q#1670 & Q#1766
    q1670 = cur.execute("SELECT correct_answer, explanation FROM questions WHERE id = 1670").fetchone()
    e1670 = json.loads(q1670["explanation"])
    ce1670 = e1670["choice_explanations"]
    if str(q1670["correct_answer"]) != "2" or str(e1670.get("correct_answer")) != "2":
        errors.append(f"Q#1670 spot-check failed: correct_answer={q1670['correct_answer']}")
    if "Amalgam" not in ce1670.get("1", ""):
        errors.append("Q#1670 spot-check failed: CE['1'] does not mention Amalgam")
    if not ce1670.get("2", "").startswith("✓ ถูกต้อง — Resin composite"):
        errors.append("Q#1670 spot-check failed: CE['2'] does not start with '✓ ถูกต้อง — Resin composite'")
    if "Low viscosity GIC" not in ce1670.get("3", ""):
        errors.append("Q#1670 spot-check failed: CE['3'] does not mention Low viscosity GIC")

    c1766 = cur.execute("SELECT text FROM choices WHERE question_id = 1766 AND label = '5'").fetchone()
    if not c1766 or c1766["text"] != "New bone formation":
        errors.append(f"Q#1766 choice 5 spot-check failed: got {c1766['text'] if c1766 else None}")

    # Full-bank garbled hallucination blocklist across all 2,443 rows
    garbled_blocklist = (
        "ทางเดินอาหารล่าง",
        "คอนครีตเมทัลโพสต์",
        "ช่องไซนัสแอ้นทรีย์",
        "การั่วด",
        "ฟันมolar",
        "มolars",
        "ทำรากฟันเทียม (post",
        "ความวาเคราะห์ผิว",
        "ในทางอนามัยและวิทยาเวชศาสตร์ฟัน",
        "nhưng",
        "который",
        "รยางค์เอนโดนท์",
        "ปฤษณีมวลประสาทฟัน",
    )
    for q in questions:
        raw_expl = q["explanation"] or ""
        for bad in garbled_blocklist:
            if bad in raw_expl:
                errors.append(f"Q#{q['id']}: garbled phrase '{bad}' found in explanation")

    # Regression spot-checks for Q#1674 and the 6 answer-key overrides + flagship contradictions
    q_by_id = {q["id"]: q for q in questions}

    def get_expl(qid: int) -> dict:
        return json.loads(q_by_id[qid]["explanation"])

    # Q#1674 flagship spot-check
    e1674 = get_expl(1674)
    cp1674 = e1674.get("core_principle", "")
    if str(q_by_id[1674]["correct_answer"]) != "2" or str(e1674.get("correct_answer")) != "2":
        errors.append(f"Q#1674 spot-check failed: correct_answer={q_by_id[1674]['correct_answer']}")
    for req_tok in ("distal", "danger zone", "safety zone"):
        if req_tok not in cp1674.lower():
            errors.append(f"Q#1674 core_principle missing '{req_tok}'")
    for bad_tok in ("ส่วน distal surface ค่อนข้างหนา", "รากฟันเทียม"):
        if bad_tok in cp1674:
            errors.append(f"Q#1674 core_principle still contains '{bad_tok}'")

    # 6 answer-key fixes spot-check
    expected_overrides = {
        342: "ก",
        970: "2",
        1383: "C",
        1741: "5",
        1936: "3",
        1941: "b",
    }
    for oqid, exp_ca in expected_overrides.items():
        actual_ca = str(q_by_id[oqid]["correct_answer"]).strip()
        if actual_ca != exp_ca:
            errors.append(f"Q#{oqid} override spot-check failed: got '{actual_ca}', expected '{exp_ca}'")

    # Flagship contradiction spot-checks (no old opposite claims)
    flagship_forbidden = {
        112: ("endodontic retreatment ก่อน",),
        149: ("universal mandibular forceps\" สำหรับ 150", "เหมาะสมกับฟันล่างคือ 150"),
        658: ("ฟันกรามน้อยบน", "การป้องกัน OAC"),
        1479: ("กรดฟอสฟอริก (Phosphoric acid) เป็นตัวทำปฏิกิริยา", "ใช้กรดฟอสฟอริก (Phosphoric acid)"),
        1694: ("การใช้ CHX mouthwash (ข้อ 1)",),
        1696: ("Cingulum - frenum",),
        2478: ("ฟันน้ำนมและฟันแท้ที่โยกมาก",),
        2490: ("31 ธ.ค. 2574",),
    }
    for fqid, bad_list in flagship_forbidden.items():
        fe = get_expl(fqid)
        blob = json.dumps(fe, ensure_ascii=False)
        for bad in bad_list:
            if bad in blob:
                errors.append(f"Q#{fqid} flagship check failed: still contains '{bad}'")

    errors.extend(verify_typography_and_spelling(cur))

    conn.close()
    print(f"Checked {len(questions)} questions; errors={len(errors)}")
    return errors


def verify_typography_and_spelling(cur: sqlite3.Cursor) -> list[str]:
    """Enforce zero regressions across all 8 typography/spelling defect classes."""
    checks: list[tuple[str, re.Pattern[str], bool]] = [
        (
            "foreign_script",
            re.compile(r"[\u0600-\u06FF\u0400-\u04FF\uAC00-\uD7AF\u4E00-\u9FFF\u1EA0-\u1EF9\u0110\u0111\u0102\u0103\u01A0\u01A1\u01AF\u01B0]|rápido|sebelum|\bporque\b"),
            False,
        ),
        (
            "fix_thai_typos_regression",
            re.compile(
                r"(?:วิ)?(?<!แนะ)(?<!อาการ)นำที(?!่)|นำฬิกา|ทำนำย|มิถุนำยน|อนำโต|อนำมัย|ขนำด|ขนำน|ไดนำมิก|ลงนำม|ในนำม|นำมสกุล|หนำม|"
                r"ต้านทำน|รับประทำน|ประทำน|ทำรก|เมทำบอลิ|ทำลามัส|ทำลัสซีเมีย|ท้าทำย|ทำน(?:ของ|อาหาร|ยา|น้ำ|ขนม|หวาน|เปรี้ยว|เผ็ด|ข้าว)|"
                r"(?<!ทันตแพทย์)ทำเฉพาะที่(?!คลินิก)|กระบวกหนำม|อาการนาที่|สาเหตุนาที่สุด|นาที่กอน|30–60 นาที่เหมาะสม|"
                r"โน้มน้ำว|หนำ|ระนำบ|พรรณนำ|คมนำคม|แอนำฟิแล็กซิส|แรงเสียดทำน|กะเทำะ|สะเทำะ|เทำ|"
                r"เพื่อุด|เมื่อาการ|เมื่อายุ|เมื่อักเสบ|เมื่อ้าปาก|เพื่ออกแบบ|เพื่อธิบาย"
            ),
            False,
        ),
        (
            "thai_transposition",
            re.compile(r"นอนักด|เหมือนัก[นบ]|เช่นักน|ขึ้นักบ|ดูหมิ่นักน|ซ้อนัก[นบ]|ฟันัก[นบ]|ปูนักบ|พาโนักบ|คิดเห็นักบ|[ก-ฮ]ั้ยง|ตัวัวสดุ"),
            False,
        ),
        (
            "missing_nte_english",
            re.compile(
                r"\b(?:arior|arolateral|blud|erococcus|intional|irarch|ircuspation|irdental|irference|irlock|"
                r"irmittent|irnal|irnational|irproximal|irradicular|irvention|mainance|pigmed|unwarrad)\b",
                re.IGNORECASE,
            ),
            False,
        ),
        (
            "purge_cjk_glued_bilingual",
            re.compile(r"[ก-์]+\s*\([A-Z][a-z]+(?:\s+[a-z]+)?\)[ก-์]"),
            False,
        ),
        (
            "ocr_and_unicode_marks",
            re.compile(
                r"\d+้|[ก-ฮ]\s+[่้๊๋]?า|[ก-ฮ]ำ[่้๊๋]|[ﬁﬂ]|[ก-์][•·][ก-์]|JØrgensen|line â|I่R|RA่KL|่ucleotum|่egative|"
                r"ผูัป่วย|ฤทธิ์์|ปีิด|ที่่|ทำใหซี้่|ทีล่้าง|ไม่ม\s+ซี|(?<!เ)ยื่อน|(?<!เ)นื้องอก|ชื่ออ(?:-|ว่า|ไม่|ตนเอง)|สื่ออออนไลน์|เหยื่ออ|เพื่อะไร|ให้ับ|[ัิีึืุู][ัิีึืุู]|"
                r"ไฟิล์|ไปิ|ใตัว้สดุ|แดนต์ิน|แแบบ|ต่ำำ|ไม่ใช่/แทนที่จะเป็น|\(3D\)\s*\(3D\)|\(NSAIDs\)\s*\(NSAIDs\)"
            ),
            False,
        ),
        (
            "midword_thai_latin_glitches",
            re.compile(
                r"แบคทีria|แมนดิบular|ลuminous|แฮnd์?|receiveจาก|ไม่help|ฟistula|sofical|มีnevrosis|สpleint|ดูคอndyle|โพลปitis|ทrays|ลupus|มolation|ซีially|ซีial\s+erupt|"
                r"ทrombotic|ไฟโบรsis|ฮีมโoglobin|สplenomegaly|ทranslucency|คอndyle|โพรosity|พterygoig|พulp|พattern|ฟluorosis|ฟrenum|เอนโดcondral"
            ),
            False,
        ),
        (
            "verified_typo_blocklist",
            re.compile(
                r"\b(?:antibiotcs|biphosphonate|crowoding|faecelis|foramem|hygience|irreversibble|irrigiation|"
                r"mechancial|mechanial|nevrosis|oblituration|oclusal|radioluency|radioplaque|vertial|verticl|"
                r"pulpits|pulpitits|periodontits|dentn|maxilary|fractur|abcess|acetonine|amoxycillin|apthous|"
                r"behavier|bleeching|caires|carvosurface|ceremic|chlohexidine|cirrhocis|clinlical|conposite|"
                r"currette|differntial|diagosis|disoder|expantion|fuction|gingivilis|gliden|hematomma|hygenic|"
                r"hypersplastic|impresion|myofacial|passsive|porcerlain|prevously|registation|removeable|steriod|subligual)\b|"
                r"cho\s+Office|ปฎิ|สภทันตแพทย์|แนะนา(?![มรล])|ปริทันติ(?![ก-ฮ])|ตักเตื้อน|(?<!เ)สียหาย|ปิดหรือิฟิซ|เดนต์เทียม|เคลื่อนหลโยก|เช็กฟฟัน|คลิ๊ก|เอกซ์เรย์|curette\s*⅞",
                re.IGNORECASE,
            ),
            False,
        ),
        (
            "en_conjunction_mid_thai",
            re.compile(r"(?<=[ก-์])\s*\b(?:but|usually|sufficient|especially|because|clearly|rather than|still|moreover|without|then|such as|therefore)\b\s*(?=[ก-์])"),
            True,
        ),
    ]

    errs: list[str] = []

    def scan_text(qid: int, loc: str, txt: str, expl_only: bool) -> None:
        for name, rx, is_expl_only in checks:
            if is_expl_only and not expl_only:
                continue
            m = rx.search(txt)
            if m:
                errs.append(f"Q#{qid} [{loc}] {name}: found {m.group(0)!r}")

    for qid, qt, st, pr, ex in cur.execute(
        "SELECT id, question_text, stem, proposition, explanation FROM questions ORDER BY id"
    ).fetchall():
        for fn, val in (("question_text", qt), ("stem", st), ("proposition", pr)):
            if val:
                scan_text(qid, fn, str(val), False)
        if ex:
            obj = json.loads(ex)
            def walk(node: object, p: str) -> None:
                if isinstance(node, str) and node:
                    scan_text(qid, p, node, True)
                elif isinstance(node, list):
                    for i, x in enumerate(node):
                        walk(x, f"{p}[{i}]")
                elif isinstance(node, dict):
                    for k, v in node.items():
                        if k != "correct_answer":
                            walk(v, f"{p}.{k}")
            walk(obj, "explanation")

    for qid, lbl, txt in cur.execute(
        "SELECT question_id, label, text FROM choices ORDER BY question_id, id"
    ).fetchall():
        if txt:
            scan_text(qid, f"choice.{lbl}", str(txt), False)

    return errs


def main() -> None:
    parser = argparse.ArgumentParser(description="Verify all questions for choice/explanation alignment.")
    parser.add_argument("--sqlite", default="data/exam_bank.db", help="Path to SQLite database")
    args = parser.parse_args()

    errors = verify_sqlite(Path(args.sqlite))
    if errors:
        for err in errors:
            print("ERROR:", err)
        raise SystemExit(1)
    print("ALL CHECKS PASSED (0 errors).")


if __name__ == "__main__":
    main()
