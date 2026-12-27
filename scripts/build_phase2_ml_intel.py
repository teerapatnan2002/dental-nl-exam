#!/usr/bin/env python3
"""
Phase 2 Offline ML Intelligence Builder.

Reads read-only from data/exam_bank.db and emits a compact, CDN-served lazy JSON bundle:
  frontend/public/data/exam_ml_intel.json  (0 bytes inside Vercel Python Lambda)

Contains:
  1. Cross-Year Repeat-Clone Cluster Detector (nl2_clinical, nl2_law, nl1)
  2. 2570 Overdue Topic Forecaster (nl2_clinical, nl1)
  3. Self-Auditing Verified Clinical Rules Engine (10 curated rules across 4,843 active Qs)
"""

import gzip
import json
import math
import re
import sqlite3
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import linear_kernel

REPO = Path("/tmp/dental-nl-exam-w3-push")
DB_PATH = REPO / "data" / "exam_bank.db"
OUT_PATH = REPO / "frontend" / "public" / "data" / "exam_ml_intel.json"

LAW_CAT = "กฎหมายและจรรยาบรรณ"
LABEL_MAP = {
    "ก": "1", "ข": "2", "ค": "3", "ง": "4", "จ": "5",
    "1": "1", "2": "2", "3": "3", "4": "4", "5": "5",
    "a": "1", "b": "2", "c": "3", "d": "4", "e": "5",
}


def norm_label(val) -> str:
    if val is None:
        return ""
    s = str(val).strip().lower().rstrip(".")
    return LABEL_MAP.get(s, s.upper())


def parse_be_year(source_exam: str) -> int:
    s = str(source_exam or "")
    for be, ce in (
        ("2569", "2026"), ("2568", "2025"), ("2567", "2024"),
        ("2566", "2023"), ("2565", "2022"), ("2564", "2021"),
        ("2563", "2020"), ("2562", "2019"), ("2561", "2018"),
    ):
        if be in s or ce in s:
            return int(be)
    return 0


def truncate(s: str, max_len: int = 86) -> str:
    t = re.sub(r"\s+", " ", str(s or "")).strip()
    return t if len(t) <= max_len else t[: max_len - 1].rstrip() + "…"


