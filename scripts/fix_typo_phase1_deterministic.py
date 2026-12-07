#!/usr/bin/env python3
"""Phase 1: High-precision deterministic spelling, OCR, and regression fixes.

Usage:
  python3 scripts/fix_typo_phase1_deterministic.py --sqlite data/exam_bank.db --dry-run --diff-out /tmp/phase1_diff.txt
  python3 scripts/fix_typo_phase1_deterministic.py --sqlite data/exam_bank.db --apply
"""

from __future__ import annotations

import argparse
import json
import re
import sqlite3
from pathlib import Path
from typing import Callable


def _preserve_case(orig: str, repl_lower: str) -> str:
    if orig.isupper():
        return repl_lower.upper()
    if orig[:1].isupper():
        return repl_lower[:1].upper() + repl_lower[1:]
    return repl_lower


def _sub_case(pattern: str, repl_lower: str) -> tuple[re.Pattern[str], Callable[[re.Match[str]], str]]:
    rx = re.compile(pattern, re.IGNORECASE)
    return rx, (lambda m, r=repl_lower: _preserve_case(m.group(0), r))


# Specific ช้ำ context guard: ONLY fix ช้ำ -> ช้า on verified slow-rate contexts;
# ALWAYS preserve bruised/ecchymotic contexts (ฟกช้ำ, รอยช้ำ, แดงช้ำ, ม่วงช้ำ, ช้ำเลือด, บอบช้ำ, บวมช้ำ, ช้ำ ๆ แดง ๆ).
CHAA_SLOW_PHRASES: list[tuple[str, str]] = [
    ("อย่างช้ำๆ", "อย่างช้าๆ"),
    ("สิ่งเร้าช้ำๆ", "สิ่งเร้าช้าๆ"),
    ("แบบช้ำๆ", "แบบช้าๆ"),
    ("เสื่อมสภาพช้ำๆ", "เสื่อมสภาพช้าๆ"),
    ("caries ช้ำ", "caries ที่ลุกลามช้า"),
    ("ได้ช้ำๆ", "ได้ช้าๆ"),
    ("โตช้ำๆ", "โตช้าๆ"),
    ("โตช้ำ 6 เดือน", "โตช้า 6 เดือน"),
    ("ย่อยช้ำ", "ย่อยช้า"),
    ("นำกระแสช้ำ", "นำกระแสช้า"),
    ("น้อยและช้ำ", "น้อยและช้า"),
    ("ที่ช้ำกว่าปกติ", "ที่ช้ากว่าปกติ"),
    ("ขึ้นของฟันช้ำ", "ขึ้นของฟันช้า"),
    ("ควบคุมอาการได้ช้ำ", "ควบคุมอาการได้ช้า"),
    ("ภาวะช้ำกว่าปกติ", "ภาวะช้ากว่าปกติ"),
    ("แผลหายช้ำ", "แผลหายช้า"),
    ("หายของแผลช้ำ", "หายของแผลช้า"),
    ("ง่ายและหายช้ำ", "ง่ายและหายช้า"),
    ("วินิจฉัยช้ำ", "วินิจฉัยช้า"),
    ("เจาะฟันช้ำ", "เจาะฟันช้า"),
    ("ฟื้นฟูได้ช้ำ", "ฟื้นฟูได้ช้า"),
    ("ฟื้นฟูช้ำ", "ฟื้นฟูช้า"),
    ("เจริญเติบโตช้ำ", "เจริญเติบโตช้า"),
    ("ฟันน้ำนมช้ำผิดปกติ", "ฟันน้ำนมช้าผิดปกติ"),
    ("ออกซิเดชันช้ำ", "ออกซิเดชันช้า"),
    ("สมานตัวช้ำ", "สมานตัวช้า"),
    ("สมานแผลช้ำกว่าปกติ", "สมานแผลช้ากว่าปกติ"),
    ("คลุมเครือช้ำต่อการวินิจฉัย", "คลุมเครือและล่าช้าต่อการวินิจฉัย"),
    ("เจริญช้ำ", "เจริญช้า"),
    ("ขยายตัวช้ำ", "ขยายตัวช้า"),
    ("ละลายช้ำ", "ละลายช้า"),
    ("ที่ละลายช้ำ", "ที่ละลายช้า"),
    ("รักษาล่าช้ำ", "รักษาล่าช้า"),
    ("ระเหยช้ำกว่า", "ระเหยช้ากว่า"),
    ("gutta-percha ช้ำลง", "gutta-percha ช้าลง"),
    ("เร็วขึ้นหรือช้ำลง", "เร็วขึ้นหรือช้าลง"),
    ("สุนทรียภาพช้ำหรือไม่", "สุนทรียภาพช้าหรือไม่"),
    ("ทรัพยากรสูงและช้ำ", "ทรัพยากรสูงและช้า"),
    ("หัวใจเต้นช้ำ", "หัวใจเต้นช้า"),
]


