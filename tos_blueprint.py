"""
Shared Thai Dental Licensing Exam (ศ.ป.ท.) Table of Specifications (TOS) Blueprints.
Supports Dual-Track NL2 (Clinical + Thai Dental Law) and NL1 (Basic Medical & Dental Sciences).
Single source of truth used by both exam-bank analytics (/api/analytics/tos)
and personal readiness diagnostics (/api/analytics/my-readiness, /api/tracking/daily-plan).
"""

from datetime import datetime, timezone, timedelta
from typing import Optional

TZ_BKK = timezone(timedelta(hours=7))
MOCK_70_OPEN_TIME = datetime(2026, 9, 26, 13, 0, 0, tzinfo=TZ_BKK)

VALID_EXAM_LEVELS = {"nl1", "nl2"}


def normalize_exam_level(exam_level: Optional[str]) -> str:
    if exam_level is None:
        return "nl2"
    val = str(exam_level).strip().lower()
    if not val:
        return "nl2"
    if val not in VALID_EXAM_LEVELS:
        raise ValueError(f"Invalid exam_level '{exam_level}'. Expected 'nl1' or 'nl2'.")
    return val


def is_mock_70_locked() -> bool:
    return datetime.now(TZ_BKK) < MOCK_70_OPEN_TIME


# ── NL2 (Clinical + Law) Blueprint ──
TOS_CATEGORIES = [
    {"category": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก", "target_count": 35, "target_pct": 11.67},
    {"category": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า", "target_count": 15, "target_pct": 5.00},
    {"category": "ศัลยศาสตร์ช่องปาก", "target_count": 42, "target_pct": 14.00},
    {"category": "ปริทันตวิทยา", "target_count": 35, "target_pct": 11.67},
    {"category": "ทันตกรรมบูรณะ/หัตถการ", "target_count": 35, "target_pct": 11.67},
    {"category": "วิทยาเอ็นโดดอนต์", "target_count": 23, "target_pct": 7.67},
    {"category": "ทันตกรรมประดิษฐ์", "target_count": 38, "target_pct": 12.67},
    {"category": "ทันตกรรมจัดฟัน", "target_count": 17, "target_pct": 5.67},
    {"category": "ทันตกรรมสำหรับเด็ก", "target_count": 35, "target_pct": 11.67},
    {"category": "ทันตกรรมชุมชน", "target_count": 25, "target_pct": 8.33},
    {"category": "กฎหมายและจรรยาบรรณ", "target_count": 30, "target_pct": 9.09},
]

TOS_TASKS = [
    {"task": "การสร้างเสริมสุขภาพและการป้องกัน", "target_count": 30, "target_pct": 10.00},
    {"task": "การเกิดและการดำเนินโรค", "target_count": 50, "target_pct": 16.67},
    {"task": "การวินิจฉัยโรค", "target_count": 88, "target_pct": 29.33},
    {"task": "การจัดการและการรักษาผู้ป่วย", "target_count": 92, "target_pct": 30.67},
    {"task": "ขั้นตอนและวิธีการรักษา", "target_count": 40, "target_pct": 13.33},
]

TOS_COGNITIVE = [
    {"level": "R", "name": "ความจำและความเข้าใจ (Recall)", "target_count": 52, "target_pct": 17.33},
    {"level": "A", "name": "การประยุกต์ใช้ (Application)", "target_count": 89, "target_pct": 29.67},
    {"level": "P", "name": "การวิเคราะห์และแก้ปัญหา (Problem Solving)", "target_count": 159, "target_pct": 53.00},
]

TOS_WEIGHT_MAP = {item["category"]: item["target_pct"] for item in TOS_CATEGORIES}


# ── NL1 (Basic Medical & Dental Sciences) Blueprint ──
NL1_TOS_CATEGORIES = [
    {"category": "กายวิภาคศาสตร์และศีรษะ-ลำคอ", "target_count": 42, "target_pct": 14.00},
    {"category": "จุลกายวิภาคศาสตร์และชีววิทยาช่องปาก", "target_count": 36, "target_pct": 12.00},
    {"category": "สรีรวิทยา", "target_count": 33, "target_pct": 11.00},
    {"category": "ชีวเคมีและอณูชีววิทยา", "target_count": 24, "target_pct": 8.00},
    {"category": "จุลชีววิทยาและวิทยาภูมิคุ้มกัน", "target_count": 33, "target_pct": 11.00},
    {"category": "พยาธิวิทยาทั่วไปและพยาธิวิทยาช่องปาก", "target_count": 42, "target_pct": 14.00},
    {"category": "เภสัชวิทยา", "target_count": 30, "target_pct": 10.00},
    {"category": "ทันตกายวิภาคศาสตร์และการสบฟัน", "target_count": 27, "target_pct": 9.00},
    {"category": "ทันตวัสดุศาสตร์", "target_count": 21, "target_pct": 7.00},
    {"category": "พฤติกรรมศาสตร์ ระบาดวิทยา และวิจัย", "target_count": 12, "target_pct": 4.00},
]

NL1_TOS_TASKS = [
    {"task": "Section I: อวัยวะ โครงสร้าง และหน้าที่ (Development, Structure & Function)", "target_count": 90, "target_pct": 30.00},
    {"task": "Section II: วิทยาศาสตร์ชีวการแพทย์ที่เกี่ยวข้องกับทันตกรรม (Biomedical Sciences)", "target_count": 84, "target_pct": 28.00},
    {"task": "Section III: พยาธิสภาพและกลไกการเกิดโรคในช่องปาก (Homeostasis & Pathology)", "target_count": 81, "target_pct": 27.00},
    {"task": "Section IV: วิทยาการระบบบดเคี้ยวและทันตวัสดุ (Masticatory & Material Sciences)", "target_count": 45, "target_pct": 15.00},
]

NL1_TOS_COGNITIVE = [
    {"level": "R", "name": "ความจำและความเข้าใจ (Recall)", "target_count": 90, "target_pct": 30.00},
    {"level": "A", "name": "การประยุกต์ใช้ (Application)", "target_count": 120, "target_pct": 40.00},
    {"level": "P", "name": "การวิเคราะห์และแก้ปัญหา (Problem Solving)", "target_count": 90, "target_pct": 30.00},
]

NL1_TOS_WEIGHT_MAP = {item["category"]: item["target_pct"] for item in NL1_TOS_CATEGORIES}


def get_tos_blueprint(exam_level: str = "nl2") -> dict:
    level = normalize_exam_level(exam_level)
    if level == "nl1":
        return {
            "exam_level": "nl1",
            "categories": NL1_TOS_CATEGORIES,
            "tasks": NL1_TOS_TASKS,
            "cognitive": NL1_TOS_COGNITIVE,
            "weight_map": NL1_TOS_WEIGHT_MAP,
            "has_law": False,
        }
    return {
        "exam_level": "nl2",
        "categories": TOS_CATEGORIES,
        "tasks": TOS_TASKS,
        "cognitive": TOS_COGNITIVE,
        "weight_map": TOS_WEIGHT_MAP,
        "has_law": True,
    }
