#!/usr/bin/env python3
"""
Phase 1: Obsidian + NL1_KB + TF-IDF Semantic Knowledge Graph Builder.

Reads:
  - /tmp/obsidian_kb_cache/*/*.md  (24 Obsidian Vault knowledge notes)
  - nl1_kb_notes/*.md              (10 NL1 pre-clinical knowledge notes)
  - data/exam_bank.db              (read-only: 4,843 active exam questions)

Emits compact, CDN-served lazy JSON bundles (0 bytes inside Vercel Python Lambda):
  - frontend/public/data/kb_nodes.json
  - frontend/public/data/question_links.json
"""

import gzip
import json
import re
import sqlite3
from collections import Counter, defaultdict
from itertools import combinations
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import linear_kernel

REPO = Path("/tmp/dental-nl-exam-w3-push")
DB_PATH = REPO / "data" / "exam_bank.db"
OBS_CACHE = Path("/tmp/obsidian_kb_cache")
NL1_KB_DIR = REPO / "nl1_kb_notes"
OUT_DIR = REPO / "frontend" / "public" / "data"
OUT_NODES = OUT_DIR / "kb_nodes.json"
OUT_LINKS = OUT_DIR / "question_links.json"

LABEL_MAP = {"ก": "1", "ข": "2", "ค": "3", "ง": "4", "จ": "5", "1": "1", "2": "2", "3": "3", "4": "4", "5": "5"}
LAW_CAT = "กฎหมายและจรรยาบรรณ"

GROUP_MAP = {
    "Evidence_Based_Knowledge": "ebd",
    "Differential_Diagnosis": "differential",
    "Medical_Conditions": "algorithm",
    "Complications_Management": "complications",
    "Pharmacology_and_Materials": "pharm",
    "Clinical_Pathways": "pathway",
}

EBD_SPEC_MAP = {
    "EBD_01_Oral_Diagnosis": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "EBD_02_Occlusion_TMD": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "EBD_03_Oral_Surgery": "ศัลยศาสตร์ช่องปาก",
    "EBD_04_Periodontics": "ปริทันตวิทยา",
    "EBD_05_Operative": "ทันตกรรมบูรณะ/หัตถการ",
    "EBD_06_Endodontics": "วิทยาเอ็นโดดอนต์",
    "EBD_07_Prosthodontics": "ทันตกรรมประดิษฐ์",
    "EBD_08_Orthodontics": "ทันตกรรมจัดฟัน",
    "EBD_09_Pediatric": "ทันตกรรมสำหรับเด็ก",
    "EBD_10_Community": "ทันตกรรมชุมชน",
    "EBD_11_Law_Ethics": "กฎหมายและจรรยาบรรณ",
}

PATHWAY_SPEC_MAP = {
    "Endodontics_Pathways": "วิทยาเอ็นโดดอนต์",
    "Periodontics_Pathways": "ปริทันตวิทยา",
    "Prosthodontics_Pathways": "ทันตกรรมประดิษฐ์",
}

NL1_KB_SPEC_MAP = {
    "NL1_KB_01_Head_Neck_Anatomy": "กายวิภาคศาสตร์และศีรษะ-ลำคอ",
    "NL1_KB_02_Oral_Histology_Biology": "จุลกายวิภาคศาสตร์และชีววิทยาช่องปาก",
    "NL1_KB_03_Physiology": "สรีรวิทยา",
    "NL1_KB_04_Biochemistry_Molecular": "ชีวเคมีและอณูชีววิทยา",
    "NL1_KB_05_Microbiology_Immunology": "จุลชีววิทยาและวิทยาภูมิคุ้มกัน",
    "NL1_KB_06_General_Oral_Pathology": "พยาธิวิทยาทั่วไปและพยาธิวิทยาช่องปาก",
    "NL1_KB_07_Pharmacology": "เภสัชวิทยา",
    "NL1_KB_08_Dental_Anatomy_Occlusion": "ทันตกายวิภาคศาสตร์และการสบฟัน",
    "NL1_KB_09_Dental_Materials": "ทันตวัสดุศาสตร์",
    "NL1_KB_10_Behavioral_Epi_Research": "พฤติกรรมศาสตร์ ระบาดวิทยา และวิจัย",
}