def build_rules() -> list[tuple[str, re.Pattern[str], str | Callable[[re.Match[str]], str]]]:
    rules: list[tuple[str, re.Pattern[str], str | Callable[[re.Match[str]], str]]] = []

    def add(name: str, pattern: str, repl: str | Callable[[re.Match[str]], str], flags: int = 0) -> None:
        rules.append((name, re.compile(pattern, flags), repl))

    # =========================================================================
    # Cat 6A: Unicode / PDF OCR / combining marks (do early so later rules see clean Thai)
    # =========================================================================
    add("pct_ocr", r"(\d+(?:\.\d+)?)้", r"\1%")
    add("split_tam_comma", r"ตํ,า", "ต่ำ ")
    add("rev_sara_am_tone", r"([ก-ฮ])ำ([่้๊๋])", r"\1\2ำ")

    # Verified split sara-am list (zero false positives across all 65 DB occurrences)
    for broken, fixed in [
        ("รอยด า", "รอยดำ"),
        ("เบลอ ด า", "เบลอ ดำ"),
        ("เงาด าๆ", "เงาดำๆ"),
        ("สีด า", "สีดำ"),
        ("ด าขุ่น", "ดำขุ่น"),
        ("ด าเนินคลินิก", "ดำเนินคลินิก"),
        ("ด าเนินการ", "ดำเนินการ"),
        ("ด าเนินงาน", "ดำเนินงาน"),
        ("จ าคุก", "จำคุก"),
        ("ค าแนะนำ", "คำแนะนำ"),
        ("ค านำหน้า", "คำนำหน้า"),
        ("ค าร้องขอ", "คำร้องขอ"),
        ("ส านักงาน", "สำนักงาน"),
    ]:
        add(f"split_am_{fixed}", re.escape(broken), fixed)

    # Ligatures & specific OCR garbles
    add("lig_fi", r"ﬁ", "fi")
    add("lig_fl", r"ﬂ", "fl")
    add("jorgensen", r"JØrgensen", "Jørgensen")
    add("line_angle_garble", r"line â to line â", "line angle to line angle")
    add("ocr_inr", r"I่R", "INR")
    add("ocr_rankl", r"RA่KL", "RANKL")
    add("ocr_fnucleatum", r"F\.\s*่ucleotum", "F. nucleatum")
    add("ocr_curette_7_8", r"(curette\s*)⅞", r"\g<1>7/8", flags=re.IGNORECASE)

    # Double / orphan Thai marks
    for bad, good in [
        ("ผูัป่วย", "ผู้ป่วย"),
        ("ฤทธิ์์", "ฤทธิ์"),
        ("ปีิด", "ปิด"),
        ("ที่่", "ที่"),
        ("ทำใหซี้่", "ทำให้ซี่"),
        ("ทีล่้าง", "ที่ล้าง"),
        ("ไม่ม ซี ี", "ไม่มีซี่"),
        ("ชื่ออ-", "ชื่อ-"),
        ("ชื่ออว่า", "ชื่อว่า"),
        ("ชื่ออไม่", "ชื่อไม่"),
        ("ชื่ออตนเอง", "ชื่อตนเอง"),
        ("สื่ออออนไลน์", "สื่อออนไลน์"),
        ("เหยื่ออ", "เหยื่อ"),
        ("เพื่อะไร", "เพื่ออะไร"),
        ("ให้ับได้เฉพาะ", "ให้นับได้เฉพาะ"),
        ("เช็กฟฟัน", "เช็กฟัน"),
    ]:
        add(f"dbl_mark_{good}", re.escape(bad), good)
    add("dbl_mark_yuen", r"(?<!เ)ยื่อน", "ยื่น")
    add("dbl_mark_neuangok", r"(?<!เ)นื้องอก", "เนื้องอก")

    # =========================================================================
    # Cat 1: Restore fix_thai_typos.py regressions (นา->นำ, ทา->ทำ, ช้า->ช้ำ)
    # =========================================================================
    # 1A. นำ -> นา (strictly word/context-bounded; guard against นำที่ / แนะนำที่)
    add("nam_nathi_before", r"นำที่กอนทำหัตถการ", "นาทีก่อนทำหัตถการ")
    add("nam_nathi_appropriate", r"นำที่เหมาะสม", "นาทีที่เหมาะสม")
    add("fix_reg_1105", r"อาการนาที่พบบ่อย", "อาการนำที่พบบ่อย")
    add("fix_reg_1173", r"สาเหตุนาที่สุด", "สาเหตุหลักที่สุด")
    add("fix_reg_642", r"30–60 นาที่เหมาะสม", "30–60 นาทีที่เหมาะสม")
    add("fix_reg_999", r"(\d+) นาที่กอนทำหัตถการ", r"\1 นาทีก่อนทำหัตถการ")
    add("nam_nathi", r"(?<!แนะ)(?<!อาการ)นำที(?!่)", "นาที")
    for bad, good in [
        ("วินำที", "วินาที"),
        ("นำฬิกา", "นาฬิกา"),
        ("ทำนำย", "ทำนาย"),
        ("มิถุนำยน", "มิถุนายน"),
        ("อนำโตมี", "อนาโตมี"),
        ("อนำโต", "อนาโต"),
        ("อนำมัย", "อนามัย"),
        ("ขนำด", "ขนาด"),
        ("ขนำน", "ขนาน"),
        ("อำนำจ", "อำนาจ"),
        ("พัฒนำ", "พัฒนา"),
        ("เอ็นำเมล", "อีนาเมล"),
        ("เอนำเมล", "อีนาเมล"),
        ("อินำเมล", "อีนาเมล"),
        ("ไดนำมิก", "ไดนามิก"),
        ("ลงนำม", "ลงนาม"),
        ("ในนำม", "ในนาม"),
        ("นำมสกุล", "นามสกุล"),
        ("กระบวกหนำมยื่น", "กระดูกยื่นสไตลอยด์"),
        ("หนำม", "หนาม"),
        ("สนำม", "สนาม"),
        ("ใยหนำนุ่ม", "ใยหนานุ่ม"),
        ("เวลานำน", "เวลานาน"),
        ("ระยะนำน", "ระยะนาน"),
        ("ถอนฟันนำน", "ถอนฟันนาน"),
        ("ทนนาน", "ทนนาน"),
        ("ทนนำน", "ทนนาน"),
        ("อยู่นำน", "อยู่นาน"),
        ("ทิ้งไว้นำน", "ทิ้งไว้นาน"),
        ("ค่อนข้างนำน", "ค่อนข้างนาน"),
        ("ได้นำน", "ได้นาน"),
        ("รอนำน", "รอนาน"),
        ("นำนแล้ว", "นานแล้ว"),
        ("นำนหลาย", "นานหลาย"),
        ("นำนแค่ไหน", "นานแค่ไหน"),
        ("นำนกว่า", "นานกว่า"),
    ]:
        add(f"nam_{good}", re.escape(bad), good)

    # Person titles นำง -> นาง (never ทำงาน), นำย -> นาย (strictly person title contexts)
    add("nam_nang", r"นำง(?!าน)", "นาง")
    add("nam_nai_prefix", r"(^|ดังนั้น|คุณ|และ|ของ|จาก|แก่|กับ|โดย|ให้|ว่า|หรือ|[\s(\"'“])นำย(?=\s+(?:[A-Zก-ฮ]\b|[A-Za-zก-ฮ]{1,3}\s))", r"\1นาย")

    # 1B. ทำ -> ทา (strictly word/context-bounded; preserve ทำยังไง & ทันตแพทย์ทำเฉพาะที่คลินิก)
    for bad, good in [
        ("ต้านทำน", "ต้านทาน"),
        ("รับประทำน", "รับประทาน"),
        ("ประทำน", "ประทาน"),
        ("ทำรก", "ทารก"),
        ("เมทำบอลิ", "เมทาบอลิ"),
        ("ทำลามัส", "ทาลามัส"),
        ("ทำลัสซีเมีย", "ทาลัสซีเมีย"),
        ("ท้าทำย", "ท้าทาย"),
        ("ทำวาร์นิช", "ทาวาร์นิช"),
        ("ทำฟลูออไรด์วานิช", "ทาฟลูออไรด์วานิช"),
        ("ทำฟลูออไรด์วาร์นิช", "ทาฟลูออไรด์วาร์นิช"),
        ("ทำฟลูออไรด์เฉพาะที่", "ทาฟลูออไรด์เฉพาะที่"),
        ("ทำ steroid", "ทา steroid"),
    ]:
        add(f"tham_{good}", re.escape(bad), good)

    add("tham_eat_after", r"ทำน(?=ของ|อาหาร|ยา|น้ำ|ขนม|หวาน|เปรี้ยว|เผ็ด|ข้าว)", "ทาน")
    add("tham_eat_before", r"(การ|ไม่|หลัง|ก่อน|งด|ขณะ|ชอบ|มัก)ทำน(?![ก-ฮะ-์])", r"\1ทาน")
    add("tham_topical", r"(?<!ทันตแพทย์)ทำเฉพาะที่(?!คลินิก)", "ทาเฉพาะที่")

    # 1C. ช้ำ -> ช้า (exact verified slow phrases only; 0 bruised contexts touched)
    for bad, good in CHAA_SLOW_PHRASES:
        add("chaa_slow", re.escape(bad), good)

    # =========================================================================
    # Cat 2: Thai consonant-vowel transpositions (นกั->นัก, มยั->มั้ย, ววั->วัว)
    # Must run AFTER Cat 1 so ขนำนัก->ขนานัก already merged into ขนานัก if any.
    # =========================================================================
    ak_swaps = [
        ("นอนักด", "นอนกัด"),
        ("เหมือนักน", "เหมือนกัน"),
        ("เหมือนักบ", "เหมือนกับ"),
        ("เช่นักน", "เช่นกัน"),
        ("ขึ้นักบ", "ขึ้นกับ"),
        ("ดูหมิ่นักน", "ดูหมิ่นกัน"),
        ("ปูนักบ", "ปูนกับ"),
        ("ฟันักบ", "ฟันกับ"),
        ("ฟันักน", "ฟันกัน"),
        ("พาโนักบ", "พาโนกับ"),
        ("บนักบ", "บนกับ"),
        ("บนักด", "บนกัด"),
        ("ซ้อนักบ", "ซ้อนกับ"),
        ("ซ้อนักน", "ซ้อนกัน"),
        ("คิดเห็นักบ", "คิดเห็นกับ"),
        ("คุ้นชินักบ", "คุ้นชินกับ"),
        ("ชินักบ", "ชินกับ"),
        ("พันักน", "พันกัน"),
        ("พันักบ", "พันกับ"),
        ("ประสานักน", "ประสานกัน"),
        ("ขนานักบ", "ขนานกับ"),
        ("ขนานักน", "ขนานกัน"),
        ("ปนักน", "ปนกัน"),
        ("เคลื่อนักบ", "เคลื่อนกับ"),
        ("เดือนักบ", "เดือนกับ"),
        ("ลิ้นักด", "ลิ้นกัด"),
        ("ลิ้นักบ", "ลิ้นกับ"),
        ("ฐานักน", "ฐานกัน"),
        ("พลันักบ", "พลันกับ"),
        ("กลืนักบ", "กลืนกับ"),
        ("กั้นักน", "กั้นกัน"),
        ("พอร์ซเลนักบ", "พอร์ซเลนกับ"),
        ("เลนักบ", "เลนกับ"),
        ("ผสานักบ", "ผสานกับ"),
    ]
    for bad, good in ak_swaps:
        add(f"ak_swap_{good}", re.escape(bad), good)

    add("aiy_swap_yang", r"([ก-ฮ])ั้ยง", r"\1ยัง")
    add("tua_ua_material", r"ตัวัวสดุ", "ตัววัสดุ")

    # =========================================================================
    # Cat 3: Missing-'nte' English words from purge_cjk.py L414
    # =========================================================================
    nte_pairs = [
        (r"\barior\b", "anterior"),
        (r"\barolateral\b", "anterolateral"),
        (r"\bblud\b", "blunted"),
        (r"\bcont(?=\s+creator\b)", "content"),
        (r"\berococcus\b", "enterococcus"),
        (r"\bintional\b", "intentional"),
        (r"\birarch\b", "interarch"),
        (r"\bircuspation\b", "intercuspation"),
        (r"\birdental\b", "interdental"),
        (r"\birference\b", "interference"),
        (r"\birlock\b", "interlock"),
        (r"\birmittent\b", "intermittent"),
        (r"\birnal\b", "internal"),
        (r"\birnational\b", "international"),
        (r"\birproximal\b", "interproximal"),
        (r"\birradicular\b", "interradicular"),
        (r"\birvention\b", "intervention"),
        (r"\bmainance\b", "maintenance"),
        (r"\bpigmed\b", "pigmented"),
        (r"\bunwarrad\b", "unwarranted"),
    ]
    for pat, repl in nte_pairs:
        rx, fn = _sub_case(pat, repl)
        rules.append((f"nte_{repl}", rx, fn))

    # =========================================================================
    # Cat 8: Verified English & Thai ordinary typos + stylistic normalizations
    # =========================================================================
    en_typos = [
        (r"\bantibiotcs\b", "antibiotics"),
        (r"\bbiphosphonate\b", "bisphosphonate"),
        (r"\bcrowoding\b", "crowding"),
        (r"\bfaecelis\b", "faecalis"),
        (r"\bforamem\b", "foramen"),
        (r"\bhygience\b", "hygiene"),
        (r"\birreversibble\b", "irreversible"),
        (r"\birrigiation\b", "irrigation"),
        (r"\bmechancial\b", "mechanical"),
        (r"\bmechanial\b", "mechanical"),
        (r"\bnevrosis\b", "necrosis"),
        (r"\boblituration\b", "obliteration"),
        (r"\boclusal\b", "occlusal"),
        (r"(?<=percussion/)pulpation\b", "palpation"),
        (r"\bradioluency\b", "radiolucency"),
        (r"\bradioplaque\b", "radiopaque"),
        (r"\bvertial\b", "vertical"),
        (r"\bverticl\b", "vertical"),
        (r"\bpulpits\b", "pulpitis"),
        (r"\bperiodontits\b", "periodontitis"),
        (r"\bdentn\b", "dentin"),
        (r"\bmaxilary\b", "maxillary"),
        (r"\bfractur\b", "fracture"),
    ]
    # Fix joined มีnevrosis -> มี necrosis BEFORE general nevrosis rule
    add("thai_joined_necrosis", r"มีnevrosis", "มี necrosis")
    for pat, repl in en_typos:
        rx, fn = _sub_case(pat, repl)
        rules.append((f"en_typo_{repl}", rx, fn))

    # Verified Thai ordinary typos
    add("th_pati", r"ปฎิ", "ปฏิ")
    add("th_sapha", r"สภทันตแพทย์", "ทันตแพทยสภา")
    add("th_naenam", r"แนะนา(?![มรล])", "แนะนำ")
    add("th_parithan", r"ปริทันติ(?![ก-ฮ])", "ปริทันต์")
    add("th_taktuean", r"ตักเตื้อน", "ตักเตือน")
    add("th_siahai", r"(?<!เ)สียหาย", "เสียหาย")
    add("th_orifice", r"ปิดหรือิฟิซ", "ปิดออริฟิซ")
    add("th_dentin", r"เดนต์เทียม", "เดนทีน")
    add("th_mobility_typ", r"เคลื่อนหลโยก", "เคลื่อนโยก")

    # =========================================================================
    # Phase 2.5 residual OCR / mixed-script / English typos
    # =========================================================================
    add("bullet_film", r"ฟ•ล์ม", "ฟิล์ม")
    add("bullet_open", r"เป•ด", "เปิด")
    add("mix_splint", r"สpleint", "splint")
    add("mix_condyle", r"ดูคอndyle", "ดู condyle")
    add("mix_partially", r"ฟันซีially", "ฟัน partially")
    add("mix_partial", r"ซีial erupt", "partial erupt")
    add("mix_molar", r"(?<=[(\s])มolar", "molar")
    add("mix_pulpitis", r"โพลปitis", "pulpitis")
    add("mix_trays", r"ทrays", "trays")
    add("mix_negative", r"่egative", "Negative")
    add("mix_lupus", r"ลupus", "Lupus")
    add("mix_molar2", r"\(มolation\)", "(molar)")

    en_typos_p25 = [
        (r"\babcess\b", "abscess"),
        (r"\bacetonine\b", "acetonide"),
        (r"\bamoxycillin\b", "amoxicillin"),
        (r"\bapthous\b", "aphthous"),
        (r"\bbehavier\b", "behavior"),
        (r"\bbleeching\b", "bleaching"),
        (r"\bcaires\b", "caries"),
        (r"\bcarvosurface\b", "cavosurface"),
        (r"\bceremic\b", "ceramic"),
        (r"\bchlohexidine\b", "chlorhexidine"),
        (r"\bcirrhocis\b", "cirrhosis"),
        (r"\bclinlical\b", "clinical"),
        (r"\bconposite\b", "composite"),
        (r"\bcurrette\b", "curette"),
        (r"\bdifferntial\b", "differential"),
        (r"\bdiagosis\b", "diagnosis"),
        (r"\bdisoder\b", "disorder"),
        (r"\bexpantion\b", "expansion"),
        (r"\bfuction\b", "function"),
        (r"\bgingivilis\b", "gingivalis"),
        (r"\bgliden\b", "Glidden"),
        (r"\bhematomma\b", "hematoma"),
        (r"\bhygenic\b", "hygienic"),
        (r"\bhypersplastic\b", "hyperplastic"),
        (r"\bimpresion\b", "impression"),
        (r"\bmyofacial\b", "myofascial"),
        (r"\bpartical hybride\b", "particle hybrid"),
        (r"\bpasssive\b", "passive"),
        (r"\bporcerlain\b", "porcelain"),
        (r"\bprevously\b", "previously"),
        (r"\bpulpitits\b", "pulpitis"),
        (r"\bregistation\b", "registration"),
        (r"\bremoveable\b", "removable"),
        (r"\bsteriod\b", "steroid"),
        (r"\bsubligual\b", "sublingual"),
    ]
    for pat, repl in en_typos_p25:
        if repl == "Glidden":
            add("en_typo_glidden", pat, repl, flags=re.IGNORECASE)
        else:
            rx, fn = _sub_case(pat, repl)
            rules.append((f"en_typo_p25_{repl}", rx, fn))

    # Stylistic normalizations approved in plan
    add("style_click", r"คลิ๊ก", "คลิก")
    add("style_xray", r"เอกซ์เรย์", "เอกซเรย์")

    return rules


