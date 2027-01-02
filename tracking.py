import math
import re
import time
from collections import Counter, defaultdict
from datetime import datetime
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session, selectinload, defer

import models
import schema
from auth import get_current_user
from database import get_db
from learning import TOPIC_METADATA
from tos_blueprint import (
    TOS_CATEGORIES,
    TOS_COGNITIVE,
    TOS_TASKS,
    TOS_WEIGHT_MAP,
    TZ_BKK,
    get_tos_blueprint,
    is_mock_70_locked,
    normalize_exam_level,
)

router = APIRouter(prefix="/api/tracking", tags=["tracking"])

_VALID_CONFIDENCE = {"confident", "unsure", "hard"}
_RATING_TO_SM2 = {
    1: (1, "review"),
    2: (3, "review"),
    3: (4, "mastered"),
    4: (5, "mastered"),
}
_STATUS_TO_SM2 = {
    "red": (1, "red"),
    "yellow": (3, "yellow"),
    "green": (5, "green"),
    "review": (2, "review"),
    "mastered": (4, "mastered"),
}


def _apply_sm2(stat, q_score: int, now_ts: int) -> None:
    """Apply SuperMemo-2 update in-place to a UserQuestionStat or UserCardReview."""
    if q_score >= 3:
        if stat.repetitions == 0:
            stat.interval = 1
        elif stat.repetitions == 1:
            stat.interval = 6
        else:
            stat.interval = max(1, round(stat.interval * (stat.ease_factor / 100)))
        stat.repetitions += 1
    else:
        stat.repetitions = 0
        stat.interval = 1
        stat.lapse_count = (stat.lapse_count or 0) + 1

    ef_delta = round((0.1 - (5 - q_score) * (0.08 + (5 - q_score) * 0.02)) * 100)
    stat.ease_factor = max(130, (stat.ease_factor or 250) + ef_delta)
    stat.last_quality = q_score
    stat.next_review_date = now_ts + (stat.interval * 86400)


def _question_sm2_quality(
    is_correct: bool,
    confidence: Optional[str],
    time_spent_seconds: Optional[int],
) -> int:
    conf = confidence if confidence in _VALID_CONFIDENCE else None
    if not is_correct:
        return 1
    if conf in ("unsure", "hard"):
        return 3
    if time_spent_seconds is not None and time_spent_seconds <= 45:
        return 5
    return 4


def _serialize_card_review(card: models.UserCardReview, now_ts: int) -> dict:
    days_until_due = (
        max(0, math.ceil((card.next_review_date - now_ts) / 86400))
        if card.next_review_date > now_ts
        else 0
    )
    return {
        "card_key": card.card_key,
        "card_type": card.card_type,
        "repetitions": card.repetitions,
        "interval": card.interval,
        "ease_factor": card.ease_factor,
        "last_quality": card.last_quality,
        "lapse_count": card.lapse_count or 0,
        "mastery_status": card.mastery_status,
        "next_review_date": card.next_review_date,
        "updated_at": card.updated_at,
        "days_until_due": days_until_due,
        "is_due": card.next_review_date <= now_ts,
    }


def _classify_readiness(accuracy: Optional[float], attempts: int) -> str:
    if attempts == 0 or accuracy is None:
        return "unpracticed"
    if accuracy < 60.0:
        return "critical"
    if accuracy < 75.0:
        return "borderline"
    return "ready"


def _resolve_tracking_level(exam_level: Optional[str]) -> str:
    try:
        return normalize_exam_level(exam_level)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