# Domain keyword boosts for high-precision Obsidian matching
DOMAIN_BOOSTS = [
    ("Oral_Mucosal_Lesions", re.compile(r"pemphig|lichen\s*planus|aphthous|herpes|hsv|candida|leukoplakia|erythroplakia|ตุ่มน้ำ|แผลในช่องปาก|ฝ้าขาว|ปื้นขาว|desquamative|nikolsky|tzanck|wickham", re.I)),
    ("Cysts_and_Tumors", re.compile(r"ameloblastoma|\bokc\b|keratocyst|dentigerous|radicular cyst|odontoma|calcifying|soap bubble|multilocular|unilocular|myxoma|giant cell|ceot|pindborg|ถุงน้ำ|เนื้องอก", re.I)),
    ("Bleeding_Disorders", re.compile(r"warfarin|\binr\b|aspirin|clopidogrel|doac|noac|rivaroxaban|apixaban|dabigatran|anticoag|antiplatelet|hemophilia|aptt|bleeding time|เกล็ดเลือด|เลือดออกง่าย|ละลายลิ่มเลือด", re.I)),
    ("Antibiotic_Prophylaxis", re.compile(r"endocarditis|\bie\b|prophylaxis|prosthetic valve|amoxicillin\s*2\s*g|2\s*g|600\s*mg|ลิ้นหัวใจ|หัวใจเทียม|ป้องกันการติดเชื้อ", re.I)),
    ("Special_Care_Patients", re.compile(r"ตั้งครรภ์|pregnan|trimester|เบาหวาน|hba1c|ไทรอยด์|thyroid|dialysis|ฟอกไต|ไตวาย|โรคตับ|ตับแข็ง|bisphosphonate|mronj|radiation|ฉายรังสี|\born\b|hiv|cd4", re.I)),
    ("Medical_Emergencies", re.compile(r"syncope|anaphylax|asthma|หอบหืด|hypoglycem|น้ำตาลต่ำ|seizure|ชัก|angina|เจ็บหน้าอก|epinephrine.*im|airway|ฉุกเฉิน|เป็นลม|ช็อก|cpr", re.I)),
    ("Procedural_Complications", re.compile(r"perforat|strip|ledge|instrument separat|file หัก|oroantral|\boac\b|root.*sinus|dry socket|alveolar osteitis|paraesthesia|paresthesia|ชา.*ริมฝีปาก|emphysema|avulsi|swallow", re.I)),
    ("Local_Anesthetics", re.compile(r"lidocaine|articaine|mepivacaine|bupivacaine|prilocaine|\bmrd\b|max.*dose|epinephrine|1:100,000|1:80,000|ianb|inferior alveolar|gow-gates|vazirani|ยาชา|vasoconstrictor|methemoglob", re.I)),
    ("Analgesics_and_Antibiotics", re.compile(r"amoxicillin|clindamycin|metronidazole|azithromycin|penicillin|ibuprofen|nsaid|naproxen|mefenamic|paracetamol|acetaminophen|doxycycline|analgesic|antibiotic|ปฏิชีวนะ|แก้ปวด", re.I)),
    ("Dental_Materials", re.compile(r"composite|\bgic\b|rmgic|glass ionomer|amalgam|zirconia|lithium disilicate|e\.max|pfm|impression|alginate|pvs|silicone|etch|bonding|silane|mdp|cement|resin|ทันตวัสดุ|เซรามิก", re.I)),
]