RULES = build_rules()


def clean_text(text: str | None) -> str | None:
    if not text:
        return text
    out = text
    for _name, rx, repl in RULES:
        out = rx.sub(repl, out)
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
            # Never touch keys (especially choice_explanations labels) or correct_answer!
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
    return json.dumps(new_obj, ensure_ascii=False), diffs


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
    fts_dirty = False
    touched_qids: set[int] = set()

    for r in q_rows:
        qid = r["id"]
        qt0, st0, pr0, ex0 = r["question_text"], r["stem"], r["proposition"], r["explanation"]
        qt1 = clean_text(qt0)
        st1 = clean_text(st0)
        pr1 = clean_text(pr0)
        ex1, ex_diffs = clean_explanation(ex0)

        changed = (qt1 != qt0) or (st1 != st0) or (pr1 != pr0) or bool(ex_diffs)
        if changed:
            touched_qids.add(qid)
            q_updates.append((qt1, st1, pr1, ex1, qid))
            if (qt1 != qt0) or (st1 != st0) or (pr1 != pr0):
                fts_dirty = True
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
        f"Phase 1 summary: {len(q_updates)} question rows, {len(c_updates)} choice rows "
        f"across {len(touched_qids)} unique QIDs (mode={'APPLY' if apply else 'DRY-RUN'})."
    )
    print(summary)

    if diff_out is not None:
        diff_out.write_text(summary + "\n\n" + "\n".join(diff_lines), encoding="utf-8")
        print(f"Wrote diff report to {diff_out} ({len(diff_lines)} field changes)")

    if apply:
        cur.executemany(
            "UPDATE questions SET question_text = ?, stem = ?, proposition = ?, explanation = ? WHERE id = ?",
            q_updates,
        )
        cur.executemany("UPDATE choices SET text = ? WHERE id = ?", c_updates)
        if fts_dirty:
            cur.execute("INSERT INTO questions_fts(questions_fts) VALUES('rebuild')")
        conn.commit()
        print("Applied Phase 1 updates and rebuilt FTS5 index.")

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
