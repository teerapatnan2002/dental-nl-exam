import os
import sys
import time
import uuid

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if REPO_ROOT not in sys.path:
    sys.path.insert(0, REPO_ROOT)

from fastapi.testclient import TestClient

import models
from auth import create_access_token
from database import SessionLocal
from main import app

client = TestClient(app)


def _create_temp_user(db, tag="ml"):
    uid = uuid.uuid4().hex[:8]
    user = models.User(
        email=f"phase2_{tag}_{uid}@example.com",
        username=f"phase2_{tag}_{uid}",
        hashed_password="hashed-password-placeholder",
        role="student",
        created_at=int(time.time()),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def _cleanup_user(db, user_id):
    sess_ids = [r[0] for r in db.query(models.ExamSession.id).filter(models.ExamSession.user_id == user_id).all()]
    if sess_ids:
        db.query(models.UserAnswer).filter(models.UserAnswer.session_id.in_(sess_ids)).delete(synchronize_session=False)
        db.query(models.ExamSession).filter(models.ExamSession.id.in_(sess_ids)).delete(synchronize_session=False)
    db.query(models.UserQuestionStat).filter(models.UserQuestionStat.user_id == user_id).delete(synchronize_session=False)
    db.query(models.User).filter(models.User.id == user_id).delete(synchronize_session=False)
    db.commit()


def test_ml_profile_requires_auth():
    res = client.get("/api/tracking/ml-profile?exam_level=nl2")
    assert res.status_code == 401


def test_ml_profile_cold_start():
    db = SessionLocal()
    user = _create_temp_user(db, "cold")
    try:
        tok = create_access_token({"sub": user.username, "role": user.role})
        res = client.get("/api/tracking/ml-profile?exam_level=nl2", headers={"Authorization": f"Bearer {tok}"})
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "cold_start"
        assert data["data_quality"]["total_answers"] == 0
        assert data["summary"]["bayesian_overall_pct"] == 50.0
        assert len(data["category_mastery"]) >= 8
        assert len(data["recommended_question_ids"]) >= 1
    finally:
        _cleanup_user(db, user.id)
        db.close()


def test_ml_profile_seeded_active_learner():
    db = SessionLocal()
    user = _create_temp_user(db, "active")
    now = int(time.time())
    try:
        # Grab 6 real NL2 clinical questions with choices
        qs = (
            db.query(models.Question)
            .filter(
                models.Question.exam_level == "nl2",
                models.Question.exam_origin == "real_exam",
                models.Question.category != "กฎหมายและจรรยาบรรณ",
            )
            .limit(6)
            .all()
        )
        assert len(qs) == 6

        sess = models.ExamSession(
            user_id=user.id,
            start_time=now - 3600,
            end_time=now - 3000,
            exam_type="practice",
            score=3,
            total_questions=6,
            exam_level="nl2",
        )
        db.add(sess)
        db.commit()
        db.refresh(sess)

        # Build answers:
        # 0: confident & WRONG (blindspot!) + valid time 10s (rushed wrong)
        # 1: hard & CORRECT (lucky guess!) + valid time 55s
        # 2: unsure & WRONG + valid time 110s (overthought wrong)
        # 3: NULL confidence & CORRECT + NULL time
        # 4: confident & CORRECT + time 0 (counted as null/zero)
        # 5: confident & WRONG (blindspot #2!)
        specs = [
            (0, False, "confident", 10),
            (1, True, "hard", 55),
            (2, False, "unsure", 110),
            (3, True, None, None),
            (4, True, "confident", 0),
            (5, False, "confident", 25),
        ]
        for idx, is_ok, conf, tsec in specs:
            q = qs[idx]
            choices = db.query(models.Choice).filter(models.Choice.question_id == q.id).all()
            corr_lbl = str(q.correct_answer).strip()
            if is_ok:
                picked = corr_lbl
            else:
                wrong_ch = next((c.label for c in choices if str(c.label).strip() != corr_lbl), "2")
                picked = wrong_ch
            db.add(models.UserAnswer(
                session_id=sess.id,
                question_id=q.id,
                selected_choice=picked,
                is_correct=1 if is_ok else 0,
                time_spent_seconds=tsec,
                confidence=conf,
            ))
            db.add(models.UserQuestionStat(
                user_id=user.id,
                question_id=q.id,
                repetitions=1 if is_ok else 0,
                interval=1,
                ease_factor=250 if is_ok else 200,
                next_review_date=now - 86400 if not is_ok else now + 86400,
                last_quality=4 if is_ok else 1,
                lapse_count=0 if is_ok else 1,
                last_reviewed_at=now - (5 * 86400),
                last_confidence=conf,
            ))
        db.commit()

        tok = create_access_token({"sub": user.username, "role": user.role})
        res = client.get("/api/tracking/ml-profile?exam_level=nl2", headers={"Authorization": f"Bearer {tok}"})
        assert res.status_code == 200
        data = res.json()

        assert data["status"] == "active"
        dq = data["data_quality"]
        assert dq["total_answers"] == 6
        assert dq["unique_answered"] == 6
        assert dq["rated_confidence_count"] == 5
        assert dq["unrated_confidence_count"] == 1
        assert dq["valid_timed_count"] == 4
        assert dq["null_or_zero_time_count"] == 2

        summ = data["summary"]
        assert 0.0 <= summ["bayesian_overall_pct"] <= 100.0
        assert 0.0 <= summ["overall_ci_low"] <= summ["overall_ci_high"] <= 100.0
        assert 0.0 <= summ["overall_retention_pct"] <= 100.0
        assert summ["ece_pct"] is not None
        assert summ["blindspot_count"] == 2
        assert summ["lucky_guess_count"] == 1

        bs_ids = {b["question_id"] for b in data["calibration"]["blindspots"]}
        assert qs[0].id in bs_ids and qs[5].id in bs_ids
        assert qs[1].id in data["calibration"]["lucky_guesses"]["question_ids"]
        assert len(data["confusion_cells"]) >= 1
        assert data["dwell_time"]["rushed_wrong_count"] == 1
        assert data["dwell_time"]["overthought_wrong_count"] == 1
        assert len(data["recommended_question_ids"]) >= 1
    finally:
        _cleanup_user(db, user.id)
        db.close()