def clean_md_inline(s: str) -> str:
    s = re.sub(r"!\[[^\]]*\]\([^)]+\)", "", s)
    s = re.sub(r"\[\[([^\]|]+)\|([^\]]+)\]\]", r"\2", s)
    s = re.sub(r"\[\[([^\]]+)\]\]", r"\1", s)
    s = re.sub(r"<br\s*/?>", " · ", s, flags=re.I)
    s = re.sub(r"\$\$([^$]+)\$\$", r"\1", s)
    s = re.sub(r"\$([^$]+)\$", r"\1", s)
    # Unwrap LaTeX \text{...} and \frac{A}{B}
    for _ in range(3):
        s = re.sub(r"\\text\{([^{}]*)\}", r"\1", s)
    for _ in range(2):
        s = re.sub(r"\\frac\{([^{}]*)\}\{([^{}]*)\}", r"(\1) / \2", s)
    # Replace common LaTeX operators & Greek letters (use (?![A-Za-z]) so \Sigma4 matches)
    latex_map = [
        (r"\\geq(?![A-Za-z])", "≥"),
        (r"\\ge(?![A-Za-z])", "≥"),
        (r"\\leq(?![A-Za-z])", "≤"),
        (r"\\le(?![A-Za-z])", "≤"),
        (r"\\approx(?![A-Za-z])", "≈"),
        (r"\\pm(?![A-Za-z])", "±"),
        (r"\\times(?![A-Za-z])", "×"),
        (r"\\rightarrow(?![A-Za-z])", "→"),
        (r"\\to(?![A-Za-z])", "→"),
        (r"\\infty(?![A-Za-z])", "∞"),
        (r"\\Sigma(?![A-Za-z])", "Σ "),
        (r"\\gamma_1(?![A-Za-z0-9])", "γ₁"),
        (r"\\gamma_2(?![A-Za-z0-9])", "γ₂"),
        (r"\\gamma(?![A-Za-z])", "γ"),
        (r"\\eta'", "η'"),
        (r"\\eta(?![A-Za-z])", "η"),
    ]
    for pat, rep in latex_map:
        s = re.sub(pat, rep, s)
    # Protect literal escaped asterisks like HLA-B\*1502 before stripping markdown italics/bold
    s = s.replace(r"\*", "\u0001")
    # Convert simple chemical/formula numeric subscripts like Ag_3Sn -> Ag₃Sn
    sub_digits = str.maketrans("123456", "₁₂₃₄₅₆")
    s = re.sub(r"(?<=[A-Za-zγ])_([1-6])", lambda m: m.group(1).translate(sub_digits), s)
    # Strip markdown bold, single-asterisk italics, and inline code
    s = re.sub(r"\*\*([^*]+)\*\*", r"\1", s)
    s = re.sub(r"\*([^*\n]+)\*", r"\1", s)
    s = s.replace("\u0001", "*")
    s = re.sub(r"`([^`]+)`", r"\1", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def parse_markdown_tables(lines):
    tables = []
    i = 0
    while i < len(lines) - 2:
        if lines[i].strip().startswith("|") and re.match(r"^\s*\|[\s:\-|]+\|\s*$", lines[i + 1]):
            headers = [clean_md_inline(c) for c in lines[i].strip().strip("|").split("|")]
            i += 2
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                row = [clean_md_inline(c) for c in lines[i].strip().strip("|").split("|")]
                if len(row) == len(headers) and any(row):
                    rows.append([c[:160] for c in row])
                i += 1
            if headers and rows:
                tables.append({"headers": headers, "rows": rows[:10]})
        else:
            i += 1
    return tables


def parse_md_file(path: Path, group: str, specialty: str):
    text = path.read_text(encoding="utf-8", errors="replace")
    # Strip YAML frontmatter
    text = re.sub(r"^---\s*\n.*?\n---\s*\n", "", text, flags=re.S)
    lines = text.splitlines()
    stem = path.stem

    doc_title = stem.replace("_", " ")
    for ln in lines:
        if ln.startswith("# "):
            doc_title = clean_md_inline(ln[2:])
            break

    # Split by ## headings
    sections = []
    cur_h = doc_title
    cur_lines = []
    for ln in lines:
        if ln.startswith("## "):
            if cur_lines:
                sections.append((cur_h, cur_lines))
            cur_h = clean_md_inline(ln[3:])
            cur_lines = []
        elif ln.startswith("# "):
            continue
        else:
            cur_lines.append(ln)
    if cur_lines:
        sections.append((cur_h, cur_lines))

    nodes = []
    for idx, (heading, s_lines) in enumerate(sections, start=1):
        # Skip pure references / image-only / empty sections
        if re.search(r"references?\s*&?\s*evidence|แหล่งอ้างอิง|เอกสารอ้างอิง", heading, re.I):
            continue
        tables = parse_markdown_tables(s_lines)
        bullets = []
        if_then = []
        for ln in s_lines:
            st = ln.strip()
            if not st or st.startswith("|") or st.startswith("![") or st == "---" or st.startswith("*หมายเหตุ"):
                continue
            if re.match(r"^(?:[-*+]\s+)?(?:[*_]*)(?:IF|Decision|THEN)\b|^[-*+]\s+➡️", st, re.I):
                cleaned = clean_md_inline(re.sub(r"^[-*+]\s+", "", st))
                if len(cleaned) >= 12:
                    if_then.append(cleaned[:220])
            elif re.match(r"^[-*+]\s+", st) or re.match(r"^\d+\.\s+", st):
                cleaned = clean_md_inline(re.sub(r"^(?:[-*+]|\d+\.)\s+", "", st))
                if len(cleaned) >= 14:
                    bullets.append(cleaned[:220])

        full_text = clean_md_inline("\n".join(s_lines))
        if not bullets and not tables and not if_then:
            # Take concise summary sentences if paragraph-only
            if len(full_text) >= 40:
                bullets = [full_text[:260]]
            else:
                continue

        node_id = f"{stem}_s{idx}"
        nodes.append({
            "id": node_id,
            "doc_key": stem,
            "group": group,
            "source_file": f"{path.parent.name}/{path.name}",
            "doc_title": doc_title[:80],
            "title": heading[:90],
            "specialty": specialty or "",
            "bullets": bullets[:6],
            "if_then": if_then[:6],
            "tables": tables[:2],
            "_search_text": f"{doc_title} {heading} {full_text}"[:3500],
        })
    return nodes


def parse_be_year(source_exam: str, exam_level: str) -> str:
    s = str(source_exam)
    for pair in [("2569", "2026"), ("2568", "2025"), ("2567", "2024"), ("2566", "2023"), ("2565", "2022"), ("2564", "2021"), ("2563", "2020"), ("2562", "2019"), ("2561", "2018")]:
        if pair[0] in s or pair[1] in s:
            return pair[0]
    if "70" in s:
        return "2570"
    return ""


def truncate(s: str, max_len: int = 84) -> str:
    s = re.sub(r"\s+", " ", str(s or "")).strip()
    return s if len(s) <= max_len else s[: max_len - 1].rstrip() + "…"


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Load Obsidian 24 KB notes + 10 NL1_KB notes
    all_nodes = []
    if not OBS_CACHE.exists():
        raise FileNotFoundError(f"Missing {OBS_CACHE} — copy Obsidian KB notes first!")
    for folder, grp in GROUP_MAP.items():
        for md in sorted((OBS_CACHE / folder).glob("*.md")):
            spec = EBD_SPEC_MAP.get(md.stem, PATHWAY_SPEC_MAP.get(md.stem, ""))
            all_nodes.extend(parse_md_file(md, grp, spec))

    nl1_node_count = 0
    for md in sorted(NL1_KB_DIR.glob("*.md")):
        spec = NL1_KB_SPEC_MAP.get(md.stem, "")
        parsed = parse_md_file(md, "nl1_kb", spec)
        nl1_node_count += len(parsed)
        all_nodes.extend(parsed)

    print(f"Parsed {len(all_nodes)} structured knowledge nodes (Obsidian={len(all_nodes)-nl1_node_count}, NL1_KB={nl1_node_count})")
    print(f"  Nodes with Markdown tables: {sum(1 for n in all_nodes if n['tables'])}")
    print(f"  Nodes with IF/THEN algorithms: {sum(1 for n in all_nodes if n['if_then'])}")

    # 2. Load active exam questions (NL1 real 2,610 + NL2 real 2,083 + Law mocks 150)
    conn = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    q_df = pd.read_sql_query(
        """
        SELECT id, exam_level, exam_origin, source_exam, category, task,
               stem, proposition, question_text, must_know_topic,
               cognitive_level, image_path, correct_answer
        FROM questions
        WHERE (exam_origin = 'real_exam')
           OR (exam_level = 'nl2' AND category = ? AND exam_origin IN ('dsat_mock', 'ai_mock'))
        ORDER BY id
        """,
        conn,
        params=(LAW_CAT,),
    )
    c_df = pd.read_sql_query(
        f"SELECT question_id, label, text FROM choices WHERE question_id IN ({','.join(map(str, q_df['id'].tolist()))})",
        conn,
    )
    conn.close()

    c_df["norm_label"] = c_df["label"].astype(str).str.strip().map(LABEL_MAP)
    q_df["norm_ans"] = q_df["correct_answer"].astype(str).str.strip().map(LABEL_MAP)
    ans_map = {}
    for _, r in c_df.iterrows():
        if r["norm_label"]:
            ans_map[(int(r["question_id"]), r["norm_label"])] = str(r["text"] or "").strip()

    q_df["corr_text"] = [ans_map.get((int(qid), na), "") for qid, na in zip(q_df["id"], q_df["norm_ans"])]
    q_df["year_be"] = [parse_be_year(s, lv) for s, lv in zip(q_df["source_exam"], q_df["exam_level"])]
    q_df["has_image"] = q_df["image_path"].fillna("").str.strip().ne("")
    q_df["search_text"] = (
        q_df["stem"].fillna("") + " " + q_df["question_text"].fillna("") + " " + q_df["corr_text"].fillna("") + " " + q_df["must_know_topic"].fillna("")
    )
    q_df["prompt_text"] = (q_df["stem"].fillna("") + " " + q_df["question_text"].fillna("") + " " + q_df["corr_text"].fillna(""))

    n_q = len(q_df)
    print(f"Loaded {n_q} active questions (NL1={(q_df['exam_level']=='nl1').sum()}, NL2={(q_df['exam_level']=='nl2').sum()})")

    # 3. Topic umbrella profiles (for Layer 1 breadcrumb & Layer 2 sibling context)
    nl2_real = q_df[(q_df["exam_level"] == "nl2") & (q_df["exam_origin"] == "real_exam")]
    nl1_real = q_df[(q_df["exam_level"] == "nl1") & (q_df["exam_origin"] == "real_exam")]

    # Intra-stem cross-specialty bridges
    stem_pair_counts = defaultdict(Counter)
    for _, grp in nl2_real.groupby("stem"):
        cats = sorted(set(grp["category"].tolist()))
        if len(cats) >= 2:
            for a, b in combinations(cats, 2):
                stem_pair_counts[a][b] += 1
                stem_pair_counts[b][a] += 1

    cat_top_topics = {}
    for cat, g in nl2_real.groupby("category"):
        vc = g[g["must_know_topic"].fillna("").str.strip().ne("")]["must_know_topic"].value_counts()
        cat_top_topics[cat] = [(t, int(c)) for t, c in vc.head(6).items()]

    topic_profiles = {}
    for topic, g in nl2_real[nl2_real["must_know_topic"].fillna("").str.strip().ne("")].groupby("must_know_topic"):
        cat = g["category"].value_counts().index[0]
        yrs = int(g["year_be"].nunique())
        siblings = [t for t, _ in cat_top_topics.get(cat, []) if t != topic][:4]
        cross_specs = [c for c, _ in stem_pair_counts.get(cat, Counter()).most_common(2)]
        topic_profiles[topic] = {
            "cat": cat,
            "n": int(len(g)),
            "yrs": yrs,
            "yrs_tot": 7,
            "p_pct": round(float((g["cognitive_level"] == "P").mean() * 100), 1),
            "img_pct": round(float(g["has_image"].mean() * 100), 1),
            "sibs": siblings,
            "cross": cross_specs,
        }

    # NL1 category umbrella profiles
    nl1_profiles = {}
    for cat, g in nl1_real.groupby("category"):
        nl1_profiles[cat] = {
            "cat": cat,
            "n": int(len(g)),
            "yrs": int(g["year_be"].nunique()),
            "yrs_tot": 9,
            "p_pct": round(float((g["cognitive_level"] == "P").mean() * 100), 1),
            "img_pct": round(float(g["has_image"].mean() * 100), 1),
        }

    # 4. Build unified TF-IDF space over questions + KB nodes
    vec = TfidfVectorizer(
        analyzer="char_wb",
        ngram_range=(3, 5),
        min_df=2,
        max_features=22000,
        sublinear_tf=True,
    )
    corpus = q_df["search_text"].tolist() + [n["_search_text"] for n in all_nodes]
    X_all = vec.fit_transform(corpus)
    X_q = X_all[:n_q]
    X_kb = X_all[n_q:]

    # Question -> KB cosine matrix
    sim_q_kb = linear_kernel(X_q, X_kb)

    # Same-stem siblings map (only for real_exam or mocks sharing exact stem)
    stem_groups = defaultdict(list)
    for row_idx, r in q_df.iterrows():
        st = str(r["stem"] or "").strip()
        if len(st) >= 20:
            stem_groups[(r["exam_level"], st)].append(row_idx)

    # Pre-split indices for fast batch similarity
    nl1_idx = np.where((q_df["exam_level"].values == "nl1") & (q_df["exam_origin"].values == "real_exam"))[0]
    nl2_idx = np.where((q_df["exam_level"].values == "nl2") & (q_df["exam_origin"].values == "real_exam"))[0]

    # Pre-compute cross-exam similarity matrices (fast sparse matmul!)
    sim_nl2_nl1 = linear_kernel(X_q[nl2_idx], X_q[nl1_idx])
    sim_nl2_nl2 = linear_kernel(X_q[nl2_idx], X_q[nl2_idx])
    sim_nl1_nl1 = linear_kernel(X_q[nl1_idx], X_q[nl1_idx])

    # Build lookup maps from row_idx to best cross/similar
    nl2_pos_map = {int(ri): p for p, ri in enumerate(nl2_idx)}
    nl1_pos_map = {int(ri): p for p, ri in enumerate(nl1_idx)}

    # Group node indices by doc_key / specialty / group
    node_doc_keys = np.array([n["doc_key"] for n in all_nodes])
    node_groups = np.array([n["group"] for n in all_nodes])
    node_specs = np.array([n["specialty"] for n in all_nodes])

    # 5. Generate compact per-question links (with dict-encoded cat/task tables!)
    cat_list = sorted(set(q_df["category"].dropna().astype(str).tolist()))
    task_list = sorted(set(q_df["task"].dropna().astype(str).tolist()))
    cat_id_map = {c: idx for idx, c in enumerate(cat_list)}
    task_id_map = {t: idx for idx, t in enumerate(task_list)}

    links = {}
    used_node_ids = set()
    cov = Counter()

    q_rows_list = q_df.to_dict("records")
    for i, r in enumerate(q_rows_list):
        qid = str(int(r["id"]))
        lvl = r["exam_level"]
        cat = r["category"]
        prompt_txt = r["prompt_text"]

        # (a) Matched Obsidian / NL1_KB knowledge cards (max 3 high-precision)
        scores = sim_q_kb[i].copy()
        # Apply domain keyword boost ONLY to matching high-yield doc_keys
        matched_boost_keys = set()
        for doc_key, rx in DOMAIN_BOOSTS:
            if rx.search(prompt_txt):
                matched_boost_keys.add(doc_key)

        candidate_ids = []
        # Priority 1: Best node from each boosted specialty doc (Differential/Algorithm/Pharm/Complications)
        for bk in matched_boost_keys:
            mask = node_doc_keys == bk
            if np.any(mask):
                b_idxs = np.where(mask)[0]
                best_j = b_idxs[int(np.argmax(scores[b_idxs]))]
                # Extra boost for table-bearing differential/algorithm nodes
                bonus = 0.25 + (0.06 if all_nodes[best_j]["tables"] or all_nodes[best_j]["if_then"] else 0.0)
                candidate_ids.append((float(scores[best_j]) + bonus, best_j))

        # Priority 2: Best same-specialty EBD / pathway / nl1_kb node
        if lvl == "nl2":
            spec_mask = (node_specs == cat) & np.isin(node_groups, ["ebd", "pathway"])
        else:
            spec_mask = (node_specs == cat) & (node_groups == "nl1_kb")
        if np.any(spec_mask):
            s_idxs = np.where(spec_mask)[0]
            best_s = s_idxs[int(np.argmax(scores[s_idxs]))]
            candidate_ids.append((float(scores[best_s]) + 0.14, best_s))

        # Priority 3: For NL2, also pull top 1 foundational NL1_KB note if high cosine
        if lvl == "nl2" and cat != LAW_CAT:
            n1_mask = node_groups == "nl1_kb"
            if np.any(n1_mask):
                n1_idxs = np.where(n1_mask)[0]
                best_n1 = n1_idxs[int(np.argmax(scores[n1_idxs]))]
                if scores[best_n1] >= 0.14:
                    candidate_ids.append((float(scores[best_n1]) + 0.04, best_n1))

        # Priority 4: Overall best Obsidian table/algo node above threshold
        obs_hi = np.isin(node_groups, ["differential", "algorithm", "complications", "pharm", "pathway"])
        if np.any(obs_hi):
            o_idxs = np.where(obs_hi)[0]
            top_o = o_idxs[int(np.argmax(scores[o_idxs]))]
            if scores[top_o] >= 0.18:
                candidate_ids.append((float(scores[top_o]), top_o))

        # Deduplicate keeping max score & prefer distinct doc_keys
        candidate_ids.sort(key=lambda x: x[0], reverse=True)
        kb_selected = []
        seen_docs = set()
        for sc, j in candidate_ids:
            nd = all_nodes[j]
            if nd["doc_key"] in seen_docs:
                continue
            kb_selected.append(nd["id"])
            seen_docs.add(nd["doc_key"])
            used_node_ids.add(nd["id"])
            if len(kb_selected) >= 3:
                break

        if kb_selected:
            cov["has_kb"] += 1
            if lvl == "nl2":
                cov["nl2_has_kb"] += 1
            if any(all_nodes[next(k for k, x in enumerate(all_nodes) if x["id"] == nid)]["group"] in ("differential", "algorithm", "complications", "pharm") for nid in kb_selected):
                cov["has_diff_or_algo"] += 1
                if lvl == "nl2":
                    cov["nl2_has_diff_or_algo"] += 1

        # (b) Same-stem siblings (up to 3) — compact tuple: [id, catIdx, taskIdx, snippet, isCross(0|1)]
        st_key = (lvl, str(r["stem"] or "").strip())
        sib_items = []
        for si in stem_groups.get(st_key, []):
            if si == i:
                continue
            sr = q_rows_list[si]
            sib_items.append([
                int(sr["id"]),
                cat_id_map.get(sr["category"], -1),
                task_id_map.get(sr["task"], -1),
                truncate(sr["proposition"] or sr["question_text"], 70),
                1 if sr["category"] != cat else 0,
            ])
            if len(sib_items) >= 3:
                break
        if sib_items:
            cov["has_stem_sibs"] += 1
            if any(it[4] == 1 for it in sib_items):
                cov["has_cross_spec_stem"] += 1

        # (c) Cross-exam bridge (NL2 <-> NL1) — compact tuple: [id, 'nl1'|'nl2', catIdx, year, simPct, snippet]
        bridge_items = []
        if i in nl2_pos_map and cat != LAW_CAT:
            p = nl2_pos_map[i]
            row_s = sim_nl2_nl1[p]
            top2 = np.argpartition(row_s, -2)[-2:]
            top2 = top2[np.argsort(row_s[top2])[::-1]]
            for ti in top2:
                sc = float(row_s[ti])
                if sc >= 0.22:
                    br = q_rows_list[int(nl1_idx[ti])]
                    bridge_items.append([
                        int(br["id"]),
                        "nl1",
                        cat_id_map.get(br["category"], -1),
                        br["year_be"],
                        int(round(sc * 100)),
                        truncate(br["proposition"] or br["question_text"], 68),
                    ])
        elif i in nl1_pos_map:
            p = nl1_pos_map[i]
            row_s = sim_nl2_nl1[:, p]
            top2 = np.argpartition(row_s, -2)[-2:]
            top2 = top2[np.argsort(row_s[top2])[::-1]]
            for ti in top2:
                sc = float(row_s[ti])
                if sc >= 0.22:
                    br = q_rows_list[int(nl2_idx[ti])]
                    bridge_items.append([
                        int(br["id"]),
                        "nl2",
                        cat_id_map.get(br["category"], -1),
                        br["year_be"],
                        int(round(sc * 100)),
                        truncate(br["proposition"] or br["question_text"], 68),
                    ])
        if bridge_items:
            cov["has_bridge"] += 1

        # (d) Similar / recycled same-level questions — compact tuple: [id, catIdx, year, simPct, snippet]
        sim_items = []
        cur_stem = str(r["stem"] or "").strip()
        if i in nl2_pos_map:
            p = nl2_pos_map[i]
            row_s = sim_nl2_nl2[p]
            cand_order = np.argsort(row_s)[-18:][::-1]
            for ci in cand_order:
                ri = int(nl2_idx[ci])
                if ri == i:
                    continue
                sc = float(row_s[ci])
                if sc < 0.30:
                    break
                sr = q_rows_list[ri]
                if str(sr["stem"] or "").strip() == cur_stem:
                    continue
                sim_items.append([
                    int(sr["id"]),
                    cat_id_map.get(sr["category"], -1),
                    sr["year_be"],
                    int(round(sc * 100)),
                    truncate(sr["proposition"] or sr["question_text"], 68),
                ])
                if len(sim_items) >= 2:
                    break
        elif i in nl1_pos_map:
            p = nl1_pos_map[i]
            row_s = sim_nl1_nl1[p]
            cand_order = np.argsort(row_s)[-18:][::-1]
            for ci in cand_order:
                ri = int(nl1_idx[ci])
                if ri == i:
                    continue
                sc = float(row_s[ci])
                if sc < 0.30:
                    break
                sr = q_rows_list[ri]
                if str(sr["stem"] or "").strip() == cur_stem:
                    continue
                sim_items.append([
                    int(sr["id"]),
                    cat_id_map.get(sr["category"], -1),
                    sr["year_be"],
                    int(round(sc * 100)),
                    truncate(sr["proposition"] or sr["question_text"], 68),
                ])
                if len(sim_items) >= 2:
                    break
        if sim_items:
            cov["has_sim"] += 1

        entry = {}
        if kb_selected:
            entry["kb"] = kb_selected
        if sib_items:
            entry["st"] = sib_items
        if bridge_items:
            entry["br"] = bridge_items
        if sim_items:
            entry["sm"] = sim_items
        if entry:
            links[qid] = entry

    # Strip internal _search_text & keep only referenced nodes
    clean_nodes = {}
    for nd in all_nodes:
        if nd["id"] not in used_node_ids:
            continue
        item = {
            "g": nd["group"],
            "src": nd["source_file"],
            "dt": nd["doc_title"],
            "t": nd["title"],
        }
        if nd["bullets"]:
            item["b"] = nd["bullets"]
        if nd["if_then"]:
            item["a"] = nd["if_then"]
        if nd["tables"]:
            item["tb"] = nd["tables"]
        clean_nodes[nd["id"]] = item

    nodes_payload = {
        "meta": {"total_nodes": len(clean_nodes), "obsidian_files": 24, "nl1_kb_files": 10},
        "nodes": clean_nodes,
        "topic_profiles": topic_profiles,
        "nl1_profiles": nl1_profiles,
    }

    links_payload = {
        "cats": cat_list,
        "tasks": task_list,
        "q": links,
    }
    OUT_NODES.write_text(json.dumps(nodes_payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    OUT_LINKS.write_text(json.dumps(links_payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    n_raw, n_gz = OUT_NODES.stat().st_size, len(gzip.compress(OUT_NODES.read_bytes()))
    l_raw, l_gz = OUT_LINKS.stat().st_size, len(gzip.compress(OUT_LINKS.read_bytes()))
    nl2_n = int((q_df["exam_level"] == "nl2").sum())

    print(f"WRITTEN: {OUT_NODES} raw={n_raw/1024:.1f} KB, gzip={n_gz/1024:.1f} KB ({len(clean_nodes)} referenced nodes)")
    print(f"WRITTEN: {OUT_LINKS} raw={l_raw/1024:.1f} KB, gzip={l_gz/1024:.1f} KB ({len(links)}/{n_q} Qs)")
    print(f"TOTAL: raw={(n_raw+l_raw)/1024/1024:.2f} MB, gzip={(n_gz+l_gz)/1024:.1f} KB")
    print(f"COVERAGE (All {n_q}): kb={cov['has_kb']} ({cov['has_kb']/n_q*100:.1f}%), diff/algo/pharm={cov['has_diff_or_algo']} ({cov['has_diff_or_algo']/n_q*100:.1f}%), stem_sib={cov['has_stem_sibs']} ({cov['has_stem_sibs']/n_q*100:.1f}%), cross_spec_stem={cov['has_cross_spec_stem']}, bridge={cov['has_bridge']} ({cov['has_bridge']/n_q*100:.1f}%), similar={cov['has_sim']} ({cov['has_sim']/n_q*100:.1f}%)")
    print(f"COVERAGE (NL2 {nl2_n}): kb={cov['nl2_has_kb']} ({cov['nl2_has_kb']/nl2_n*100:.1f}%), diff/algo/pharm={cov['nl2_has_diff_or_algo']} ({cov['nl2_has_diff_or_algo']/nl2_n*100:.1f}%)")


if __name__ == "__main__":
    main()