def compute_user_readiness(current_user: models.User, db: Session, exam_level: str = "nl2") -> dict:
    """Overlay personal user performance onto the Thai Dental Council TOS blueprint (NL1 or NL2)."""
    level = _resolve_tracking_level(exam_level)
    bp = get_tos_blueprint(level)
    bp_categories = bp["categories"]
    bp_tasks = bp["tasks"]
    bp_cognitive = bp["cognitive"]
    has_law = bp["has_law"]
    locked = (level == "nl2") and is_mock_70_locked()

    q_rows = (
        db.query(
            models.Question.id,
            models.Question.category,
            models.Question.task,
            models.Question.cognitive_level,
            models.Question.must_know_topic,
            models.Question.source_exam,
        )
        .filter(
            models.Question.exam_origin == "real_exam",
            models.Question.exam_level == level,
        )
        .all()
    )

    q_by_id: Dict[int, dict] = {}
    for qid, cat, task, cog, topic, src in q_rows:
        if locked and src and "2570" in src:
            continue
        q_by_id[qid] = {
            "id": qid,
            "category": cat or "Unknown",
            "task": task or "Unknown",
            "cognitive_level": cog or "A",
            "must_know_topic": topic or "",
        }

    # Fetch user's answer history chronologically so latest_by_qid reflects current mastery
    ans_rows = (
        db.query(
            models.UserAnswer.question_id,
            models.UserAnswer.is_correct,
            models.UserAnswer.confidence,
            models.ExamSession.start_time,
        )
        .join(models.ExamSession, models.ExamSession.id == models.UserAnswer.session_id)
        .filter(models.ExamSession.user_id == current_user.id)
        .order_by(models.ExamSession.start_time.asc(), models.UserAnswer.id.asc())
        .all()
    )

    total_attempts = 0
    latest_by_qid: Dict[int, dict] = {}
    wrong_counts: Dict[int, int] = {}
    for qid, is_corr, conf, _ts in ans_rows:
        if qid not in q_by_id:
            continue
        total_attempts += 1
        correct_bool = bool(is_corr)
        if not correct_bool:
            wrong_counts[qid] = wrong_counts.get(qid, 0) + 1
        latest_by_qid[qid] = {
            "is_correct": correct_bool,
            "confidence": conf,
        }

    # Aggregate bank counts and user unique mastery across Category / Task / Cognitive / Topic
    cat_bank: Dict[str, int] = {}
    cat_ans: Dict[str, int] = {}
    cat_corr: Dict[str, int] = {}
    cat_topics: Dict[str, Dict[str, int]] = {}

    task_bank: Dict[str, int] = {}
    task_ans: Dict[str, int] = {}
    task_corr: Dict[str, int] = {}

    cog_bank: Dict[str, int] = {}
    cog_ans: Dict[str, int] = {}
    cog_corr: Dict[str, int] = {}

    topic_qids: Dict[str, List[int]] = {}
    topic_ans_qids: Dict[str, List[int]] = {}
    topic_wrong_qids: Dict[str, List[int]] = {}
    topic_corr: Dict[str, int] = {}
    topic_cat: Dict[str, str] = {}

    for qid, q in q_by_id.items():
        cat = q["category"]
        task = q["task"]
        cog = q["cognitive_level"]
        topic = q["must_know_topic"]

        cat_bank[cat] = cat_bank.get(cat, 0) + 1
        if (not has_law) or cat != "กฎหมายและจรรยาบรรณ":
            task_bank[task] = task_bank.get(task, 0) + 1
        cog_bank[cog] = cog_bank.get(cog, 0) + 1

        if topic:
            topic_cat.setdefault(topic, cat)
            topic_qids.setdefault(topic, []).append(qid)
            cat_topics.setdefault(cat, {})
            cat_topics[cat][topic] = cat_topics[cat].get(topic, 0) + 1

        res = latest_by_qid.get(qid)
        if res is not None:
            is_c = res["is_correct"]
            cat_ans[cat] = cat_ans.get(cat, 0) + 1
            if is_c:
                cat_corr[cat] = cat_corr.get(cat, 0) + 1

            if (not has_law) or cat != "กฎหมายและจรรยาบรรณ":
                task_ans[task] = task_ans.get(task, 0) + 1
                if is_c:
                    task_corr[task] = task_corr.get(task, 0) + 1

            cog_ans[cog] = cog_ans.get(cog, 0) + 1
            if is_c:
                cog_corr[cog] = cog_corr.get(cog, 0) + 1

            if topic:
                topic_ans_qids.setdefault(topic, []).append(qid)
                if is_c:
                    topic_corr[topic] = topic_corr.get(topic, 0) + 1
                else:
                    topic_wrong_qids.setdefault(topic, []).append(qid)

    # Category readiness & ROI calculation
    category_readiness = []
    practiced_weight_sum = 0.0
    practiced_weighted_correct = 0.0
    total_weight_sum = 0.0
    projected_weighted_sum = 0.0

    for tc in bp_categories:
        cat = tc["category"]
        weight = tc["target_pct"]
        in_bank = cat_bank.get(cat, 0)
        u_ans = cat_ans.get(cat, 0)
        u_corr = cat_corr.get(cat, 0)
        acc = round((u_corr / u_ans) * 100, 1) if u_ans > 0 else None
        cov = round((u_ans / in_bank) * 100, 1) if in_bank > 0 else 0.0
        status = _classify_readiness(acc, u_ans)

        total_weight_sum += weight
        if acc is not None:
            practiced_weight_sum += weight
            practiced_weighted_correct += weight * acc
            # Readiness blend: accuracy with coverage confidence ramp (reaches full weight by 15 Qs)
            conf_factor = min(1.0, u_ans / 15.0)
            projected_weighted_sum += weight * (acc * conf_factor)

        weakness = (100.0 - acc) if acc is not None else 55.0
        roi_score = round((weight / 10.0) * weakness, 1)

        top_cat_topics = sorted(
            cat_topics.get(cat, {}).items(), key=lambda item: item[1], reverse=True
        )[:3]

        category_readiness.append(
            {
                "category": cat,
                "target_pct": weight,
                "total_in_bank": in_bank,
                "unique_answered": u_ans,
                "coverage_pct": cov,
                "correct": u_corr,
                "accuracy": acc,
                "status": status,
                "roi_score": roi_score,
                "recommended_topic_ids": [t_id for t_id, _cnt in top_cat_topics],
            }
        )

    # Task readiness
    task_readiness = []
    for tt in bp_tasks:
        t_name = tt["task"]
        in_bank = task_bank.get(t_name, 0)
        u_ans = task_ans.get(t_name, 0)
        u_corr = task_corr.get(t_name, 0)
        acc = round((u_corr / u_ans) * 100, 1) if u_ans > 0 else None
        task_readiness.append(
            {
                "task": t_name,
                "target_pct": tt["target_pct"],
                "total_in_bank": in_bank,
                "unique_answered": u_ans,
                "correct": u_corr,
                "accuracy": acc,
                "status": _classify_readiness(acc, u_ans),
            }
        )

    # Cognitive readiness (R / A / P)
    cognitive_readiness = []
    for tcog in bp_cognitive:
        lvl = tcog["level"]
        in_bank = cog_bank.get(lvl, 0)
        u_ans = cog_ans.get(lvl, 0)
        u_corr = cog_corr.get(lvl, 0)
        acc = round((u_corr / u_ans) * 100, 1) if u_ans > 0 else None
        cognitive_readiness.append(
            {
                "level": lvl,
                "name": tcog["name"],
                "target_pct": tcog["target_pct"],
                "total_in_bank": in_bank,
                "unique_answered": u_ans,
                "correct": u_corr,
                "accuracy": acc,
                "status": _classify_readiness(acc, u_ans),
            }
        )

    # Top High-ROI Weak Topics (combining wrong answers + unpracticed high-yield topics)
    weak_topic_candidates = []
    for topic_id, qids in topic_qids.items():
        total_in_topic = len(qids)
        ans_ids = topic_ans_qids.get(topic_id, [])
        u_ans = len(ans_ids)
        u_corr = topic_corr.get(topic_id, 0)
        wrong_ids = topic_wrong_qids.get(topic_id, [])
        acc = round((u_corr / u_ans) * 100, 1) if u_ans > 0 else None

        cat = topic_cat.get(topic_id, "")
        cat_weight = TOS_WEIGHT_MAP.get(cat, 8.0)

        # Skip topics where user is already strong (>= 85% with >= 5 answered)
        if acc is not None and acc >= 85.0 and u_ans >= 5:
            continue

        if acc is not None:
            weakness_factor = (100.0 - acc) + (20.0 if len(wrong_ids) >= 2 else 0.0)
            reason_th = f"ทำแล้ว {u_ans}/{total_in_topic} ข้อ • ความแม่นยำ {acc}% (น้ำหนัก TOS {cat_weight}%)"
        else:
            weakness_factor = 48.0
            reason_th = f"ยังไม่เคยฝึก ({total_in_topic} ข้อในคลัง • น้ำหนัก TOS {cat_weight}%)"

        freq_multiplier = min(2.0, math.log2(total_in_topic + 2) / 3.0)
        roi_score = round((cat_weight / 10.0) * weakness_factor * freq_multiplier, 1)

        # Prioritize wrong questions -> unsure answered -> unpracticed questions (max 20)
        ans_set = set(ans_ids)
        wrong_set = set(wrong_ids)
        unsure_ids = [
            qid
            for qid in ans_ids
            if qid not in wrong_set and latest_by_qid.get(qid, {}).get("confidence") in ("unsure", "hard")
        ]
        unseen_ids = [qid for qid in qids if qid not in ans_set]
        target_qids = (wrong_ids + unsure_ids + unseen_ids)[:20]
        if not target_qids:
            target_qids = qids[:20]

        meta = TOPIC_METADATA.get(topic_id, {})
        weak_topic_candidates.append(
            {
                "topic_id": topic_id,
                "title_th": meta.get("title_th") or topic_id,
                "category": cat,
                "total_in_bank": total_in_topic,
                "unique_answered": u_ans,
                "wrong_count": len(wrong_ids),
                "accuracy": acc,
                "roi_score": roi_score,
                "reason_th": reason_th,
                "question_ids": target_qids,
            }
        )

    weak_topic_candidates.sort(key=lambda x: (-x["roi_score"], -x["total_in_bank"]))
    top_weak_topics = weak_topic_candidates[:8]

    total_in_bank = len(q_by_id)
    unique_answered = len(latest_by_qid)
    unique_correct = sum(1 for v in latest_by_qid.values() if v["is_correct"])
    overall_accuracy = round((unique_correct / unique_answered) * 100, 1) if unique_answered > 0 else 0.0
    coverage_pct = round((unique_answered / total_in_bank) * 100, 1) if total_in_bank > 0 else 0.0

    weighted_accuracy_pct = (
        round(practiced_weighted_correct / practiced_weight_sum, 1)
        if practiced_weight_sum > 0
        else 0.0
    )
    projected_nl_score = (
        round(projected_weighted_sum / total_weight_sum, 1) if total_weight_sum > 0 else 0.0
    )

    critical_count = sum(1 for c in category_readiness if c["status"] == "critical")
    unpracticed_count = sum(1 for c in category_readiness if c["status"] == "unpracticed")

    return {
        "summary": {
            "total_in_bank": total_in_bank,
            "unique_answered": unique_answered,
            "unique_correct": unique_correct,
            "total_attempts": total_attempts,
            "coverage_pct": coverage_pct,
            "overall_accuracy": overall_accuracy,
            "weighted_accuracy_pct": weighted_accuracy_pct,
            "projected_nl_score": projected_nl_score,
            "passing_threshold": 60.0,
            "critical_categories_count": critical_count,
            "unpracticed_categories_count": unpracticed_count,
            "practiced_categories_count": len(category_readiness) - unpracticed_count,
        },
        "category_readiness": category_readiness,
        "task_readiness": task_readiness,
        "cognitive_readiness": cognitive_readiness,
        "top_weak_topics": top_weak_topics,
    }