def norm_clone_text(prop: str, qtext: str, corr: str) -> str:
    t = f"{prop or qtext} {corr}"
    t = re.sub(r"อายุ\s*\d+\s*ปี", "อายุ N ปี", t)
    t = re.sub(r"เพศ(?:ชาย|หญิง)|ชาย|หญิง", "ผู้ป่วย", t)
    t = re.sub(r"ซี่\s*[1-8][1-8]", "ซี่ XX", t)
    t = re.sub(r"\b[1-4][1-8]\b", "XX", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def parse_expl_json(raw: str) -> dict:
    if not raw:
        return {}
    try:
        obj = json.loads(raw)
        return obj if isinstance(obj, dict) else {}
    except Exception:
        return {}


class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> None:
        ra, rb = self.find(a), self.find(b)
        if ra != rb:
            if ra < rb:
                self.parent[rb] = ra
            else:
                self.parent[ra] = rb


def detect_clones(sub: pd.DataFrame, threshold: float = 0.52, max_clusters: int = 30) -> dict:
    sub = sub.reset_index(drop=True)
    n = len(sub)
    if n < 2:
        return {"total_pairs": 0, "total_clusters": 0, "unique_cloned_qs": 0, "top_clusters": [], "drill_qids": []}

    texts = [norm_clone_text(r.proposition, r.question_text, r.corr_text) for r in sub.itertuples()]
    vec = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), min_df=2, max_features=20000, sublinear_tf=True)
    X = vec.fit_transform(texts)
    S = linear_kernel(X, X)
    np.fill_diagonal(S, 0.0)

    yrs = sub["year_be"].values
    stems = sub["stem"].fillna("").str.strip().values

    uf = UnionFind(n)
    pairs = []
    pair_sim = defaultdict(float)
    cloned_nodes = set()

    for i in range(n):
        if yrs[i] <= 0:
            continue
        row = S[i]
        cand = np.where(row >= threshold)[0]
        for j in cand:
            if j <= i or yrs[j] <= 0 or yrs[i] == yrs[j]:
                continue
            if stems[i] and stems[i] == stems[j]:
                continue
            sc = float(row[j])
            pairs.append((sc, i, j))
            uf.union(i, j)
            cloned_nodes.add(i)
            cloned_nodes.add(j)
            pair_sim[(i, j)] = sc

    # Group connected components
    comps = defaultdict(list)
    for idx in cloned_nodes:
        comps[uf.find(idx)].append(idx)

    # Track max similarity inside each component
    comp_max_sim = defaultdict(float)
    for sc, i, j in pairs:
        r = uf.find(i)
        if sc > comp_max_sim[r]:
            comp_max_sim[r] = sc

    clusters = []
    for root, idxs in comps.items():
        distinct_years = sorted({int(yrs[k]) for k in idxs if yrs[k] > 0})
        if len(distinct_years) < 2:
            continue
        # Sort members chronologically, then by id; prefer 1 per year when capping to 6
        idxs_sorted = sorted(idxs, key=lambda k: (int(yrs[k]), int(sub.loc[k, "id"])))
        picked = []
        seen_yr = set()
        for k in idxs_sorted:
            yk = int(yrs[k])
            if yk not in seen_yr:
                picked.append(k)
                seen_yr.add(yk)
            if len(picked) >= 6:
                break
        if len(picked) < 6:
            for k in idxs_sorted:
                if k not in picked:
                    picked.append(k)
                if len(picked) >= 6:
                    break
        picked.sort(key=lambda k: (int(yrs[k]), int(sub.loc[k, "id"])))

        cats = [str(sub.loc[k, "category"] or "") for k in idxs]
        topics = [str(sub.loc[k, "must_know_topic"] or "").strip() for k in idxs if str(sub.loc[k, "must_know_topic"] or "").strip()]
        main_cat = Counter(cats).most_common(1)[0][0]
        main_topic = Counter(topics).most_common(1)[0][0] if topics else ""
        items = []
        for k in picked:
            r = sub.loc[k]
            items.append({
                "id": int(r["id"]),
                "yr": int(r["year_be"]),
                "q": truncate(r["proposition"] or r["question_text"], 78),
                "ans": truncate(r["corr_text"], 44),
            })
        clusters.append({
            "category": main_cat,
            "topic": main_topic,
            "years": distinct_years,
            "max_sim_pct": int(round(comp_max_sim[root] * 100)),
            "items": items,
        })

    clusters.sort(key=lambda c: (-len(c["years"]), -c["max_sim_pct"], -max(c["years"])))
    top_clusters = []
    drill_qids = []
    seen_drill = set()
    for cid, cl in enumerate(clusters[:max_clusters], start=1):
        cl_out = {"cluster_id": cid, **cl}
        top_clusters.append(cl_out)
        # Put most recent item from each top cluster first into drill_qids
        for it in reversed(cl["items"]):
            if it["id"] not in seen_drill and len(drill_qids) < 25:
                seen_drill.add(it["id"])
                drill_qids.append(it["id"])
                break

    return {
        "total_pairs": len(pairs),
        "total_clusters": len(clusters),
        "unique_cloned_qs": len(cloned_nodes),
        "top_clusters": top_clusters,
        "drill_qids": drill_qids,
    }


