"""Dual-Track NL1 | NL2 Obsidian Vault exporter.

Generates YAML-safe question notes, copies resolved clinical/diagram attachments,
builds Graph View wikilinks, and maintains MOC index notes for both NL2 and NL1.

Usage:
    python export_to_obsidian.py --output-dir /tmp/obsidian_stage --db sqlite:///data/exam_bank.db
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

load_dotenv()

from models import Choice, Question  # noqa: E402
from tos_blueprint import (  # noqa: E402
    NL1_TOS_CATEGORIES,
    NL1_TOS_COGNITIVE,
    NL1_TOS_TASKS,
    TOS_CATEGORIES,
    normalize_exam_level,
)

REPO_ROOT = Path(__file__).resolve().parent

NL2_EBD_LINKS: Dict[str, List[str]] = {
    "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก": ["Evidence_Based_Knowledge/EBD_01_Oral_Diagnosis"],
    "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า": ["Evidence_Based_Knowledge/EBD_02_Occlusion_TMD"],
    "ศัลยศาสตร์ช่องปาก": ["Evidence_Based_Knowledge/EBD_03_Oral_Surgery"],
    "ปริทันตวิทยา": [
        "Evidence_Based_Knowledge/EBD_04_Periodontics",
        "Clinical_Pathways/Periodontics_Pathways",
    ],
    "ทันตกรรมบูรณะ/หัตถการ": ["Evidence_Based_Knowledge/EBD_05_Operative"],
    "วิทยาเอ็นโดดอนต์": [
        "Evidence_Based_Knowledge/EBD_06_Endodontics",
        "Clinical_Pathways/Endodontics_Pathways",
    ],
    "ทันตกรรมประดิษฐ์": [
        "Evidence_Based_Knowledge/EBD_07_Prosthodontics",
        "Clinical_Pathways/Prosthodontics_Pathways",
    ],
    "ทันตกรรมจัดฟัน": ["Evidence_Based_Knowledge/EBD_08_Orthodontics"],
    "ทันตกรรมสำหรับเด็ก": ["Evidence_Based_Knowledge/EBD_09_Pediatric"],
    "ทันตกรรมชุมชน": ["Evidence_Based_Knowledge/EBD_10_Community"],
    "กฎหมายและจรรยาบรรณ": ["Evidence_Based_Knowledge/EBD_11_Law_Ethics"],
}

NL1_KB_LINKS: Dict[str, List[str]] = {
    "กายวิภาคศาสตร์และศีรษะ-ลำคอ": [
        "NL1/Basic_Science_Notes/NL1_KB_01_Head_Neck_Anatomy",
        "Evidence_Based_Knowledge/EBD_02_Occlusion_TMD",
        "Evidence_Based_Knowledge/EBD_03_Oral_Surgery",
    ],
    "จุลกายวิภาคศาสตร์และชีววิทยาช่องปาก": [
        "NL1/Basic_Science_Notes/NL1_KB_02_Oral_Histology_Biology",
        "Evidence_Based_Knowledge/EBD_04_Periodontics",
        "Evidence_Based_Knowledge/EBD_06_Endodontics",
    ],
    "สรีรวิทยา": [
        "NL1/Basic_Science_Notes/NL1_KB_03_Physiology",
        "Medical_Conditions/Bleeding_Disorders",
        "Complications_Management/Medical_Emergencies",
    ],
    "ชีวเคมีและอณูชีววิทยา": [
        "NL1/Basic_Science_Notes/NL1_KB_04_Biochemistry_Molecular",
        "Evidence_Based_Knowledge/EBD_01_Oral_Diagnosis",
        "Evidence_Based_Knowledge/EBD_05_Operative",
    ],
    "จุลชีววิทยาและวิทยาภูมิคุ้มกัน": [
        "NL1/Basic_Science_Notes/NL1_KB_05_Microbiology_Immunology",
        "Medical_Conditions/Antibiotic_Prophylaxis",
        "Differential_Diagnosis/Oral_Mucosal_Lesions",
    ],
    "พยาธิวิทยาทั่วไปและพยาธิวิทยาช่องปาก": [
        "NL1/Basic_Science_Notes/NL1_KB_06_General_Oral_Pathology",
        "Differential_Diagnosis/Cysts_and_Tumors",
        "Differential_Diagnosis/Oral_Mucosal_Lesions",
        "Evidence_Based_Knowledge/EBD_01_Oral_Diagnosis",
    ],
    "เภสัชวิทยา": [
        "NL1/Basic_Science_Notes/NL1_KB_07_Pharmacology",
        "Pharmacology_and_Materials/Analgesics_and_Antibiotics",
        "Pharmacology_and_Materials/Local_Anesthetics",
        "Medical_Conditions/Antibiotic_Prophylaxis",
    ],
    "ทันตกายวิภาคศาสตร์และการสบฟัน": [
        "NL1/Basic_Science_Notes/NL1_KB_08_Dental_Anatomy_Occlusion",
        "Evidence_Based_Knowledge/EBD_02_Occlusion_TMD",
        "Evidence_Based_Knowledge/EBD_07_Prosthodontics",
    ],
    "ทันตวัสดุศาสตร์": [
        "NL1/Basic_Science_Notes/NL1_KB_09_Dental_Materials",
        "Pharmacology_and_Materials/Dental_Materials",
        "Evidence_Based_Knowledge/EBD_05_Operative",
    ],
    "พฤติกรรมศาสตร์ ระบาดวิทยา และวิจัย": [
        "NL1/Basic_Science_Notes/NL1_KB_10_Behavioral_Epi_Research",
        "Evidence_Based_Knowledge/EBD_10_Community",
        "Evidence_Based_Knowledge/EBD_11_Law_Ethics",
    ],
}

NL1_KB_SRC_DIR = REPO_ROOT / "nl1_kb_notes"

NL1_WAVES = [
    ("Wave 1", "2569 / 2026", "NL1Test2026", 4, 99, "4 PDFs flagged ART — verify visually"),
    ("Wave 2", "2568 / 2025", "NL1Test2025", 1, 92, "Single combined PDF (split Parts 1–4)"),
    ("Wave 3", "2567 / 2024", "NL1Test2024", 4, 111, "Clean embedded text"),
    ("Wave 4", "2566 / 2023", "NL1Test2023", 4, 106, "Clean embedded text"),
    ("Wave 5", "2565 / 2022", "NL1Test2022", 4, 104, "part3 flagged ART — verify visually"),
    ("Wave 6", "2564 / 2021", "NL1Test2021", 4, 104, "Clean embedded text"),
    ("Wave 7", "2563 / 2020", "NL1Test2020", 4, 141, "Larger PDFs (diagrams/explanations)"),
    ("Wave 8", "2562 / 2019", "NL1Test2019", 4, 105, "Lower char density — inspect slides"),
    ("Wave 9", "2561 / 2018", "NL1Test2018", 4, 87, "Recalled text typos — normalize Thai"),
]


def clean_filename(text: Optional[str]) -> str:
    """Sanitize strings for safe cross-platform filenames."""
    if not text:
        return "Unknown"
    invalid_chars = ['<', '>', ':', '"', '/', '\\', '|', '?', '*']
    out = str(text)
    for char in invalid_chars:
        out = out.replace(char, '_')
    return out[:50].strip()


def sanitize_tag(text: Optional[str]) -> str:
    """Sanitize strings for Obsidian YAML tags (no spaces, slashes, colons, or leading #)."""
    if not text:
        return ""
    s = str(text).strip().lstrip("#")
    s = re.sub(r"[\s:/\\|,;\"'<>?*\[\]()]+", "_", s)
    s = re.sub(r"_+", "_", s).strip("_")
    return s


def yaml_quote(value: Any) -> str:
    """Format a scalar safely as a YAML double-quoted string."""
    s = "" if value is None else str(value)
    s = s.replace("\\", "\\\\").replace('"', '\\"').replace("\r", " ").replace("\n", " ")
    return f'"{s}"'


def parse_image_paths(raw_path: Optional[str]) -> List[str]:
    """Parse single, comma-separated, or JSON-list image_path values."""
    if not raw_path or not str(raw_path).strip():
        return []
    text = str(raw_path).strip()
    if text.startswith("["):
        try:
            parsed = json.loads(text)
            if isinstance(parsed, list):
                return [str(p).strip() for p in parsed if str(p).strip()]
        except Exception:
            pass
    if "," in text:
        return [p.strip() for p in text.split(",") if p.strip()]
    return [text]


def _normalize_rel_img(entry: str) -> str:
    s = entry.strip().replace("\\", "/")
    s = re.sub(r"^/+", "", s)
    for prefix in ("frontend/public/images/", "images/"):
        if s.startswith(prefix):
            s = s[len(prefix):]
    return s.strip("/")


def resolve_image_file(entry: str, images_roots: Sequence[Path]) -> Tuple[Optional[Path], str]:
    """Resolve an image entry to a real file path and flattened attachment filename."""
    rel = _normalize_rel_img(entry)
    if not rel:
        return None, ""
    flat_name = rel.replace("/", "__")

    raw_path = Path(entry)
    if raw_path.is_absolute() and raw_path.is_file():
        return raw_path, raw_path.name

    for root in images_roots:
        candidate = root / rel
        if candidate.is_file():
            return candidate, flat_name
        # Fallback: basename directly in root if rel had a subfolder
        if "/" in rel:
            base_cand = root / Path(rel).name
            if base_cand.is_file():
                return base_cand, flat_name

    # Last resort: direct relative to repo root
    repo_cand = REPO_ROOT / entry.lstrip("/")
    if repo_cand.is_file():
        return repo_cand, flat_name

    return None, flat_name


def _format_explanation(raw_expl: Optional[str]) -> str:
    if not raw_expl or not str(raw_expl).strip():
        return ""
    text = str(raw_expl).strip()
    try:
        exp_data = json.loads(text)
        if not isinstance(exp_data, dict):
            return f"\n## คำอธิบาย (Explanation)\n\n{text}\n"
    except json.JSONDecodeError:
        return f"\n## คำอธิบาย (Explanation)\n\n{text}\n"

    parts = ["\n## คำอธิบาย (Explanation)\n"]
    if exp_data.get("key_takeaway"):
        kt = str(exp_data["key_takeaway"]).replace("\n", "\n> ")
        parts.append(f"> [!TIP] Key Takeaway\n> {kt}\n")
    if exp_data.get("core_principle"):
        parts.append(f"**Core Principle:**\n{exp_data['core_principle']}\n")
    choice_exps = exp_data.get("choice_explanations")
    if isinstance(choice_exps, dict) and choice_exps:
        parts.append("### Choice Breakdown")
        for label, exp in choice_exps.items():
            parts.append(f"- **{label}**: {exp}")
        parts.append("")
    if exp_data.get("common_pitfall"):
        cp = str(exp_data["common_pitfall"]).replace("\n", "\n> ")
        parts.append(f"> [!WARNING] Common Pitfall\n> {cp}\n")
    if exp_data.get("clinical_pearl"):
        pearl = str(exp_data["clinical_pearl"]).replace("\n", "\n> ")
        parts.append(f"> [!NOTE] Clinical Pearl\n> {pearl}\n")
    if exp_data.get("reference"):
        parts.append(f"**Reference:**\n{exp_data['reference']}\n")
    return "\n".join(parts)


def _open_session(db_url: Optional[str]):
    if db_url:
        connect_args = {"check_same_thread": False} if db_url.startswith("sqlite") else {}
        eng = create_engine(db_url, connect_args=connect_args)
        LocalSession = sessionmaker(autocommit=False, autoflush=False, bind=eng)
        return LocalSession(), eng
    env_url = os.environ.get("DATABASE_URL")
    if env_url:
        connect_args = {"check_same_thread": False} if env_url.startswith("sqlite") else {}
        eng = create_engine(env_url, connect_args=connect_args)
        LocalSession = sessionmaker(autocommit=False, autoflush=False, bind=eng)
        return LocalSession(), eng
    default_sqlite = REPO_ROOT / "data" / "exam_bank.db"
    eng = create_engine(f"sqlite:///{default_sqlite}", connect_args={"check_same_thread": False})
    LocalSession = sessionmaker(autocommit=False, autoflush=False, bind=eng)
    return LocalSession(), eng


def _choice_sort_key(choice: Choice) -> Tuple[int, str]:
    thai_order = {"ก": 0, "ข": 1, "ค": 2, "ง": 3, "จ": 4}
    lbl = (choice.label or "").strip()
    if lbl in thai_order:
        return (thai_order[lbl], lbl)
    if lbl.isdigit():
        return (int(lbl), lbl)
    return (100 + ord(lbl[0].upper()) if lbl else 999, lbl)


def _write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def _write_moc_notes(
    vault_path: Path,
    nl2_by_cat: Dict[str, List[Tuple[Question, str]]],
    nl1_by_cat: Dict[str, List[Tuple[Question, str]]],
    origin_counts_nl2: Dict[str, int],
    origin_counts_nl1: Dict[str, int],
    images_copied: int,
    missing_images: List[Tuple[int, str]],
) -> None:
    total_nl2 = sum(len(v) for v in nl2_by_cat.values())
    total_nl1 = sum(len(v) for v in nl1_by_cat.values())
    total_all = total_nl2 + total_nl1

    # 1. Top-level portal: 00_NL_Master_Index.md
    master_lines = [
        "---",
        "title: \"NL Dental Treasury — Master Index\"",
        f"total_questions: {total_all}",
        f"nl2_questions: {total_nl2}",
        f"nl1_questions: {total_nl1}",
        "tags:",
        "  - MOC",
        "  - NL_Master",
        "---",
        "# NL Dental Treasury — Obsidian Master Index",
        "",
        "> Dual-Track Knowledge Vault เชื่อมคลังข้อสอบ **NL2** (คลินิก + กฎหมาย) และ **NL1** (วิทยาศาสตร์การแพทย์และทันตกรรมพื้นฐาน) เข้ากับสรุป EBD, Clinical Pathways และกฎหมายวิชาชีพ",
        "",
        "## สารบัญหลัก (Dual-Track Portals)",
        f"- [[00_NL2_Master_Index]] — **NL2 (Clinical Sciences & Thai Dental Law):** `{total_nl2:,}` ข้อ",
        f"- [[NL1/00_NL1_Master_Index]] — **NL1 (Basic Medical & Dental Sciences):** `{total_nl1:,}` ข้อ (โครงสร้าง Phase 0 พร้อมนำเข้า Waves 1–9)",
        "- [[AI_Tutor_Prompt]] — System Prompt สำหรับวิเคราะห์ข้อสอบเชิงลึก",
        "",
        "## คลังความรู้หลัก (Knowledge Hubs)",
        "- **Evidence-Based Knowledge (`Evidence_Based_Knowledge/`):**",
    ]
    for cat_item in TOS_CATEGORIES:
        cname = cat_item["category"]
        for link in NL2_EBD_LINKS.get(cname, []):
            if link.startswith("Evidence_Based_Knowledge/"):
                master_lines.append(f"  - [[{link}]] — {cname}")
    master_lines.extend([
        "- **Clinical Pathways (`Clinical_Pathways/`):**",
        "  - [[Clinical_Pathways/Endodontics_Pathways]]",
        "  - [[Clinical_Pathways/Periodontics_Pathways]]",
        "  - [[Clinical_Pathways/Prosthodontics_Pathways]]",
        "- **Law Knowledge (`Law_Knowledge/`):** พ.ร.บ. วิชาชีพทันตกรรม, จรรยาบรรณ, พ.ร.บ. สถานพยาบาล, DSAT Mock Law",
        "",
        "## สถานะการซิงค์ล่าสุด",
        f"- ข้อสอบทั้งหมดใน Vault: **{total_all:,}** ข้อ (NL2: `{total_nl2:,}` / NL1: `{total_nl1:,}`)",
        f"- รูปภาพที่แนบใน `attachments/`: **{images_copied:,}** ไฟล์",
        f"- รูปภาพที่หาไฟล์ต้นทางไม่พบ: **{len(missing_images)}** รายการ",
        "",
    ])
    _write_text(vault_path / "00_NL_Master_Index.md", "\n".join(master_lines))

    # 2. NL2 Master Index: 00_NL2_Master_Index.md
    nl2_lines = [
        "---",
        "title: \"NL2 Master Index\"",
        "exam_level: \"nl2\"",
        f"total_questions: {total_nl2}",
        "tags:",
        "  - MOC",
        "  - NL2",
        "---",
        "# NL2 Master Index — ภาควิทยาคลินิก & กฎหมายวิชาชีพ",
        "",
        "กลับไปหน้าหลัก: [[00_NL_Master_Index]]",
        "",
        "## สรุปตามแหล่งที่มา (`exam_origin`)",
        "| ประเภท | จำนวนข้อ |",
        "| :--- | ---: |",
    ]
    for origin, cnt in sorted(origin_counts_nl2.items(), key=lambda kv: (-kv[1], kv[0])):
        nl2_lines.append(f"| `{origin}` | {cnt:,} |")

    nl2_lines.extend([
        "",
        "## 11 สาขาวิชา (เชื่อม Index + EBD + Pathways)",
        "| สาขาวิชา | จำนวนข้อ | ดัชนีข้อสอบ | คลังความรู้ |",
        "| :--- | ---: | :--- | :--- |",
    ])
    for item in TOS_CATEGORIES:
        cname = item["category"]
        safe_cat = clean_filename(cname)
        cnt = len(nl2_by_cat.get(cname, []))
        refs = " · ".join(f"[[{r}]]" for r in NL2_EBD_LINKS.get(cname, []))
        nl2_lines.append(f"| {cname} | {cnt:,} | [[NL2_Index/NL2_{safe_cat}_Index]] | {refs} |")
    nl2_lines.append("")
    _write_text(vault_path / "00_NL2_Master_Index.md", "\n".join(nl2_lines))

    # 3. NL2 Category Index notes (11 files)
    for item in TOS_CATEGORIES:
        cname = item["category"]
        safe_cat = clean_filename(cname)
        q_entries = nl2_by_cat.get(cname, [])
        refs = NL2_EBD_LINKS.get(cname, [])

        real_by_src: Dict[str, List[Tuple[Question, str]]] = defaultdict(list)
        other_by_origin: Dict[str, List[Tuple[Question, str]]] = defaultdict(list)
        for q, stem_name in q_entries:
            origin = q.exam_origin or "real_exam"
            if origin == "real_exam":
                real_by_src[q.source_exam or "Unknown"].append((q, stem_name))
            else:
                other_by_origin[origin].append((q, stem_name))

        lines = [
            "---",
            f"title: {yaml_quote(f'NL2 Index — {cname}')}",
            "exam_level: \"nl2\"",
            f"category: {yaml_quote(cname)}",
            f"total_questions: {len(q_entries)}",
            "tags:",
            "  - MOC",
            "  - NL2",
            f"  - {sanitize_tag(cname)}",
            "---",
            f"# NL2 Index: {cname}",
            "",
            "กลับไป: [[00_NL2_Master_Index]] · [[00_NL_Master_Index]]",
            "",
        ]
        if refs:
            lines.append("## เอกสารอ้างอิงที่เกี่ยวข้อง")
            for r in refs:
                lines.append(f"- [[{r}]]")
            lines.append("")

        real_total = sum(len(v) for v in real_by_src.values())
        lines.append(f"## ข้อสอบจริง (`real_exam` — {real_total:,} ข้อ)")
        if not real_by_src:
            lines.append("_ไม่มีข้อสอบจริงในหมวดนี้_")
        else:
            for src in sorted(real_by_src.keys()):
                items = sorted(real_by_src[src], key=lambda pair: pair[0].id)
                lines.append(f"\n### {src} ({len(items)} ข้อ)")
                for q, stem_name in items:
                    topic = f" · `{q.must_know_topic}`" if q.must_know_topic else ""
                    cog = f" [{q.cognitive_level}]" if q.cognitive_level else ""
                    lines.append(f"- [[{stem_name}]]{cog}{topic}")

        if other_by_origin:
            lines.append("\n## ข้อสอบจำลองและคลังซ้ำ (Mock / Duplicate Archive)")
            for origin in sorted(other_by_origin.keys()):
                items = sorted(other_by_origin[origin], key=lambda pair: pair[0].id)
                lines.append(f"\n### `{origin}` ({len(items)} ข้อ)")
                for q, stem_name in items:
                    src_label = f" ({q.source_exam})" if q.source_exam else ""
                    lines.append(f"- [[{stem_name}]]{src_label}")

        lines.append("")
        _write_text(vault_path / "NL2_Index" / f"NL2_{safe_cat}_Index.md", "\n".join(lines))

    # 4. NL1 Master Index: NL1/00_NL1_Master_Index.md
    nl1_lines = [
        "---",
        "title: \"NL1 Master Index\"",
        "exam_level: \"nl1\"",
        f"total_questions: {total_nl1}",
        "tags:",
        "  - MOC",
        "  - NL1",
        "---",
        "# NL1 Master Index — วิทยาศาสตร์การแพทย์และทันตกรรมพื้นฐาน",
        "",
        "กลับไปหน้าหลัก: [[00_NL_Master_Index]]",
        "",
        "> **สถานะ:** โครงสร้าง Dual-Track **Phase 0 พร้อมใช้งาน** — เตรียมนำเข้าไฟล์ PDF จริง 33 ไฟล์ (949 หน้า) ตามแผน Waves 1–9 (`2569 → 2561`)",
        "",
        "## TOS Blueprint: 10 สาขาวิชา (300 ข้อ / รอบสอบ)",
        "| สาขาวิชา | เป้าหมาย (ข้อ) | สัดส่วน (%) | ในคลังปัจจุบัน | ดัชนีสาขา |",
        "| :--- | ---: | ---: | ---: | :--- |",
    ]
    for item in NL1_TOS_CATEGORIES:
        cname = item["category"]
        safe_cat = clean_filename(cname)
        cnt = len(nl1_by_cat.get(cname, []))
        nl1_lines.append(
            f"| {cname} | {item['target_count']} | {item['target_pct']:.2f}% | {cnt:,} | [[NL1/Subjects/NL1_{safe_cat}_Index]] |"
        )

    nl1_lines.extend([
        "",
        "## TOS Blueprint: 4 Official ศ.ป.ท. Sections",
        "| Section | เป้าหมาย (ข้อ) | สัดส่วน (%) |",
        "| :--- | ---: | ---: |",
    ])
    for sec in NL1_TOS_TASKS:
        nl1_lines.append(f"| {sec['task']} | {sec['target_count']} | {sec['target_pct']:.2f}% |")

    nl1_lines.extend([
        "",
        "## ระดับพฤติกรรมการเรียนรู้ (Cognitive Target)",
    ])
    for cog in NL1_TOS_COGNITIVE:
        nl1_lines.append(f"- **{cog['level']}** — {cog['name']}: `{cog['target_pct']:.0f}%` ({cog['target_count']} ข้อ)")

    nl1_lines.extend([
        "",
        "## แผนการนำเข้าข้อสอบจริง Waves 1–9 (33 PDFs / 949 Pages)",
        "| Wave | ปี (พ.ศ. / ค.ศ.) | โฟลเดอร์ PDF | ไฟล์ | หน้า | หมายเหตุ |",
        "| :--- | :--- | :--- | ---: | ---: | :--- |",
    ])
    for wave, yr, folder, n_files, n_pages, note in NL1_WAVES:
        nl1_lines.append(f"| {wave} | {yr} | `{folder}` | {n_files} | {n_pages} | {note} |")

    if origin_counts_nl1:
        nl1_lines.extend(["", "## สรุปตามแหล่งที่มา (`exam_origin`)"])
        for origin, cnt in sorted(origin_counts_nl1.items(), key=lambda kv: (-kv[1], kv[0])):
            nl1_lines.append(f"- `{origin}`: **{cnt:,}** ข้อ")

    nl1_lines.extend([
        "",
        "## โน้ตสรุปวิทยาศาสตร์พื้นฐาน (NL1 Basic Science KB & Shared Vault Links)",
        "- [[NL1/Basic_Science_Notes/README|NL1 Basic Science Notes]]",
    ])
    for item in NL1_TOS_CATEGORIES:
        cname = item["category"]
        kb_links = NL1_KB_LINKS.get(cname, [])
        if kb_links:
            nl1_lines.append(f"- **{cname}:** " + " · ".join(f"[[{r}]]" for r in kb_links))
    nl1_lines.append("")
    _write_text(vault_path / "NL1" / "00_NL1_Master_Index.md", "\n".join(nl1_lines))

    # 5. NL1 Subject Index notes (10 files)
    for item in NL1_TOS_CATEGORIES:
        cname = item["category"]
        safe_cat = clean_filename(cname)
        q_entries = nl1_by_cat.get(cname, [])
        kb_links = NL1_KB_LINKS.get(cname, [])
        lines = [
            "---",
            f"title: {yaml_quote(f'NL1 Subject Index — {cname}')}",
            "exam_level: \"nl1\"",
            f"category: {yaml_quote(cname)}",
            f"target_count: {item['target_count']}",
            f"target_pct: {item['target_pct']}",
            f"total_questions: {len(q_entries)}",
            "tags:",
            "  - MOC",
            "  - NL1",
            f"  - {sanitize_tag(cname)}",
            "---",
            f"# NL1 Subject: {cname}",
            "",
            "กลับไป: [[NL1/00_NL1_Master_Index]] · [[00_NL_Master_Index]]",
            "",
            f"- **เป้าหมาย TOS:** {item['target_count']} ข้อ ({item['target_pct']:.2f}%)",
            f"- **จำนวนในคลังปัจจุบัน:** {len(q_entries):,} ข้อ",
            "",
        ]
        if kb_links:
            lines.append("## เอกสารความรู้เชื่อมโยง (Shared Vault Knowledge)")
            for r in kb_links:
                lines.append(f"- [[{r}]]")
            lines.append("")
        lines.append("## รายการข้อสอบ")
        if not q_entries:
            lines.append("_ยังไม่มีข้อสอบในสาขานี้ — จะอัปเดตอัตโนมัติเมื่อนำเข้า Waves 1–9_")
        else:
            by_src: Dict[str, List[Tuple[Question, str]]] = defaultdict(list)
            for q, stem_name in q_entries:
                by_src[q.source_exam or "Unknown"].append((q, stem_name))
            for src in sorted(by_src.keys()):
                items = sorted(by_src[src], key=lambda pair: pair[0].id)
                lines.append(f"\n### {src} ({len(items)} ข้อ)")
                for q, stem_name in items:
                    sec = f" · {q.task}" if q.task else ""
                    cog = f" [{q.cognitive_level}]" if q.cognitive_level else ""
                    lines.append(f"- [[NL1/{stem_name}]]{cog}{sec}")
        lines.append("")
        _write_text(vault_path / "NL1" / "Subjects" / f"NL1_{safe_cat}_Index.md", "\n".join(lines))

    # 6. NL1 Basic Science Notes (copy 10 curated KB files from repo + README)
    notes_dst = vault_path / "NL1" / "Basic_Science_Notes"
    notes_dst.mkdir(parents=True, exist_ok=True)
    kb_list_lines = []
    if NL1_KB_SRC_DIR.is_dir():
        for kb_file in sorted(NL1_KB_SRC_DIR.glob("NL1_KB_*.md")):
            shutil.copy2(kb_file, notes_dst / kb_file.name)
            kb_list_lines.append(f"- [[NL1/Basic_Science_Notes/{kb_file.stem}]]")
    _write_text(
        notes_dst / "README.md",
        "\n".join([
            "---",
            "title: \"NL1 Basic Science Notes\"",
            "exam_level: \"nl1\"",
            "tags:",
            "  - NL1",
            "  - Notes",
            "---",
            "# NL1 Basic Science Notes (10 Core Knowledge Notes)",
            "",
            "กลับไป: [[NL1/00_NL1_Master_Index]] · [[00_NL_Master_Index]]",
            "",
            "โน้ตสรุป High-Yield ทั้ง 10 สาขาวิชาของ NL1 ซึ่งเชื่อมโยงกับคลังความรู้ร่วม (`Evidence_Based_Knowledge/`, `Differential_Diagnosis/`, `Pharmacology_and_Materials/`, `Medical_Conditions/`, `Complications_Management/`) ใน Vault เดียวกัน:",
            "",
            *kb_list_lines,
            "",
        ]),
    )


def export_to_obsidian(
    vault_dir: str | Path = "Obsidian_NL_Exam",
    db_url: Optional[str] = None,
    images_roots: Optional[Sequence[str | Path]] = None,
    exam_level: str = "all",
) -> Dict[str, Any]:
    """Export questions, attachments, wikilinks, and MOC indexes to an Obsidian vault folder."""
    level_filter = str(exam_level or "all").strip().lower()
    if level_filter != "all":
        level_filter = normalize_exam_level(level_filter)

    vault_path = Path(vault_dir)
    attachments_dir = vault_path / "attachments"
    vault_path.mkdir(parents=True, exist_ok=True)
    attachments_dir.mkdir(parents=True, exist_ok=True)

    if images_roots:
        resolved_roots = [Path(r) for r in images_roots]
    else:
        resolved_roots = [
            REPO_ROOT / "images",
            REPO_ROOT / "frontend" / "public" / "images",
        ]

    db, engine = _open_session(db_url)
    try:
        query = db.query(Question).order_by(Question.id.asc())
        if level_filter != "all":
            query = query.filter(Question.exam_level == level_filter)
        questions = query.all()

        choices_by_q: Dict[int, List[Choice]] = defaultdict(list)
        for ch in db.query(Choice).order_by(Choice.question_id.asc(), Choice.id.asc()).all():
            choices_by_q[ch.question_id].append(ch)

        nl2_by_cat: Dict[str, List[Tuple[Question, str]]] = defaultdict(list)
        nl1_by_cat: Dict[str, List[Tuple[Question, str]]] = defaultdict(list)
        origin_counts_nl2: Dict[str, int] = defaultdict(int)
        origin_counts_nl1: Dict[str, int] = defaultdict(int)
        manifest_paths: List[str] = []
        copied_files: set[str] = set()
        missing_images: List[Tuple[int, str]] = []

        nl1_count = 0
        nl2_count = 0

        for q in questions:
            q_level = (q.exam_level or "nl2").strip().lower()
            origin = q.exam_origin or "real_exam"
            safe_cat = clean_filename(q.category)
            file_stem = f"Q{q.id:04d}_{safe_cat}"

            if q_level == "nl1":
                nl1_count += 1
                origin_counts_nl1[origin] += 1
                nl1_by_cat[q.category or "Unknown"].append((q, file_stem))
                rel_md = f"NL1/{file_stem}.md"
            else:
                nl2_count += 1
                origin_counts_nl2[origin] += 1
                nl2_by_cat[q.category or "Unknown"].append((q, file_stem))
                rel_md = f"{file_stem}.md"

            manifest_paths.append(rel_md)

            # Build clean YAML tags
            tags: List[str] = [q_level.upper()]
            for raw_tag in (origin, q.category, q.task, q.source_exam):
                t = sanitize_tag(raw_tag)
                if t and t not in tags:
                    tags.append(t)
            tags_yaml = "\n".join(f"  - {yaml_quote(t)}" for t in tags)

            # Resolve & copy images
            image_embeds: List[str] = []
            for img_entry in parse_image_paths(q.image_path):
                src_file, flat_name = resolve_image_file(img_entry, resolved_roots)
                if src_file is not None and flat_name:
                    dest_img = attachments_dir / flat_name
                    if not dest_img.exists():
                        shutil.copy2(src_file, dest_img)
                    copied_files.add(flat_name)
                    image_embeds.append(f"![[{flat_name}]]")
                else:
                    missing_images.append((q.id, img_entry))
            image_md = ("\n\n" + "\n".join(image_embeds) + "\n") if image_embeds else ""

            # Format choices
            choices = sorted(choices_by_q.get(q.id, []), key=_choice_sort_key)
            ans_clean = (q.correct_answer or "").strip().upper()
            choice_lines: List[str] = []
            for c in choices:
                is_right = (c.label or "").strip().upper() == ans_clean and ans_clean != ""
                prefix = "✅ " if is_right else "❌ "
                choice_lines.append(f"- {prefix}**{c.label}**: {c.text}")
            choices_text = "\n".join(choice_lines)

            stem_body = (q.stem or "").strip()
            prop_body = (q.proposition or "").strip()
            if not stem_body and not prop_body:
                stem_body = (q.question_text or "").strip()

            explanation_text = _format_explanation(q.explanation)

            # Graph View Wikilinks
            related_links: List[str] = ["- [[00_NL_Master_Index]]"]
            if q_level == "nl1":
                related_links.append("- [[NL1/00_NL1_Master_Index]]")
                related_links.append(f"- [[NL1/Subjects/NL1_{safe_cat}_Index]]")
                for kb_link in NL1_KB_LINKS.get(q.category or "", []):
                    related_links.append(f"- [[{kb_link}]]")
                if q.task:
                    related_links.append(f"- Section: {q.task}")
            else:
                related_links.append("- [[00_NL2_Master_Index]]")
                related_links.append(f"- [[NL2_Index/NL2_{safe_cat}_Index]]")
                for ebd_link in NL2_EBD_LINKS.get(q.category or "", []):
                    related_links.append(f"- [[{ebd_link}]]")
            related_md = "\n".join(related_links)

            frontmatter_lines = [
                "---",
                "tags:",
                tags_yaml,
                f"id: {q.id}",
                f"exam_level: {yaml_quote(q_level)}",
                f"exam_origin: {yaml_quote(origin)}",
                f"category: {yaml_quote(q.category or '')}",
                f"task: {yaml_quote(q.task or '')}",
                f"source_exam: {yaml_quote(q.source_exam or '')}",
                f"cognitive_level: {yaml_quote(q.cognitive_level or '')}",
                f"must_know_topic: {yaml_quote(q.must_know_topic or '')}",
                f"correct_answer: {yaml_quote(q.correct_answer or '')}",
                "---",
            ]

            md_content = (
                "\n".join(frontmatter_lines)
                + f"\n# คำถามที่ {q.id}\n\n"
                + f"**Stem:**\n{stem_body}\n\n"
                + f"**Proposition:**\n{prop_body}\n"
                + f"{image_md}\n"
                + f"## ตัวเลือก\n{choices_text}\n"
                + f"{explanation_text}\n"
                + f"## ความเชื่อมโยง (Related Knowledge)\n{related_md}\n"
            )

            _write_text(vault_path / rel_md, md_content)

        _write_moc_notes(
            vault_path=vault_path,
            nl2_by_cat=nl2_by_cat,
            nl1_by_cat=nl1_by_cat,
            origin_counts_nl2=origin_counts_nl2,
            origin_counts_nl1=origin_counts_nl1,
            images_copied=len(copied_files),
            missing_images=missing_images,
        )

        manifest_paths.sort()
        manifest = {
            "exam_level": level_filter,
            "total": len(questions),
            "nl1": nl1_count,
            "nl2": nl2_count,
            "images_copied": len(copied_files),
            "missing_images_count": len(missing_images),
            "missing_images": [{"question_id": qid, "image_path": p} for qid, p in missing_images],
            "files": manifest_paths,
        }
        _write_text(
            vault_path / ".nl_export_manifest.json",
            json.dumps(manifest, ensure_ascii=False, indent=2),
        )

        print(
            f"EXPORT_DONE total={len(questions)} nl2={nl2_count} nl1={nl1_count} "
            f"images_copied={len(copied_files)} missing_images={len(missing_images)} "
            f"output='{vault_path}'"
        )
        return {
            "total": len(questions),
            "nl1": nl1_count,
            "nl2": nl2_count,
            "images_copied": len(copied_files),
            "missing_images": missing_images,
            "manifest_paths": manifest_paths,
        }
    finally:
        db.close()
        engine.dispose()


def main() -> None:
    parser = argparse.ArgumentParser(description="Export Dual-Track NL1/NL2 exam bank to Obsidian Vault")
    parser.add_argument("--output-dir", default="Obsidian_NL_Exam", help="Target Obsidian vault folder")
    parser.add_argument("--db", default=None, help="SQLAlchemy DB URL (default: env DATABASE_URL or sqlite:///data/exam_bank.db)")
    parser.add_argument("--images-root", action="append", default=None, help="Image root directory (repeatable)")
    parser.add_argument("--exam-level", default="all", choices=["all", "nl1", "nl2"], help="Filter by exam level")
    args = parser.parse_args()

    export_to_obsidian(
        vault_dir=args.output_dir,
        db_url=args.db,
        images_roots=args.images_root,
        exam_level=args.exam_level,
    )


if __name__ == "__main__":
    main()