@router.post("/session", response_model=schema.ExamSessionResponse)
def submit_exam_session(
    session: schema.ExamSessionCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Deduplicate answers by question_id (max 500 per session) and verify correctness server-side
    dedup_answers = []
    seen_qids = set()
    for ans in (session.answers or [])[:500]:
        if ans.question_id not in seen_qids:
            seen_qids.add(ans.question_id)
            dedup_answers.append(ans)

    qids = [ans.question_id for ans in dedup_answers]
    db_questions = (
        db.query(models.Question.id, models.Question.correct_answer, models.Question.exam_level)
        .filter(models.Question.id.in_(qids))
        .all()
        if qids
        else []
    )
    correct_by_qid = {qid: corr for qid, corr, _lvl in db_questions}
    inferred_level = db_questions[0][2] if db_questions and db_questions[0][2] else None
    resolved_exam_level = _resolve_tracking_level(session.exam_level or inferred_level or "nl2")

    verified_records = []
    verified_correct_count = 0
    for ans in dedup_answers:
        if ans.question_id not in correct_by_qid:
            continue
        db_corr = correct_by_qid[ans.question_id]
        if db_corr is not None and str(db_corr).strip() != "":
            is_corr_bool = bool(
                ans.selected_choice is not None
                and str(ans.selected_choice).strip() == str(db_corr).strip()
            )
        else:
            # Never trust client-supplied is_correct when DB has no verified answer
            is_corr_bool = False
        if is_corr_bool:
            verified_correct_count += 1
        verified_records.append((ans, is_corr_bool))

    resolved_exam_type = session.exam_type
    if verified_records:
        verified_total = len(verified_records)
        verified_score = verified_correct_count
    else:
        # Only transient non-admin AI mock questions use negative IDs (max 10);
        # never allow unverified submissions onto the official "mock" leaderboard.
        transient_ai_answers = [ans for ans in dedup_answers if ans.question_id < 0][:10]
        if transient_ai_answers and len(transient_ai_answers) == len(dedup_answers):
            verified_total = len(transient_ai_answers)
            verified_score = min(
                sum(1 for ans in transient_ai_answers if bool(ans.is_correct)),
                verified_total,
            )
            if resolved_exam_type == "mock":
                resolved_exam_type = "ai_mock"
        else:
            verified_total = 0
            verified_score = 0

    db_session = models.ExamSession(
        user_id=current_user.id,
        start_time=session.start_time,
        end_time=session.end_time,
        exam_type=resolved_exam_type,
        exam_level=resolved_exam_level,
        score=verified_score,
        total_questions=verified_total,
        time_limit_seconds=session.time_limit_seconds,
        time_spent_seconds=session.time_spent_seconds,
    )
    db.add(db_session)
    db.flush()

    now_ts = int(time.time())

    # Batch-load existing SM-2 stats for questions in this submission to avoid N+1 queries
    valid_qids = [ans.question_id for ans, _ in verified_records]
    existing_stats = (
        db.query(models.UserQuestionStat)
        .filter(
            models.UserQuestionStat.user_id == current_user.id,
            models.UserQuestionStat.question_id.in_(valid_qids),
        )
        .all()
        if valid_qids
        else []
    )
    stat_by_qid = {s.question_id: s for s in existing_stats}

    new_answers = []
    new_stats = []
    for ans, is_corr_bool in verified_records:
        conf = ans.confidence if ans.confidence in _VALID_CONFIDENCE else None
        new_answers.append(
            models.UserAnswer(
                session_id=db_session.id,
                question_id=ans.question_id,
                selected_choice=ans.selected_choice,
                is_correct=1 if is_corr_bool else 0,
                time_spent_seconds=ans.time_spent_seconds,
                confidence=conf,
            )
        )

        stat = stat_by_qid.get(ans.question_id)
        if not stat:
            stat = models.UserQuestionStat(
                user_id=current_user.id,
                question_id=ans.question_id,
                repetitions=0,
                interval=0,
                ease_factor=250,
                lapse_count=0,
                next_review_date=now_ts,
            )
            new_stats.append(stat)
            stat_by_qid[ans.question_id] = stat

        q_score = _question_sm2_quality(is_corr_bool, conf, ans.time_spent_seconds)
        stat.last_confidence = conf
        stat.last_reviewed_at = now_ts
        _apply_sm2(stat, q_score, now_ts)

    if new_answers:
        db.add_all(new_answers)
    if new_stats:
        db.add_all(new_stats)

    response_payload = {
        "id": db_session.id,
        "start_time": db_session.start_time,
        "end_time": db_session.end_time,
        "exam_type": db_session.exam_type,
        "exam_level": db_session.exam_level,
        "score": db_session.score,
        "total_questions": db_session.total_questions,
        "time_limit_seconds": db_session.time_limit_seconds,
        "time_spent_seconds": db_session.time_spent_seconds,
    }
    db.commit()
    return response_payload


@router.get("/history", response_model=List[schema.ExamSessionResponse])
def get_user_history(
    exam_level: Optional[str] = Query(None),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = db.query(models.ExamSession).filter(models.ExamSession.user_id == current_user.id)
    if exam_level:
        q = q.filter(models.ExamSession.exam_level == _resolve_tracking_level(exam_level))
    return q.order_by(models.ExamSession.start_time.desc()).all()


@router.get("/stats")
def get_user_stats(
    exam_level: str = Query("nl2"),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    level = _resolve_tracking_level(exam_level)
    total_sessions = (
        db.query(models.ExamSession)
        .filter(
            models.ExamSession.user_id == current_user.id,
            models.ExamSession.exam_level == level,
        )
        .count()
    )
    total_questions = (
        db.query(models.UserAnswer)
        .join(models.ExamSession)
        .join(models.Question, models.Question.id == models.UserAnswer.question_id)
        .filter(
            models.ExamSession.user_id == current_user.id,
            models.ExamSession.exam_level == level,
            models.Question.exam_level == level,
        )
        .count()
    )
    correct_answers = (
        db.query(models.UserAnswer)
        .join(models.ExamSession)
        .join(models.Question, models.Question.id == models.UserAnswer.question_id)
        .filter(
            models.ExamSession.user_id == current_user.id,
            models.ExamSession.exam_level == level,
            models.Question.exam_level == level,
            models.UserAnswer.is_correct == 1,
        )
        .count()
    )

    query = (
        db.query(
            models.Question.category,
            func.count(models.UserAnswer.id).label("total"),
            func.sum(models.UserAnswer.is_correct).label("correct"),
        )
        .join(models.UserAnswer, models.UserAnswer.question_id == models.Question.id)
        .join(models.ExamSession, models.ExamSession.id == models.UserAnswer.session_id)
        .filter(
            models.ExamSession.user_id == current_user.id,
            models.ExamSession.exam_level == level,
            models.Question.exam_level == level,
        )
        .group_by(models.Question.category)
        .all()
    )

    categories = []
    for cat_name, total, correct in query:
        correct_int = int(correct or 0)
        categories.append(
            {
                "category": cat_name,
                "total": total,
                "correct": correct_int,
                "accuracy": round((correct_int / total) * 100) if total > 0 else 0,
            }
        )

    return {
        "exam_level": level,
        "total_sessions": total_sessions,
        "total_questions_answered": total_questions,
        "total_correct": correct_answers,
        "overall_accuracy": round((correct_answers / total_questions) * 100) if total_questions > 0 else 0,
        "category_stats": categories,
    }


@router.get("/review-due")
def get_questions_due_for_review(
    limit: int = Query(20, ge=1, le=100),
    exam_level: str = Query("nl2"),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    level = _resolve_tracking_level(exam_level)
    now_ts = int(time.time())

    due_stats = (
        db.query(models.UserQuestionStat)
        .join(models.Question, models.Question.id == models.UserQuestionStat.question_id)
        .filter(
            models.UserQuestionStat.user_id == current_user.id,
            models.UserQuestionStat.next_review_date <= now_ts,
            models.Question.exam_level == level,
            models.Question.exam_origin != "duplicate_archive",
        )
        .order_by(
            models.UserQuestionStat.next_review_date.asc(),
            models.UserQuestionStat.ease_factor.asc(),
        )
        .all()
    )

    due_question_ids = [stat.question_id for stat in due_stats]
    if not due_question_ids:
        return {"count": 0, "total_due": 0, "session_limit": limit, "questions": []}

    review_ids = due_question_ids[:limit]
    questions = (
        db.query(models.Question)
        .options(selectinload(models.Question.choices), defer(models.Question.explanation))
        .filter(
            models.Question.id.in_(review_ids),
            models.Question.exam_origin != "duplicate_archive",
        )
        .all()
    )
    q_map = {q.id: q for q in questions}
    locked = (level == "nl2") and is_mock_70_locked()

    result = []
    for qid in review_ids:
        q = q_map.get(qid)
        if not q:
            continue
        if locked and q.source_exam and "2570" in q.source_exam:
            continue
        result.append(
            {
                "id": q.id,
                "question_text": q.question_text,
                "stem": q.stem,
                "proposition": q.proposition,
                "category": q.category,
                "task": q.task,
                "correct_answer": None,
                "explanation": None,
                "source_exam": q.source_exam,
                "image_path": q.image_path,
                "cognitive_level": q.cognitive_level,
                "must_know_topic": q.must_know_topic,
                "choices": [{"id": c.id, "label": c.label, "text": c.text} for c in q.choices],
            }
        )

    return {
        "count": len(due_question_ids),
        "total_due": len(due_question_ids),
        "session_limit": limit,
        "questions": result,
    }


@router.get("/cards")
def get_user_card_reviews(
    card_type: Optional[str] = Query(None, pattern="^(flashcard|topic|cloze)$"),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    now_ts = int(time.time())
    query = db.query(models.UserCardReview).filter(
        models.UserCardReview.user_id == current_user.id
    )
    if card_type:
        query = query.filter(models.UserCardReview.card_type == card_type)

    rows = query.order_by(models.UserCardReview.next_review_date.asc()).all()
    cards = [_serialize_card_review(c, now_ts) for c in rows]
    due_flashcards = sum(
        1 for c in cards if c["card_type"] == "flashcard" and c["is_due"]
    )
    due_topics = sum(1 for c in cards if c["card_type"] == "topic" and c["is_due"])
    mastered_flashcards = sum(
        1
        for c in cards
        if c["card_type"] == "flashcard" and c["mastery_status"] == "mastered"
    )
    return {
        "cards": cards,
        "due_flashcard_count": due_flashcards,
        "due_topic_count": due_topics,
        "mastered_flashcard_count": mastered_flashcards,
        "total_synced": len(cards),
    }


@router.post("/cards/review")
def review_card_sm2(
    payload: schema.CardReviewSubmit,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    now_ts = int(time.time())
    if payload.rating is not None:
        q_score, default_status = _RATING_TO_SM2[payload.rating]
        resolved_status = payload.mastery_status or default_status
    elif payload.mastery_status and payload.mastery_status in _STATUS_TO_SM2:
        q_score, resolved_status = _STATUS_TO_SM2[payload.mastery_status]
    else:
        raise HTTPException(
            status_code=422,
            detail="Either rating (1-4) or valid mastery_status is required.",
        )

    card = (
        db.query(models.UserCardReview)
        .filter(
            models.UserCardReview.user_id == current_user.id,
            models.UserCardReview.card_key == payload.card_key,
            models.UserCardReview.card_type == payload.card_type,
        )
        .first()
    )
    if not card:
        card = models.UserCardReview(
            user_id=current_user.id,
            card_key=payload.card_key,
            card_type=payload.card_type,
            repetitions=0,
            interval=0,
            ease_factor=250,
            lapse_count=0,
            mastery_status=resolved_status,
            next_review_date=now_ts,
            updated_at=now_ts,
        )
        db.add(card)
    else:
        card.mastery_status = resolved_status
        card.updated_at = now_ts

    _apply_sm2(card, q_score, now_ts)
    db.commit()
    db.refresh(card)
    return _serialize_card_review(card, now_ts)


@router.post("/cards/sync")
def sync_local_cards_to_db(
    payload: schema.CardReviewSyncBatch,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Idempotently seed localStorage flashcard/topic mastery without overwriting newer DB SM-2 state."""
    now_ts = int(time.time())
    existing_rows = (
        db.query(models.UserCardReview)
        .filter(models.UserCardReview.user_id == current_user.id)
        .all()
    )
    existing_keys = {(r.card_type, r.card_key) for r in existing_rows}

    inserted = 0
    for item in payload.items:
        key_tuple = (item.card_type, item.card_key)
        if key_tuple in existing_keys:
            continue
        q_score, resolved_status = _STATUS_TO_SM2.get(
            item.mastery_status, (2, item.mastery_status)
        )
        card = models.UserCardReview(
            user_id=current_user.id,
            card_key=item.card_key,
            card_type=item.card_type,
            repetitions=0,
            interval=0,
            ease_factor=250,
            lapse_count=0,
            mastery_status=resolved_status,
            next_review_date=now_ts,
            updated_at=now_ts,
        )
        _apply_sm2(card, q_score, now_ts)
        db.add(card)
        existing_keys.add(key_tuple)
        inserted += 1

    if inserted > 0:
        db.commit()

    all_rows = (
        db.query(models.UserCardReview)
        .filter(models.UserCardReview.user_id == current_user.id)
        .all()
    )
    return {
        "inserted": inserted,
        "cards": [_serialize_card_review(c, now_ts) for c in all_rows],
    }


@router.delete("/cards/review")
def delete_card_review(
    card_key: str = Query(..., min_length=1, max_length=200),
    card_type: str = Query(default="topic", pattern="^(flashcard|topic|cloze)$"),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Remove a saved mastery/SM-2 state when the user toggles a rating off."""
    deleted_count = (
        db.query(models.UserCardReview)
        .filter(
            models.UserCardReview.user_id == current_user.id,
            models.UserCardReview.card_key == card_key,
            models.UserCardReview.card_type == card_type,
        )
        .delete(synchronize_session=False)
    )
    db.commit()
    return {"deleted": int(deleted_count or 0), "card_key": card_key, "card_type": card_type}


@router.get("/my-readiness")
def get_my_readiness(
    exam_level: str = Query("nl2"),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    level = _resolve_tracking_level(exam_level)
    return compute_user_readiness(current_user, db, exam_level=level)


@router.get("/daily-plan")
def get_daily_study_plan(
    days_until_exam: Optional[int] = Query(None, ge=1, le=365),
    exam_level: str = Query("nl2"),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    level = _resolve_tracking_level(exam_level)
    now_ts = int(time.time())
    bkk_midnight = datetime.now(TZ_BKK).replace(hour=0, minute=0, second=0, microsecond=0)
    today_start_ts = int(bkk_midnight.timestamp())

    answered_today = (
        db.query(func.count(models.UserAnswer.id))
        .join(models.ExamSession, models.ExamSession.id == models.UserAnswer.session_id)
        .join(models.Question, models.Question.id == models.UserAnswer.question_id)
        .filter(
            models.ExamSession.user_id == current_user.id,
            models.ExamSession.start_time >= today_start_ts,
            models.Question.exam_level == level,
        )
        .scalar()
        or 0
    )

    due_q_rows = (
        db.query(models.UserQuestionStat.question_id)
        .join(models.Question, models.Question.id == models.UserQuestionStat.question_id)
        .filter(
            models.UserQuestionStat.user_id == current_user.id,
            models.UserQuestionStat.next_review_date <= now_ts,
            models.Question.exam_level == level,
            models.Question.exam_origin != "duplicate_archive",
        )
        .order_by(
            models.UserQuestionStat.next_review_date.asc(),
            models.UserQuestionStat.ease_factor.asc(),
        )
        .all()
    )
    due_q_ids = [r[0] for r in due_q_rows]

    due_flashcards = (
        db.query(func.count(models.UserCardReview.id))
        .filter(
            models.UserCardReview.user_id == current_user.id,
            models.UserCardReview.card_type == "flashcard",
            models.UserCardReview.next_review_date <= now_ts,
        )
        .scalar()
        or 0
    )
    due_topics = (
        db.query(func.count(models.UserCardReview.id))
        .filter(
            models.UserCardReview.user_id == current_user.id,
            models.UserCardReview.card_type == "topic",
            models.UserCardReview.next_review_date <= now_ts,
        )
        .scalar()
        or 0
    )

    readiness = compute_user_readiness(current_user, db, exam_level=level)
    summary = readiness["summary"]
    top_weak = readiness["top_weak_topics"][0] if readiness["top_weak_topics"] else None

    remaining_bank = max(0, summary["total_in_bank"] - summary["unique_answered"])
    if days_until_exam:
        pace = math.ceil((remaining_bank * 0.35 + len(due_q_ids)) / max(1, days_until_exam))
        daily_target = min(60, max(15, pace))
    else:
        daily_target = max(20, min(40, len(due_q_ids) + 15))

    return {
        "answered_today": int(answered_today),
        "daily_target_questions": daily_target,
        "due_questions_count": len(due_q_ids),
        "due_question_ids": due_q_ids[:20],
        "due_flashcards_count": int(due_flashcards),
        "due_topics_count": int(due_topics),
        "recommended_weak_topic": top_weak,
        "readiness_summary": summary,
    }


@router.get("/leaderboard")
def get_leaderboard(exam_level: str = Query("nl2"), db: Session = Depends(get_db)):
    level = _resolve_tracking_level(exam_level)
    mock_sessions = (
        db.query(models.ExamSession)
        .filter(
            models.ExamSession.exam_type == "mock",
            models.ExamSession.exam_level == level,
        )
        .all()
    )

    best_scores = {}
    for s in mock_sessions:
        if s.user_id not in best_scores or (s.score or 0) > (best_scores[s.user_id].score or 0):
            best_scores[s.user_id] = s

    sorted_sessions = sorted(
        list(best_scores.values()), key=lambda x: x.score or 0, reverse=True
    )
    total_participants = len(sorted_sessions)

    result = []
    for rank, s in enumerate(sorted_sessions):
        percentile = (
            round(((total_participants - (rank + 1)) / total_participants) * 100, 1)
            if total_participants > 1
            else 100.0
        )
        user = db.query(models.User).filter(models.User.id == s.user_id).first()
        raw_name = (
            (user.display_name or user.username)
            if user and (user.display_name or user.username)
            else f"User {s.user_id}"
        )
        display_name = raw_name[:3] + "***" if len(raw_name) > 3 else raw_name

        result.append(
            {
                "rank": rank + 1,
                "display_name": display_name,
                "score": s.score,
                "total_questions": s.total_questions,
                "percentile": percentile,
                "date": s.start_time,
            }
        )

    return {"total_participants": total_participants, "leaderboard": result}


# ═══════════════════════════════════════════════════════════════
# Phase 2: Personal Learner ML Engine (Pure stdlib + SQLAlchemy)
# ═══════════════════════════════════════════════════════════════

_ML_LAW_CAT = "กฎหมายและจรรยาบรรณ"
_ML_LABEL_MAP = {
    "ก": "1", "ข": "2", "ค": "3", "ง": "4", "จ": "5",
    "1": "1", "2": "2", "3": "3", "4": "4", "5": "5",
    "a": "1", "b": "2", "c": "3", "d": "4", "e": "5",
}
_ML_CALIBRATION_TARGET = {"confident": 0.85, "unsure": 0.50, "hard": 0.25}
_ML_CONCEPT_RULES = [
    ("SRP/Scaling", re.compile(r"\bsrp\b|scaling|root\s*plan|ขูดหินปูน|เกลาราก", re.I)),
    ("NSAIDs/Ibuprofen", re.compile(r"ibuprofen|nsaid|naproxen|mefenamic|diclofenac|celecoxib|etoricoxib", re.I)),
    ("Amalgam", re.compile(r"amalgam|อมัลกัม", re.I)),
    ("Pulpotomy/Pulp Cap", re.compile(r"pulpotomy|pulp\s*cap|pulpectomy|\bmta\b|biodentine|ca\(oh\)|formocresol", re.I)),
    ("CHX/Mouthwash", re.compile(r"\bchx\b|chlorhexidine|น้ำยาบ้วนปาก|mouthwash", re.I)),
    ("Biopsy", re.compile(r"biopsy|incisional|excisional|ตัดชิ้นเนื้อ", re.I)),
    ("Refer/Consult", re.compile(r"\brefer\b|consult|ส่งต่อ|ปรึกษาแพทย์", re.I)),
    ("Antibiotics", re.compile(r"amoxicillin|clindamycin|metronidazole|azithromycin|penicillin|doxycycline|antibiotic|ปฏิชีวนะ", re.I)),
    ("Paracetamol", re.compile(r"paracetamol|acetaminophen", re.I)),
    ("Warfarin/INR", re.compile(r"warfarin|\binr\b|anticoag|tranexamic|hemostasis", re.I)),
    ("Steroid", re.compile(r"steroid|triamcinolone|dexamethasone|prednisolone|corticosteroid", re.I)),
    ("Extraction/Surgery", re.compile(r"extract|ถอนฟัน|ผ่าฟัน|incision|drainage|alveoloplasty|resection", re.I)),
    ("RCT/Endo", re.compile(r"\brct\b|root\s*canal|รักษาราก|obturation|gutta|naocl|edta", re.I)),
    ("Resin/GIC", re.compile(r"composite|resin|\bgic\b|rmgic|glass\s*ionomer|bonding|etch|silane", re.I)),
    ("Pros/RPD/Crown", re.compile(r"\brpd\b|crown|bridge|denture|implant|ferrule|\brpi\b|kennedy|clasp", re.I)),
    ("Fluoride/Sealant", re.compile(r"fluoride|ฟลูออไรด์|sealant|varnish|\bsdf\b|ppm", re.I)),
]


def _ml_norm_label(val: Optional[str]) -> str:
    if not val:
        return ""
    s = str(val).strip().lower().rstrip(".")
    return _ML_LABEL_MAP.get(s, s.upper())


def _ml_tag_concept(text: str) -> Optional[str]:
    if not text:
        return None
    for name, rx in _ML_CONCEPT_RULES:
        if rx.search(text):
            return name
    return None


def _ml_truncate(text: str, max_len: int = 80) -> str:
    t = re.sub(r"\s+", " ", str(text or "")).strip()
    return t if len(t) <= max_len else t[: max_len - 1].rstrip() + "…"


def _ml_beta_ci95(alpha: float, beta: float):
    """Normal-approximation 95% credible interval for Beta(alpha, beta), clamped to [0, 100]."""
    total = alpha + beta
    mean = alpha / total
    var = (alpha * beta) / ((total * total) * (total + 1.0))
    sd = math.sqrt(max(0.0, var))
    lo = max(0.0, min(1.0, mean - 1.96 * sd))
    hi = max(0.0, min(1.0, mean + 1.96 * sd))
    return round(mean * 100.0, 1), round(lo * 100.0, 1), round(hi * 100.0, 1)


def compute_user_ml_profile(current_user: models.User, db: Session, exam_level: str = "nl2") -> dict:
    """Compute personal Learner ML diagnostics using pure Python stdlib + SQLAlchemy."""
    level = _resolve_tracking_level(exam_level)
    now_ts = int(time.time())
    bp = get_tos_blueprint(level)
    bp_cats = {c["category"]: float(c.get("weight_pct", 0.0)) for c in bp["categories"]}

    # Fetch real + Law mock bank metadata (lightweight projection)
    q_bank_rows = (
        db.query(
            models.Question.id,
            models.Question.category,
            models.Question.task,
            models.Question.cognitive_level,
            models.Question.must_know_topic,
            models.Question.correct_answer,
            models.Question.proposition,
            models.Question.question_text,
            models.Question.exam_origin,
        )
        .filter(
            models.Question.exam_level == level,
            models.Question.exam_origin != "duplicate_archive",
        )
        .all()
    )
    q_meta = {}
    bank_ids_by_cat = defaultdict(list)
    for r in q_bank_rows:
        qid = int(r.id)
        cat = str(r.category or "")
        q_meta[qid] = {
            "id": qid,
            "category": cat,
            "task": str(r.task or ""),
            "cognitive_level": str(r.cognitive_level or "").strip().upper(),
            "must_know_topic": str(r.must_know_topic or "").strip(),
            "correct_answer": _ml_norm_label(r.correct_answer),
            "snippet": _ml_truncate(r.proposition or r.question_text, 82),
            "is_law": cat == _ML_LAW_CAT,
            "is_real": r.exam_origin == "real_exam",
        }
        if r.exam_origin == "real_exam" or (level == "nl2" and cat == _ML_LAW_CAT):
            bank_ids_by_cat[cat].append(qid)

    # Fetch user answer history chronologically
    ans_rows = (
        db.query(
            models.UserAnswer.id,
            models.UserAnswer.question_id,
            models.UserAnswer.selected_choice,
            models.UserAnswer.is_correct,
            models.UserAnswer.time_spent_seconds,
            models.UserAnswer.confidence,
            models.ExamSession.start_time,
        )
        .join(models.ExamSession, models.ExamSession.id == models.UserAnswer.session_id)
        .join(models.Question, models.Question.id == models.UserAnswer.question_id)
        .filter(
            models.ExamSession.user_id == current_user.id,
            models.Question.exam_level == level,
            models.Question.exam_origin != "duplicate_archive",
        )
        .order_by(models.ExamSession.start_time.asc(), models.UserAnswer.id.asc())
        .all()
    )

    # Fetch SM-2 question stats
    stat_rows = (
        db.query(models.UserQuestionStat)
        .join(models.Question, models.Question.id == models.UserQuestionStat.question_id)
        .filter(
            models.UserQuestionStat.user_id == current_user.id,
            models.Question.exam_level == level,
            models.Question.exam_origin != "duplicate_archive",
        )
        .all()
    )

    # Memory retention curve R(t) = exp(-t / S)
    ret_by_q = {}
    decaying_list = []
    for st in stat_rows:
        qid = int(st.question_id)
        ef = max(130, int(st.ease_factor or 250))
        iv = max(1, int(st.interval or 1))
        stability = max(1.0, iv * (ef / 250.0))
        last_ts = int(st.last_reviewed_at or (st.next_review_date - iv * 86400 if st.next_review_date else now_ts))
        days_elapsed = max(0.0, (now_ts - last_ts) / 86400.0)
        retention = math.exp(-days_elapsed / stability)
        ret_by_q[qid] = retention
        if retention < 0.65 or (st.next_review_date and st.next_review_date <= now_ts):
            decaying_list.append((retention, -(st.lapse_count or 0), qid))
    decaying_list.sort()
    overall_retention_pct = round(sum(ret_by_q.values()) / len(ret_by_q) * 100.0, 1) if ret_by_q else None
    decaying_qids = [x[2] for x in decaying_list[:15]]

    # Cold-start: user has not answered any questions in this track yet
    if not ans_rows:
        cold_cats = []
        sorted_bp = sorted(bp["categories"], key=lambda c: -float(c.get("weight_pct", 0.0)))
        rec_qids = []
        law_rec_qids = []
        for idx, cinfo in enumerate(sorted_bp, start=1):
            cname = cinfo["category"]
            w = float(cinfo.get("weight_pct", 0.0))
            c_qids = bank_ids_by_cat.get(cname, [])[:10]
            cold_cats.append({
                "category": cname,
                "is_law": cname == _ML_LAW_CAT,
                "tos_weight_pct": w,
                "attempts": 0,
                "raw_accuracy_pct": None,
                "bayesian_mastery_pct": 50.0,
                "ci_95_low": 9.4,
                "ci_95_high": 90.6,
                "avg_retention_pct": None,
                "at_risk_count": 0,
                "expected_gain_pts": round(w * 0.5, 2),
                "priority_rank": idx,
                "question_ids": c_qids,
            })
            if cname == _ML_LAW_CAT:
                law_rec_qids.extend(c_qids[:10])
            elif len(rec_qids) < 12:
                rec_qids.extend(c_qids[:2])
        if level == "nl2" and _ML_LAW_CAT not in bp_cats:
            law_rec_qids = bank_ids_by_cat.get(_ML_LAW_CAT, [])[:10]
        return {
            "exam_level": level,
            "status": "cold_start",
            "data_quality": {
                "total_answers": 0,
                "unique_answered": 0,
                "rated_confidence_count": 0,
                "unrated_confidence_count": 0,
                "valid_timed_count": 0,
                "null_or_zero_time_count": 0,
            },
            "summary": {
                "bayesian_overall_pct": 50.0,
                "overall_ci_low": 9.4,
                "overall_ci_high": 90.6,
                "overall_retention_pct": overall_retention_pct,
                "due_or_decaying_count": len(decaying_list),
                "ece_pct": None,
                "blindspot_count": 0,
                "lucky_guess_count": 0,
            },
            "category_mastery": cold_cats,
            "weak_topics": [],
            "calibration": {
                "buckets": {k: {"count": 0, "correct": 0, "accuracy_pct": None} for k in ("confident", "unsure", "hard", "unrated")},
                "ece_pct": None,
                "blindspots": [],
                "blindspot_question_ids": [],
                "lucky_guesses": {"count": 0, "question_ids": []},
            },
            "confusion_cells": [],
            "cognitive_profile": {k: {"attempts": 0, "correct": 0, "accuracy_pct": None} for k in ("R", "A", "P")},
            "dwell_time": {
                "avg_correct_sec": None,
                "avg_wrong_sec": None,
                "rushed_wrong_count": 0,
                "overthought_wrong_count": 0,
                "valid_timed_count": 0,
            },
            "trap_patterns": [],
            "choice_position_stats": {
                "choice_1_pick_pct": None,
                "choice_1_accuracy_pct": None,
                "other_accuracy_pct": None,
                "total_labeled": 0,
            },
            "decaying_question_ids": decaying_qids,
            "recommended_question_ids": rec_qids[:12],
            "law_recommended_question_ids": law_rec_qids[:10],
        }

    # Fetch choice texts ONLY for answered question IDs
    answered_qids = sorted({int(r.question_id) for r in ans_rows})
    choice_text_map = {}
    if answered_qids:
        for i in range(0, len(answered_qids), 500):
            chunk = answered_qids[i : i + 500]
            for ch in db.query(models.Choice.question_id, models.Choice.label, models.Choice.text).filter(models.Choice.question_id.in_(chunk)).all():
                nl = _ml_norm_label(ch.label)
                if nl:
                    choice_text_map[(int(ch.question_id), nl)] = str(ch.text or "").strip()

    # Aggregators
    prior_a, prior_b = 2.0, 2.0
    cat_alpha = defaultdict(lambda: prior_a)
    cat_beta = defaultdict(lambda: prior_b)
    cat_attempts = Counter()
    cat_correct = Counter()
    cat_wrong_qids = defaultdict(list)

    topic_alpha = defaultdict(lambda: prior_a)
    topic_beta = defaultdict(lambda: prior_b)
    topic_attempts = Counter()
    topic_wrong_qids = defaultdict(list)
    topic_cat_map = {}

    conf_buckets = {k: {"count": 0, "correct": 0} for k in ("confident", "unsure", "hard", "unrated")}
    cell_stats = defaultdict(lambda: {"attempts": 0, "wrong": 0, "qids": []})
    cog_stats = {k: {"attempts": 0, "correct": 0} for k in ("R", "A", "P")}
    trap_counts = Counter()
    trap_qids = defaultdict(list)
    trap_is_law = {}

    correct_times = []
    wrong_times = []
    rushed_wrong = 0
    overthought_wrong = 0
    rated_conf_n = 0
    unrated_conf_n = 0
    valid_time_n = 0
    null_time_n = 0

    ch1_picks = 0
    ch1_correct = 0
    other_picks = 0
    other_correct = 0

    blindspot_map = {}  # qid -> entry (most recent wins)
    lucky_qids = set()
    overall_alpha, overall_beta = prior_a, prior_b

    for row in ans_rows:
        qid = int(row.question_id)
        meta = q_meta.get(qid)
        if not meta:
            continue
        cat = meta["category"]
        task = meta["task"] or "ทั่วไป"
        topic = meta["must_know_topic"]
        is_ok = int(row.is_correct or 0) == 1
        conf = str(row.confidence or "").strip().lower()
        if conf not in _VALID_CONFIDENCE:
            conf = "unrated"
            unrated_conf_n += 1
        else:
            rated_conf_n += 1

        ts = int(row.start_time or now_ts)
        age_days = max(0.0, (now_ts - ts) / 86400.0)
        w = max(0.25, math.pow(0.5, age_days / 30.0))

        # Bayesian Beta-Binomial update
        if is_ok:
            overall_alpha += w
            cat_alpha[cat] += w
            cat_correct[cat] += 1
        else:
            overall_beta += w
            cat_beta[cat] += w
            if qid not in cat_wrong_qids[cat]:
                cat_wrong_qids[cat].append(qid)
        cat_attempts[cat] += 1

        if topic:
            topic_cat_map[topic] = cat
            topic_attempts[topic] += 1
            if is_ok:
                topic_alpha[topic] += w
            else:
                topic_beta[topic] += w
                if qid not in topic_wrong_qids[topic]:
                    topic_wrong_qids[topic].append(qid)

        # Calibration
        conf_buckets[conf]["count"] += 1
        if is_ok:
            conf_buckets[conf]["correct"] += 1

        sel_lbl = _ml_norm_label(row.selected_choice)
        corr_lbl = meta["correct_answer"]
        sel_txt = choice_text_map.get((qid, sel_lbl), "")
        corr_txt = choice_text_map.get((qid, corr_lbl), "")

        if conf == "confident" and not is_ok:
            blindspot_map[qid] = {
                "question_id": qid,
                "category": cat,
                "is_law": meta["is_law"],
                "must_know_topic": topic,
                "snippet": meta["snippet"],
                "selected_text": _ml_truncate(sel_txt or sel_lbl, 52),
                "correct_text": _ml_truncate(corr_txt or corr_lbl, 52),
                "ts": ts,
            }
        if conf == "hard" and is_ok:
            lucky_qids.add(qid)

        # Confusion cell (category x task)
        ck = (cat, task)
        cell_stats[ck]["attempts"] += 1
        if not is_ok:
            cell_stats[ck]["wrong"] += 1
            if qid not in cell_stats[ck]["qids"] and len(cell_stats[ck]["qids"]) < 10:
                cell_stats[ck]["qids"].append(qid)

        # Cognitive level
        cg = meta["cognitive_level"]
        if cg in cog_stats:
            cog_stats[cg]["attempts"] += 1
            if is_ok:
                cog_stats[cg]["correct"] += 1

        # Dwell time
        tsec = row.time_spent_seconds
        if tsec is not None and int(tsec) > 0:
            tv = min(600, int(tsec))
            valid_time_n += 1
            if is_ok:
                correct_times.append(tv)
            else:
                wrong_times.append(tv)
                if tv <= 15:
                    rushed_wrong += 1
                elif tv >= 90:
                    overthought_wrong += 1
        else:
            null_time_n += 1

        # Choice-1 position bias audit
        if sel_lbl:
            if sel_lbl == "1":
                ch1_picks += 1
                if is_ok:
                    ch1_correct += 1
            else:
                other_picks += 1
                if is_ok:
                    other_correct += 1

        # Distractor Trap Fingerprint on wrong answers
        if not is_ok and sel_txt and corr_txt:
            picked_c = _ml_tag_concept(sel_txt)
            right_c = _ml_tag_concept(corr_txt)
            if picked_c and right_c and picked_c != right_c:
                tk = (picked_c, right_c)
                trap_counts[tk] += 1
                trap_is_law[tk] = meta["is_law"]
                if qid not in trap_qids[tk] and len(trap_qids[tk]) < 8:
                    trap_qids[tk].append(qid)

    # Finalize overall Bayesian mastery
    ov_mean, ov_lo, ov_hi = _ml_beta_ci95(overall_alpha, overall_beta)

    # Finalize category mastery + TOS Expected Score Gain (ROI)
    answered_set = set(answered_qids)
    all_cats = list(dict.fromkeys(list(bp_cats.keys()) + list(cat_attempts.keys())))
    category_mastery = []
    for cname in all_cats:
        att = int(cat_attempts.get(cname, 0))
        ok = int(cat_correct.get(cname, 0))
        w_pct = float(bp_cats.get(cname, 0.0))
        mean_pct, ci_lo, ci_hi = _ml_beta_ci95(cat_alpha[cname], cat_beta[cname])
        cat_ret_vals = [ret_by_q[q] for q in bank_ids_by_cat.get(cname, []) if q in ret_by_q]
        avg_ret = round(sum(cat_ret_vals) / len(cat_ret_vals) * 100.0, 1) if cat_ret_vals else None
        at_risk = sum(1 for v in cat_ret_vals if v < 0.65)
        expected_gain = round(w_pct * (1.0 - (mean_pct / 100.0)), 2) if w_pct > 0 else round((1.0 - (mean_pct / 100.0)) * 5.0, 2)
        unseen = [q for q in bank_ids_by_cat.get(cname, []) if q not in answered_set]
        drill_ids = (cat_wrong_qids[cname][:6] + unseen[:10])[:10]
        category_mastery.append({
            "category": cname,
            "is_law": cname == _ML_LAW_CAT,
            "tos_weight_pct": w_pct,
            "attempts": att,
            "raw_accuracy_pct": round(ok / att * 100.0, 1) if att > 0 else None,
            "bayesian_mastery_pct": mean_pct,
            "ci_95_low": ci_lo,
            "ci_95_high": ci_hi,
            "avg_retention_pct": avg_ret,
            "at_risk_count": at_risk,
            "expected_gain_pts": expected_gain,
            "question_ids": drill_ids,
        })
    category_mastery.sort(key=lambda c: (-c["expected_gain_pts"], c["bayesian_mastery_pct"]))
    for rank, item in enumerate(category_mastery, start=1):
        item["priority_rank"] = rank

    # Weakest must-know topics
    weak_topics = []
    for topic, att in topic_attempts.items():
        mean_pct, ci_lo, ci_hi = _ml_beta_ci95(topic_alpha[topic], topic_beta[topic])
        cat_name = topic_cat_map.get(topic, "")
        weak_topics.append({
            "topic": topic,
            "category": cat_name,
            "is_law": cat_name == _ML_LAW_CAT,
            "attempts": int(att),
            "bayesian_mastery_pct": mean_pct,
            "ci_95_low": ci_lo,
            "ci_95_high": ci_hi,
            "question_ids": topic_wrong_qids[topic][:10],
        })
    weak_topics.sort(key=lambda t: (t["bayesian_mastery_pct"], -t["attempts"]))
    weak_topics = weak_topics[:12]

    # Calibration & ECE
    cal_out = {}
    ece_num = 0.0
    ece_den = 0
    for k, b in conf_buckets.items():
        cnt = b["count"]
        acc = round(b["correct"] / cnt * 100.0, 1) if cnt > 0 else None
        cal_out[k] = {"count": cnt, "correct": b["correct"], "accuracy_pct": acc}
        if k in _ML_CALIBRATION_TARGET and cnt > 0:
            ece_num += cnt * abs((b["correct"] / cnt) - _ML_CALIBRATION_TARGET[k])
            ece_den += cnt
    ece_pct = round(ece_num / ece_den * 100.0, 1) if ece_den >= 5 else None

    blindspots_sorted = sorted(blindspot_map.values(), key=lambda x: -x["ts"])[:15]
    blindspot_qids = [x["question_id"] for x in sorted(blindspot_map.values(), key=lambda x: -x["ts"])[:20]]
    for x in blindspots_sorted:
        x.pop("ts", None)

    # Confusion cells (category x task)
    confusion_cells = []
    for (cat_name, task_name), st in cell_stats.items():
        if st["wrong"] < 1:
            continue
        acc = round((st["attempts"] - st["wrong"]) / st["attempts"] * 100.0, 1) if st["attempts"] > 0 else 0.0
        confusion_cells.append({
            "category": cat_name,
            "task": task_name,
            "is_law": cat_name == _ML_LAW_CAT,
            "attempts": st["attempts"],
            "wrong": st["wrong"],
            "accuracy_pct": acc,
            "question_ids": st["qids"],
        })
    confusion_cells.sort(key=lambda x: (-x["wrong"], x["accuracy_pct"]))
    confusion_cells = confusion_cells[:12]

    # Cognitive profile
    cog_out = {}
    for k, st in cog_stats.items():
        cog_out[k] = {
            "attempts": st["attempts"],
            "correct": st["correct"],
            "accuracy_pct": round(st["correct"] / st["attempts"] * 100.0, 1) if st["attempts"] > 0 else None,
        }

    # Distractor traps
    trap_patterns = []
    for (picked_c, right_c), cnt in trap_counts.most_common(8):
        trap_patterns.append({
            "picked_concept": picked_c,
            "correct_concept": right_c,
            "count": int(cnt),
            "is_law": bool(trap_is_law.get((picked_c, right_c), False)),
            "question_ids": trap_qids[(picked_c, right_c)],
        })

    # Choice position bias stats
    total_labeled = ch1_picks + other_picks
    choice_pos_stats = {
        "choice_1_pick_pct": round(ch1_picks / total_labeled * 100.0, 1) if total_labeled > 0 else None,
        "choice_1_accuracy_pct": round(ch1_correct / ch1_picks * 100.0, 1) if ch1_picks > 0 else None,
        "other_accuracy_pct": round(other_correct / other_picks * 100.0, 1) if other_picks > 0 else None,
        "total_labeled": total_labeled,
    }

    # Adaptive Next-10 queue: blindspots -> decaying -> unseen in highest ROI categories
    def build_queue(law_only: bool, limit: int = 12):
        queue = []
        seen = set()
        for qid in blindspot_qids:
            m = q_meta.get(qid)
            if m and m["is_law"] == law_only and qid not in seen:
                queue.append(qid)
                seen.add(qid)
        for qid in decaying_qids:
            m = q_meta.get(qid)
            if m and m["is_law"] == law_only and qid not in seen:
                queue.append(qid)
                seen.add(qid)
        for cm in category_mastery:
            if cm["is_law"] != law_only:
                continue
            for qid in cm["question_ids"]:
                if qid not in seen:
                    queue.append(qid)
                    seen.add(qid)
                if len(queue) >= limit:
                    return queue[:limit]
        return queue[:limit]

    rec_clinical = build_queue(False, 12)
    rec_law = build_queue(True, 10) if level == "nl2" else []

    return {
        "exam_level": level,
        "status": "active",
        "data_quality": {
            "total_answers": len(ans_rows),
            "unique_answered": len(answered_qids),
            "rated_confidence_count": rated_conf_n,
            "unrated_confidence_count": unrated_conf_n,
            "valid_timed_count": valid_time_n,
            "null_or_zero_time_count": null_time_n,
        },
        "summary": {
            "bayesian_overall_pct": ov_mean,
            "overall_ci_low": ov_lo,
            "overall_ci_high": ov_hi,
            "overall_retention_pct": overall_retention_pct,
            "due_or_decaying_count": len(decaying_list),
            "ece_pct": ece_pct,
            "blindspot_count": len(blindspot_map),
            "lucky_guess_count": len(lucky_qids),
        },
        "category_mastery": category_mastery,
        "weak_topics": weak_topics,
        "calibration": {
            "buckets": cal_out,
            "ece_pct": ece_pct,
            "blindspots": blindspots_sorted,
            "blindspot_question_ids": blindspot_qids,
            "lucky_guesses": {"count": len(lucky_qids), "question_ids": sorted(lucky_qids)[:15]},
        },
        "confusion_cells": confusion_cells,
        "cognitive_profile": cog_out,
        "dwell_time": {
            "avg_correct_sec": round(sum(correct_times) / len(correct_times), 1) if correct_times else None,
            "avg_wrong_sec": round(sum(wrong_times) / len(wrong_times), 1) if wrong_times else None,
            "rushed_wrong_count": rushed_wrong,
            "overthought_wrong_count": overthought_wrong,
            "valid_timed_count": valid_time_n,
        },
        "trap_patterns": trap_patterns,
        "choice_position_stats": choice_pos_stats,
        "decaying_question_ids": decaying_qids,
        "recommended_question_ids": rec_clinical,
        "law_recommended_question_ids": rec_law,
    }


@router.get("/ml-profile")
def get_ml_profile(
    exam_level: str = Query("nl2"),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return live Personal Learner ML diagnostics (Bayesian mastery, retention, blindspots, traps, adaptive queue)."""
    level = _resolve_tracking_level(exam_level)
    return compute_user_ml_profile(current_user, db, exam_level=level)