def forecast_overdue_nl2(nl2_clin: pd.DataFrame) -> list:
    out = []
    valid = nl2_clin[nl2_clin["must_know_topic"].fillna("").str.strip().ne("")]
    for topic, g in valid.groupby("must_know_topic"):
        yrs = sorted({int(y) for y in g["year_be"].tolist() if y > 0})
        if not yrs:
            continue
        n_2569 = int((g["year_be"] == 2569).sum())
        if len(yrs) >= 3 and n_2569 == 0:
            last_yr = max(yrs)
            yrs_absent = max(1, 2569 - last_yr)
            total_qs = int(len(g))
            score = round(len(yrs) * yrs_absent * math.log(1 + total_qs), 2)
            cat = g["category"].mode().iloc[0]
            qids = [int(x) for x in g.sort_values("year_be", ascending=False)["id"].tolist()[:15]]
            out.append({
                "topic": str(topic),
                "category": str(cat),
                "signal_type": "absent_2569",
                "total_qs": total_qs,
                "years_appeared": len(yrs),
                "total_years": 7,
                "last_year": last_yr,
                "years_absent": yrs_absent,
                "overdue_score": score,
                "avg_per_yr": round(total_qs / 7.0, 1),
                "n_2569": 0,
                "question_ids": qids,
            })
    out.sort(key=lambda x: (-x["overdue_score"], -x["years_appeared"], -x["total_qs"]))
    return out[:20]


def forecast_overdue_nl1(nl1_df: pd.DataFrame) -> list:
    total_years = 9
    out = []
    # Check if must_know_topic has rich coverage first
    has_topic = nl1_df["must_know_topic"].fillna("").str.strip().ne("")
    if int(has_topic.sum()) >= 500:
        for topic, g in nl1_df[has_topic].groupby("must_know_topic"):
            yrs = sorted({int(y) for y in g["year_be"].tolist() if y > 0})
            n_2569 = int((g["year_be"] == 2569).sum())
            if len(yrs) >= 3 and n_2569 == 0:
                last_yr = max(yrs)
                yrs_absent = max(1, 2569 - last_yr)
                total_qs = int(len(g))
                score = round(len(yrs) * yrs_absent * math.log(1 + total_qs), 2)
                out.append({
                    "topic": str(topic),
                    "category": str(g["category"].mode().iloc[0]),
                    "signal_type": "absent_2569",
                    "total_qs": total_qs,
                    "years_appeared": len(yrs),
                    "total_years": total_years,
                    "last_year": last_yr,
                    "years_absent": yrs_absent,
                    "overdue_score": score,
                    "avg_per_yr": round(total_qs / total_years, 1),
                    "n_2569": 0,
                    "question_ids": [int(x) for x in g.sort_values("year_be", ascending=False)["id"].tolist()[:15]],
                })

    if len(out) < 8:
        # Group by (category, task) to catch under-represented or absent 2569 areas
        seen_keys = {(x["category"], x["topic"]) for x in out}
        for (cat, task), g in nl1_df.groupby(["category", "task"]):
            if not str(task or "").strip() or (str(cat), str(task)) in seen_keys:
                continue
            yrs = sorted({int(y) for y in g["year_be"].tolist() if y > 0})
            total_qs = int(len(g))
            if len(yrs) < 3 or total_qs < 6:
                continue
            avg_yr = total_qs / total_years
            n_2569 = int((g["year_be"] == 2569).sum())
            last_yr = max(yrs) if yrs else 0
            if n_2569 == 0:
                yrs_absent = max(1, 2569 - last_yr)
                score = round(len(yrs) * yrs_absent * math.log(1 + total_qs), 2)
                out.append({
                    "topic": f"{cat} · {task}",
                    "category": str(cat),
                    "signal_type": "absent_2569",
                    "total_qs": total_qs,
                    "years_appeared": len(yrs),
                    "total_years": total_years,
                    "last_year": last_yr,
                    "years_absent": yrs_absent,
                    "overdue_score": score,
                    "avg_per_yr": round(avg_yr, 1),
                    "n_2569": 0,
                    "question_ids": [int(x) for x in g.sort_values("year_be", ascending=False)["id"].tolist()[:15]],
                })
            elif avg_yr >= 1.5 and n_2569 <= max(1, math.floor(avg_yr * 0.45)):
                drop_ratio = (avg_yr - n_2569) / avg_yr
                score = round(drop_ratio * len(yrs) * math.log(1 + total_qs) * 0.55, 2)
                out.append({
                    "topic": f"{cat} · {task}",
                    "category": str(cat),
                    "signal_type": "under_represented_2569",
                    "total_qs": total_qs,
                    "years_appeared": len(yrs),
                    "total_years": total_years,
                    "last_year": last_yr,
                    "years_absent": 0,
                    "overdue_score": score,
                    "avg_per_yr": round(avg_yr, 1),
                    "n_2569": n_2569,
                    "question_ids": [int(x) for x in g.sort_values("year_be", ascending=False)["id"].tolist()[:15]],
                })

    out.sort(key=lambda x: (0 if x["signal_type"] == "absent_2569" else 1, -x["overdue_score"], -x["total_qs"]))
    return out[:20]


def run_self_audit(q_df: pd.DataFrame, choice_map: dict) -> list:
    records = []
    for r in q_df.itertuples():
        ej = parse_expl_json(r.explanation)
        records.append({
            "id": int(r.id),
            "yr": int(r.year_be),
            "lvl": str(r.exam_level),
            "cat": str(r.category or ""),
            "stem": str(r.stem or ""),
            "qtext": str(r.question_text or ""),
            "prop": str(r.proposition or ""),
            "corr_lbl": norm_label(r.correct_answer),
            "corr_raw": str(r.correct_answer or "").strip(),
            "corr_txt": str(r.corr_text or ""),
            "expl_raw": str(r.explanation or ""),
            "expl_json": ej,
            "takeaway": str(ej.get("key_takeaway") or ej.get("why_correct") or ""),
            "core": str(ej.get("core_principle") or ""),
            "pitfall": str(ej.get("common_pitfall") or ""),
            "choices": choice_map.get(int(r.id), {}),
        })

    def make_flag(rec, reason):
        return {
            "id": rec["id"],
            "yr": rec["yr"],
            "cat": rec["cat"],
            "reason": reason,
            "snippet": truncate(rec["prop"] or rec["qtext"] or rec["takeaway"], 84),
        }

    rules = []

    def add_rule(rid, title, specialty, verified_rule, match_fn, flag_fn):
        matched = 0
        flagged = []
        for rec in records:
            if not match_fn(rec):
                continue
            matched += 1
            reason = flag_fn(rec)
            if reason:
                flagged.append(make_flag(rec, reason))
        rules.append({
            "id": rid,
            "title": title,
            "specialty": specialty,
            "verified_rule": verified_rule,
            "matched_count": matched,
            "flagged_count": len(flagged),
            "status": "clean" if len(flagged) == 0 else "review",
            "flagged_items": flagged[:10],
        })

    # Rule 1: Danger zone MB root Distal surface
    add_rule(
        "danger_zone_mb_distal",
        "Danger Zone ราก Mesiobuccal ฟันกรามล่าง = ด้าน Distal",
        "วิทยาเอ็นโดดอนต์",
        "ผนังด้าน Distal ของราก MB ที่หันเข้าสู่ Furcation บางที่สุด (Danger zone เสี่ยง Strip perforation) ส่วน Mesial คือ Safety zone",
        lambda r: bool(re.search(r"danger\s*zone|strip\s*perforation", r["qtext"] + " " + r["corr_txt"] + " " + r["takeaway"], re.I)),
        lambda r: (
            "คำตอบ/Key Takeaway ระบุ Mesial เป็น Danger zone โดยไม่ปฏิเสธ"
            if re.search(r"mesial\s+(?:surface|wall|side|aspect|part)|ด้าน\s*mesial", r["corr_txt"], re.I)
            and not re.search(r"distal\s+(?:surface|wall|side|aspect|part)|ด้าน\s*distal", r["corr_txt"], re.I)
            and re.search(r"danger\s*zone", r["qtext"] + " " + r["takeaway"], re.I)
            and not re.search(r"safety\s*zone|ไม่ใช่\s*danger|ไม่ถูกต้อง", r["takeaway"], re.I)
            else None
        ),
    )

    # Rule 2: Kennedy & Applegate Rules
    add_rule(
        "kennedy_applegate",
        "Kennedy Classification ตามกฎ Applegate (หลังถอนฟัน)",
        "ทันตกรรมประดิษฐ์",
        "จำแนกหลังวางแผนถอนฟันแล้ว พื้นที่ไร้ฟันท้ายสุดกำหนด Class และไม่นับซี่ฟันคุดที่ไม่มีคู่สบ/ไม่ได้ใช้เป็นหลักยึด",
        lambda r: bool(re.search(r"kennedy|applegate", r["qtext"] + " " + r["corr_txt"] + " " + r["takeaway"], re.I)),
        lambda r: (
            "พบคำว่า Class III คู่กับปลายเปิด/free-end โดยไม่มีคำเตือน Applegate"
            if re.search(r"class\s*iii\b", r["corr_txt"], re.I)
            and re.search(r"distal\s*extension|free[- ]?end|ไม่มีฟันหลักยึดท้าย", r["takeaway"], re.I)
            and not re.search(r"ไม่ใช่|ไม่ถูกต้อง|ระวัง|หลุมพราง|แทนที่|ต้องตอบ", r["takeaway"], re.I)
            else None
        ),
    )

    # Rule 3: MRONJ AAOMS 2022
    add_rule(
        "mronj_aaoms_2022",
        "MRONJ เกณฑ์ AAOMS 2022 (> 8 สัปดาห์)",
        "ศัลยศาสตร์ช่องปาก",
        "วินิจฉัยเมื่อพบกระดูกโผล่หรือ probe ผ่าน fistula ได้นานเกิน 8 สัปดาห์ แยกความเสี่ยง oral vs IV/oncology และไม่สั่ง drug holiday เหมารวม",
        lambda r: bool(re.search(r"\bmronj\b|bisphosphonate|denosumab|zoledron", r["stem"] + " " + r["qtext"] + " " + r["takeaway"], re.I)),
        lambda r: (
            "อ้างเกณฑ์ระยะเวลากระดูกโผล่ 4 หรือ 6 สัปดาห์ (เก่ากว่า AAOMS 2022 ที่ใช้ > 8 สัปดาห์)"
            if re.search(r"(?:4|6)\s*(?:สัปดาห์|weeks?)", r["takeaway"] + " " + r["core"], re.I)
            and re.search(r"(?:exposed bone|กระดูกโผล่|mronj)", r["takeaway"] + " " + r["core"], re.I)
            and not re.search(r"8\s*(?:สัปดาห์|weeks?)", r["takeaway"] + " " + r["core"], re.I)
            else None
        ),
    )

    # Rule 4: AHA 2021 IE Prophylaxis (No Clindamycin)
    add_rule(
        "aha_2021_ie_prophylaxis",
        "AHA 2021 IE Prophylaxis — ยกเลิก Clindamycin",
        "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
        "ผู้ป่วยแพ้ Penicillin ใช้ Cephalexin/Azithromycin/Clarithromycin/Doxycycline แทน (AHA 2021 ถอด Clindamycin ออกแล้ว)",
        lambda r: bool(re.search(r"endocarditis|prophylaxis.*amoxicillin|clindamycin.*600|ie\s*prophylaxis", r["qtext"] + " " + r["corr_txt"] + " " + r["takeaway"], re.I)),
        lambda r: (
            "คำตอบ/Key Takeaway ยังแนะนำ Clindamycin 600 mg เป็น IE prophylaxis โดยไม่ระบุว่า AHA 2021 ยกเลิกแล้ว"
            if re.search(r"clindamycin", r["corr_txt"], re.I)
            and re.search(r"endocarditis|prophylaxis", r["qtext"] + " " + r["takeaway"], re.I)
            and not re.search(r"งดใช้|เลิกใช้|ยกเลิก|ถอด|ห้ามใช้|ไม่แนะนำ|aha\s*2021|azithromycin", r["takeaway"] + " " + r["core"], re.I)
            else None
        ),
    )

    # Rule 5: Warfarin / INR Extraction
    add_rule(
        "warfarin_inr_extraction",
        "ถอนฟันในผู้ป่วย Warfarin — ไม่หยุดยาเมื่อ INR ≤ 3.0–3.5",
        "ศัลยศาสตร์ช่องปาก",
        "INR ≤ 3.0–3.5 ถอนฟันได้โดยไม่หยุด Warfarin ร่วมกับ local hemostasis (Gelfoam + เย็บแผล + 5% Tranexamic acid)",
        lambda r: bool(re.search(r"warfarin|\binr\b", r["stem"] + " " + r["qtext"] + " " + r["takeaway"], re.I)),
        lambda r: (
            "คำตอบแนะนำให้หยุด Warfarin แม้บริบทกล่าวถึง INR ≤ 3.5"
            if re.search(r"(?:หยุด|งด)\s*(?:ยา\s*)?warfarin|stop\s*warfarin|discontinue\s*warfarin", r["corr_txt"], re.I)
            and re.search(r"inr\s*(?:≤|<=|<|=)\s*[123](?:\.[0-5])?", r["stem"] + " " + r["qtext"] + " " + r["takeaway"], re.I)
            and not re.search(r"ไม่หยุด|ไม่ต้องหยุด|ไม่ต้องงด|ห้ามหยุด|inr\s*(?:>|≥|>=)\s*3\.5|inr\s*=\s*[456789]", r["stem"] + " " + r["qtext"] + " " + r["takeaway"], re.I)
            else None
        ),
    )

    # Rule 6: PCOD vs Pulp Necrosis
    add_rule(
        "pcod_vital_tooth",
        "PCOD ต้องเป็นฟันมีชีวิต (Vital / EPT Positive)",
        "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
        "Periapical cemento-osseous dysplasia พบในฟันที่ยังมีชีวิต (EPT+) หาก EPT negative ร่วมกับเคาะเจ็บต้องนึกถึง Pulp necrosis",
        lambda r: bool(re.search(r"cemento[- ]?osseous|periapical.*dysplasia|\bpcod\b", r["corr_txt"] + " " + r["qtext"] + " " + r["takeaway"], re.I)),
        lambda r: (
            "เฉลย PCOD แต่ในโจทย์ระบุ EPT negative / non-vital"
            if re.search(r"cemento[- ]?osseous|\bpcod\b", r["corr_txt"], re.I)
            and re.search(r"ept\s*(?:negative|\(-?\)|ลบ)|non[- ]?vital", r["stem"] + " " + r["qtext"], re.I)
            and not re.search(r"เฉลยเดิม|แก้เฉลย|ควรเป็น|ขัดแย้ง|false\s*negative", r["takeaway"] + " " + r["core"], re.I)
            else None
        ),
    )

    # Rule 7: AAP/EFP 2017 & TAP 2025 Perio Classification
    add_rule(
        "tap_2025_perio_prognosis",
        "ปริทันต์เกณฑ์ AAP/EFP 2017 & TAP 2025",
        "ปริทันตวิทยา",
        "ใช้ Stage I–IV / Grade A–C และเกณฑ์พยากรณ์โรค TAP 2025 แทนคำเรียกเก่า Chronic/Aggressive Periodontitis",
        lambda r: bool(re.search(r"chronic\s*periodontitis|aggressive\s*periodontitis|tap\s*2025|aap/efp\s*2017|stage\s*(?:i|ii|iii|iv)\s*grade", r["corr_txt"] + " " + r["takeaway"], re.I)),
        lambda r: (
            "ใช้คำเรียกเดิม Chronic/Aggressive Periodontitis ในคำตอบโดยไม่อ้างอิงเกณฑ์ใหม่ 2017/Stage-Grade"
            if re.search(r"(?:chronic|aggressive)\s*periodontitis", r["corr_txt"], re.I)
            and not re.search(r"2017|2018|stage|grade|เดิม|เก่า|ชื่อเดิม|legacy|ปัจจุบันเรียก", r["takeaway"] + " " + r["core"], re.I)
            else None
        ),
    )

    # Rule 8: Thai Lidocaine 1.8 mL Cartridge
    add_rule(
        "thai_lidocaine_1_8ml",
        "มาตรฐานหลอดยาชาไทย = 1.8 mL (2% Lidocaine = 36 mg)",
        "ศัลยศาสตร์ช่องปาก",
        "ในประเทศไทยหลอดยาชา 1 หลอดมีปริมาตร 1.8 mL (2% Lidocaine = 36 mg/หลอด) ไม่ใช่ 2.0 mL (40 mg)",
        lambda r: bool(re.search(r"lidocaine.*(?:หลอด|cartridge|mg|mrd)|2%\s*lidocaine", r["stem"] + " " + r["qtext"] + " " + r["takeaway"] + " " + r["core"], re.I)),
        lambda r: (
            "คำนวณ 2% Lidocaine 1 หลอด = 40 mg / 2.0 mL โดยไม่ระบุมาตรฐานไทย 1.8 mL (36 mg)"
            if re.search(r"(?:1\s*หลอด|per\s*cartridge).{0,24}(?:40\s*mg|2\.0\s*ml)", r["takeaway"] + " " + r["core"], re.I)
            and not re.search(r"36\s*mg|1\.8\s*ml", r["takeaway"] + " " + r["core"], re.I)
            else None
        ),
    )

    # Rule 9: Thai Fluoride Toothpaste 1,000 ppm
    add_rule(
        "thai_fluoride_1000ppm",
        "TSPD / กรมอนามัย — ยาสีฟันฟลูออไรด์ 1,000 ppm",
        "ทันตกรรมสำหรับเด็ก",
        "ใช้ยาสีฟันฟลูออไรด์ 1,000 ppm ตั้งแต่ฟันซี่แรกขึ้น (แตะพอเปียก <3 ปี, เมล็ดถั่วเขียว 3–<6 ปี, เต็มแปรง ≥6 ปี)",
        lambda r: bool(re.search(r"ยาสีฟัน.{0,20}(?:ppm|ฟลูออไรด์)|fluoride\s*toothpaste", r["qtext"] + " " + r["corr_txt"] + " " + r["takeaway"], re.I)),
        lambda r: (
            "คำตอบแนะนำยาสีฟัน 500 ppm โดยไม่ระบุว่าแนวทางปัจจุบันปรับเป็น 1,000 ppm"
            if re.search(r"(?<![0-9,])500\s*ppm\b", r["corr_txt"], re.I)
            and not re.search(r"1,?000\s*ppm|1,?500\s*ppm|เก่า|เดิม|ปรับเป็น|ปัจจุบัน", r["takeaway"] + " " + r["core"], re.I)
            else None
        ),
    )

    # Rule 10: Answer <-> Explanation JSON Consistency
    add_rule(
        "answer_explanation_consistency",
        "ความตรงกันของเฉลย DB ↔ JSON Explanation ↔ ตัวเลือก",
        "คุณภาพคลังข้อสอบ",
        "ทุกข้อสอบใช้งานจริงต้องมีเฉลยตรงกับ choices ที่มีอยู่ และค่า parsed.correct_answer ใน JSON ต้องตรงกับ questions.correct_answer",
        lambda r: True,
        lambda r: (
            "correct_answer ไม่อยู่ในตัวเลือกของข้อสอบ"
            if r["corr_lbl"] and r["choices"] and r["corr_lbl"] not in r["choices"]
            else (
                f"เฉลย DB ({r['corr_lbl']}) ไม่ตรงกับ JSON explanation ({norm_label(r['expl_json'].get('correct_answer'))})"
                if r["expl_json"].get("correct_answer")
                and r["corr_lbl"]
                and norm_label(r["expl_json"].get("correct_answer")) != r["corr_lbl"]
                else None
            )
        ),
    )

    return rules


def main():
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    q_df = pd.read_sql_query(
        """
        SELECT id, exam_level, exam_origin, source_exam, category, task,
               stem, proposition, question_text, must_know_topic,
               cognitive_level, correct_answer, explanation
        FROM questions
        WHERE (exam_origin = 'real_exam')
           OR (exam_level = 'nl2' AND category = ? AND exam_origin IN ('dsat_mock', 'ai_mock'))
        ORDER BY id
        """,
        conn,
        params=(LAW_CAT,),
    )
    active_ids = q_df["id"].tolist()
    c_df = pd.read_sql_query(
        f"SELECT question_id, label, text FROM choices WHERE question_id IN ({','.join(map(str, active_ids))})",
        conn,
    )
    conn.close()

    choice_map = defaultdict(dict)
    for r in c_df.itertuples():
        nl = norm_label(r.label)
        if nl:
            choice_map[int(r.question_id)][nl] = str(r.text or "").strip()

    q_df["year_be"] = q_df["source_exam"].map(parse_be_year)
    q_df["corr_text"] = [
        choice_map.get(int(qid), {}).get(norm_label(ans), "")
        for qid, ans in zip(q_df["id"], q_df["correct_answer"])
    ]

    nl2_clin = q_df[(q_df["exam_level"] == "nl2") & (q_df["exam_origin"] == "real_exam") & (q_df["category"] != LAW_CAT)]
    nl2_law = q_df[(q_df["exam_level"] == "nl2") & (q_df["exam_origin"] == "real_exam") & (q_df["category"] == LAW_CAT)]
    nl1_real = q_df[(q_df["exam_level"] == "nl1") & (q_df["exam_origin"] == "real_exam")]

    clones = {
        "nl2_clinical": detect_clones(nl2_clin, threshold=0.52, max_clusters=24),
        "nl2_law": detect_clones(nl2_law, threshold=0.52, max_clusters=15),
        "nl1": detect_clones(nl1_real, threshold=0.52, max_clusters=24),
    }
    overdue = {
        "nl2_clinical": forecast_overdue_nl2(nl2_clin),
        "nl1": forecast_overdue_nl1(nl1_real),
    }
    audit_rules = run_self_audit(q_df, choice_map)

    payload = {
        "meta": {
            "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "total_active_qs": int(len(q_df)),
            "nl1_count": int((q_df["exam_level"] == "nl1").sum()),
            "nl2_count": int((q_df["exam_level"] == "nl2").sum()),
            "nl2_clinical_count": int(len(nl2_clin)),
            "nl2_law_real_count": int(len(nl2_law)),
            "rules_count": len(audit_rules),
            "rules_clean": sum(1 for r in audit_rules if r["status"] == "clean"),
            "rules_review": sum(1 for r in audit_rules if r["status"] == "review"),
            "total_flagged": sum(r["flagged_count"] for r in audit_rules),
        },
        "clones": clones,
        "overdue_topics": overdue,
        "self_audit": audit_rules,
    }

    raw_bytes = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    OUT_PATH.write_bytes(raw_bytes)
    gz_kb = len(gzip.compress(raw_bytes)) / 1024
    print(f"WRITTEN: {OUT_PATH} raw={len(raw_bytes)/1024:.1f} KB, gzip={gz_kb:.1f} KB")
    print(f"CLONES: nl2_clin={clones['nl2_clinical']['total_clusters']} clusters ({clones['nl2_clinical']['total_pairs']} pairs), nl2_law={clones['nl2_law']['total_clusters']} clusters, nl1={clones['nl1']['total_clusters']} clusters ({clones['nl1']['total_pairs']} pairs)")
    print(f"OVERDUE: nl2_clin={len(overdue['nl2_clinical'])}, nl1={len(overdue['nl1'])}")
    print(f"SELF-AUDIT ({len(audit_rules)} rules): clean={payload['meta']['rules_clean']}, review={payload['meta']['rules_review']}, total_flagged={payload['meta']['total_flagged']}")
    for r in audit_rules:
        print(f"  [{r['status'].upper():6}] {r['id']}: matched={r['matched_count']}, flagged={r['flagged_count']}")
        for fi in r["flagged_items"][:3]:
            print(f"     -> Q#{fi['id']} ({fi['yr']}): {fi['reason']}")


if __name__ == "__main__":
    main()
