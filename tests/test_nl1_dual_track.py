"""Dual-Track NL1 | NL2 isolation & zero-regression test suite.

Copies data/exam_bank.db to an isolated /tmp database so the real DB is never modified.
Run:
    /tmp/nl1_venv/bin/pytest -v tests/test_nl1_dual_track.py
"""

from __future__ import annotations

import os
import shutil
import sys
import time
import unittest
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
SRC_DB = ROOT_DIR / "data" / "exam_bank.db"
TEST_DB_PATH = Path("/tmp/nl-dual-track-test.db")

if TEST_DB_PATH.exists():
    TEST_DB_PATH.unlink()
shutil.copy2(SRC_DB, TEST_DB_PATH)

os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB_PATH}"
os.environ["SECRET_KEY"] = "test-secret-key-for-nl1-dual-track-suite-32chars"
os.environ.pop("VERCEL", None)
os.environ.pop("ENV", None)

if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from fastapi.testclient import TestClient  # noqa: E402

import auth  # noqa: E402
import main  # noqa: E402
import models  # noqa: E402
from database import SessionLocal  # noqa: E402
from schema import NL1Category, NL1SectionTask  # noqa: E402


class NL1DualTrackSuite(unittest.TestCase):
    @classmethod
    def tearDownClass(cls):
        if TEST_DB_PATH.exists():
            TEST_DB_PATH.unlink()

    def setUp(self):
        auth._rate_limit_store.clear()
        self.db = SessionLocal()
        self.client = TestClient(main.app)

        now_ts = int(time.time())
        existing = self.db.query(models.User).filter(models.User.email == "nl1tester@example.com").first()
        if not existing:
            self.user = models.User(
                email="nl1tester@example.com",
                username="nl1tester",
                hashed_password=auth.get_password_hash("Dent@lTest2026!"),
                role="admin",
                created_at=now_ts,
            )
            self.db.add(self.user)
            self.db.commit()
            self.db.refresh(self.user)
        else:
            self.user = existing

        login_res = self.client.post(
            "/api/auth/login",
            json={"email": "nl1tester@example.com", "password": "Dent@lTest2026!"},
        )
        self.assertEqual(login_res.status_code, 200, login_res.text)
        token = login_res.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {token}"}

    def tearDown(self):
        # Clean up any temporary NL1 test rows
        tmp_qs = self.db.query(models.Question).filter(models.Question.source_exam == "__TEST_NL1_TEMP__").all()
        for q in tmp_qs:
            self.db.query(models.Choice).filter(models.Choice.question_id == q.id).delete()
            self.db.query(models.UserAnswer).filter(models.UserAnswer.question_id == q.id).delete()
            self.db.query(models.Bookmark).filter(models.Bookmark.question_id == q.id).delete()
            self.db.delete(q)
        self.db.query(models.ExamSession).filter(models.ExamSession.exam_level == "nl1").delete()
        self.db.commit()
        self.db.close()

    def test_01_nl2_zero_regression(self):
        """NL2 default & explicit exam_level=nl2 return exact original bank counts."""
        for qs in ("", "?exam_level=nl2"):
            cat_res = self.client.get(f"/api/categories{qs}")
            self.assertEqual(cat_res.status_code, 200, cat_res.text)
            cats = cat_res.json()
            self.assertEqual(len(cats["categories"]), 11)

            stats_res = self.client.get(f"/api/stats{qs}")
            self.assertEqual(stats_res.status_code, 200, stats_res.text)
            stats = stats_res.json()
            real_total = sum(c["count"] for c in stats["categories"])
            self.assertEqual(real_total, 2083, f"Expected 2083 real NL2 questions, got {real_total}")
            mock_sum = stats.get("mock_summary") or {}
            self.assertEqual(mock_sum.get("total_mock"), 165)

            years_res = self.client.get(f"/api/years{qs}")
            self.assertEqual(years_res.status_code, 200, years_res.text)
            self.assertEqual(len(years_res.json()["years_data"]), 7)

            tos_res = self.client.get(f"/api/analytics/tos{qs}")
            self.assertEqual(tos_res.status_code, 200, tos_res.text)
            self.assertEqual(len(tos_res.json()["categories"]), 11)

    def test_02_nl1_all_9_waves_live_no_leak_no_500(self):
        """NL1 returns 10 NL1 categories, 4 NL1 sections, 2610 Qs (2569–2561), 0 leaked NL2 Qs."""
        base_nl1 = 2610
        cat_res = self.client.get("/api/categories?exam_level=nl1")
        self.assertEqual(cat_res.status_code, 200, cat_res.text)
        cats = cat_res.json()
        self.assertEqual(len(cats["categories"]), 10)
        self.assertEqual(set(cats["categories"]), {c.value for c in NL1Category})
        self.assertEqual(len(cats["tasks"]), 4)
        self.assertEqual(set(cats["tasks"]), {t.value for t in NL1SectionTask})

        stats_res = self.client.get("/api/stats?exam_level=nl1")
        self.assertEqual(stats_res.status_code, 200, stats_res.text)
        self.assertEqual(sum(c["count"] for c in stats_res.json()["categories"]), base_nl1)

        years_res = self.client.get("/api/years?exam_level=nl1")
        self.assertEqual(years_res.status_code, 200, years_res.text)
        years_data = years_res.json()["years_data"]
        self.assertEqual([y["year"] for y in years_data], ["2569", "2568", "2567", "2566", "2565", "2564", "2563", "2562", "2561"])
        self.assertEqual(years_data[0]["total"], 295)
        self.assertEqual(years_data[1]["total"], 282)
        self.assertEqual(years_data[2]["total"], 296)
        self.assertEqual(years_data[3]["total"], 294)
        self.assertEqual(years_data[4]["total"], 296)
        self.assertEqual(years_data[5]["total"], 300)
        self.assertEqual(years_data[6]["total"], 299)
        self.assertEqual(years_data[7]["total"], 289)
        self.assertEqual(years_data[8]["total"], 259)
        for yd in years_data:
            for p in ("1", "2", "3", "4"):
                self.assertGreater(yd["parts"][p]["count"], 0, f"{yd['year']} Part {p} empty")

        rand_res = self.client.get("/api/exam/random?n=10&exam_level=nl1&year=2561&part=1")
        self.assertEqual(rand_res.status_code, 200, rand_res.text)
        rand_qs = rand_res.json()
        self.assertGreaterEqual(len(rand_qs), 10)
        for rq in rand_qs:
            self.assertEqual(rq["exam_level"], "nl1")
            self.assertEqual(rq["source_exam"], "NL1_2561_Part1")

        # Search isolation for NL1 keyword
        s_nl1 = self.client.get("/api/search?q=Tramadol&exam_level=nl1")
        self.assertEqual(s_nl1.status_code, 200, s_nl1.text)
        nl1_hits = s_nl1.json()
        self.assertGreater(len(nl1_hits), 0)
        for h in nl1_hits:
            self.assertEqual(h["exam_level"], "nl1")
        s_nl2 = self.client.get("/api/search?q=Tramadol&exam_level=nl2")
        self.assertEqual(s_nl2.status_code, 200, s_nl2.text)
        for h in s_nl2.json():
            self.assertEqual(h["exam_level"], "nl2")

        tos_res = self.client.get("/api/analytics/tos?exam_level=nl1")
        self.assertEqual(tos_res.status_code, 200, tos_res.text)
        tos_json = tos_res.json()
        self.assertEqual(tos_json["summary"]["total_questions"], base_nl1)
        self.assertEqual(len(tos_json["categories"]), 10)
        self.assertEqual(len(tos_json["tasks"]), 4)

        readiness_res = self.client.get("/api/analytics/my-readiness?exam_level=nl1", headers=self.headers)
        self.assertEqual(readiness_res.status_code, 200, readiness_res.text)
        self.assertEqual(readiness_res.json()["summary"]["total_in_bank"], base_nl1)

        plan_res = self.client.get("/api/tracking/daily-plan?exam_level=nl1", headers=self.headers)
        self.assertEqual(plan_res.status_code, 200, plan_res.text)

        lb_res = self.client.get("/api/tracking/leaderboard?exam_level=nl1")
        self.assertEqual(lb_res.status_code, 200, lb_res.text)

        review_res = self.client.get("/api/tracking/review-due?exam_level=nl1", headers=self.headers)
        self.assertEqual(review_res.status_code, 200, review_res.text)

        health_res = self.client.get("/api/admin/content-health?exam_level=nl1", headers=self.headers)
        self.assertEqual(health_res.status_code, 200, health_res.text)
        bs = health_res.json()["bank_summary"]
        self.assertEqual(bs["total_questions"], base_nl1)
        self.assertEqual(bs["by_exam_level"]["nl2"], 2485)
        self.assertEqual(bs["by_exam_level"]["nl1"], base_nl1)

    def test_03_bidirectional_isolation_with_temp_nl1_row(self):
        """Inserting a temporary NL1 question never affects NL2 counts or search, and vice versa."""
        base_nl1 = 2610
        tmp_q = models.Question(
            question_text="UNIQUE_NL1_MARKER_FORAMEN_OVALE transmits which cranial nerve branch?",
            stem="Head & Neck Anatomy test stem",
            proposition="UNIQUE_NL1_MARKER_FORAMEN_OVALE",
            correct_answer="A",
            category=NL1Category.HEAD_NECK_ANATOMY.value,
            task=NL1SectionTask.SECTION_I.value,
            source_exam="__TEST_NL1_TEMP__",
            exam_origin="real_exam",
            exam_level="nl1",
            cognitive_level="R",
            explanation="V3 mandibular nerve exits via foramen ovale.",
        )
        self.db.add(tmp_q)
        self.db.flush()
        for lbl, txt in [("A", "CN V3"), ("B", "CN V2"), ("C", "CN V1"), ("D", "CN VII")]:
            self.db.add(models.Choice(question_id=tmp_q.id, label=lbl, text=txt))
        self.db.commit()
        self.db.refresh(tmp_q)

        # NL1 sees base_nl1 + 1 questions
        nl1_stats = self.client.get("/api/stats?exam_level=nl1").json()
        self.assertEqual(sum(c["count"] for c in nl1_stats["categories"]), base_nl1 + 1)

        nl1_rand = self.client.get("/api/exam/random?n=5&exam_level=nl1").json()
        self.assertGreaterEqual(len(nl1_rand), 5)
        self.assertTrue(all(r["exam_level"] == "nl1" for r in nl1_rand))

        # NL2 remains completely untouched at 2083
        nl2_stats = self.client.get("/api/stats?exam_level=nl2").json()
        self.assertEqual(sum(c["count"] for c in nl2_stats["categories"]), 2083)

        # Admin content-health shows split counts
        health = self.client.get("/api/admin/content-health?exam_level=nl1", headers=self.headers).json()
        self.assertEqual(health["bank_summary"]["total_questions"], base_nl1 + 1)
        self.assertEqual(health["bank_summary"]["by_exam_level"]["nl1"], base_nl1 + 1)
        self.assertEqual(health["bank_summary"]["by_exam_level"]["nl2"], 2485)

        # Search isolation
        s_nl1 = self.client.get("/api/search?q=UNIQUE_NL1_MARKER_FORAMEN_OVALE&exam_level=nl1")
        s_nl2 = self.client.get("/api/search?q=UNIQUE_NL1_MARKER_FORAMEN_OVALE&exam_level=nl2")
        self.assertEqual(s_nl1.status_code, 200)
        self.assertEqual(s_nl2.status_code, 200)
        self.assertEqual(len(s_nl2.json()), 0)

    def test_04_invalid_exam_level_returns_400(self):
        """Invalid exam_level value must be rejected with HTTP 400."""
        endpoints = [
            "/api/categories?exam_level=nl3",
            "/api/stats?exam_level=nl3",
            "/api/years?exam_level=nl3",
            "/api/questions?exam_level=nl3",
            "/api/search?q=tooth&exam_level=nl3",
            "/api/exam/random?n=5&exam_level=nl3",
            "/api/analytics/tos?exam_level=nl3",
            "/api/tracking/leaderboard?exam_level=nl3",
        ]
        for ep in endpoints:
            res = self.client.get(ep)
            self.assertEqual(res.status_code, 400, f"{ep} returned {res.status_code}: {res.text}")

        res_admin = self.client.get("/api/admin/content-health?exam_level=nl3", headers=self.headers)
        self.assertEqual(res_admin.status_code, 400)

    def test_05_admin_quick_edit_nl1_category_and_obsidian_export(self):
        """Admin quick-edit validates NL1/NL2 categories properly and Obsidian export creates Dual-Track vault."""
        from export_to_obsidian import export_to_obsidian

        tmp_q = models.Question(
            question_text="OBSIDIAN_TEST_NL1_QUESTION",
            stem="Anatomy stem",
            proposition="Which nerve exits foramen rotundum?",
            correct_answer="B",
            category=NL1Category.HEAD_NECK_ANATOMY.value,
            task=NL1SectionTask.SECTION_I.value,
            source_exam="__TEST_NL1_TEMP__",
            exam_origin="real_exam",
            exam_level="nl1",
            cognitive_level="R",
            explanation="V2 exits foramen rotundum.",
        )
        self.db.add(tmp_q)
        self.db.flush()
        for lbl, txt in [("A", "CN V1"), ("B", "CN V2"), ("C", "CN V3"), ("D", "CN VII")]:
            self.db.add(models.Choice(question_id=tmp_q.id, label=lbl, text=txt))
        self.db.commit()
        self.db.refresh(tmp_q)

        # Reject NL2 category on an NL1 question
        bad_res = self.client.patch(
            f"/api/admin/questions/{tmp_q.id}",
            json={"category": "ศัลยศาสตร์ช่องปาก", "edit_reason": "test invalid nl2 cat"},
            headers=self.headers,
        )
        self.assertEqual(bad_res.status_code, 400, bad_res.text)

        # Accept valid NL1 category on an NL1 question
        ok_res = self.client.patch(
            f"/api/admin/questions/{tmp_q.id}",
            json={"category": NL1Category.PHYSIOLOGY.value, "edit_reason": "test valid nl1 cat"},
            headers=self.headers,
        )
        self.assertEqual(ok_res.status_code, 200, ok_res.text)
        self.assertEqual(ok_res.json()["sync_status"], "pending_sync")

        # Clean up edit log created by PATCH so tearDown stays tidy
        self.db.query(models.QuestionEditLog).filter(models.QuestionEditLog.question_id == tmp_q.id).delete()
        self.db.commit()

        vault_tmp = Path("/tmp/nl-obsidian-unit-test")
        if vault_tmp.exists():
            shutil.rmtree(vault_tmp)
        try:
            summary = export_to_obsidian(
                vault_dir=vault_tmp,
                db_url=f"sqlite:///{TEST_DB_PATH}",
            )
            self.assertEqual(summary["nl1"], 2611)
            self.assertEqual(summary["nl2"], 2485)
            self.assertTrue((vault_tmp / "00_NL_Master_Index.md").is_file())
            self.assertTrue((vault_tmp / "00_NL2_Master_Index.md").is_file())
            self.assertTrue((vault_tmp / "NL1" / "00_NL1_Master_Index.md").is_file())
            self.assertEqual(len(list((vault_tmp / "NL2_Index").glob("*.md"))), 11)
            self.assertEqual(len(list((vault_tmp / "NL1" / "Subjects").glob("*.md"))), 10)
            self.assertEqual(len(list((vault_tmp / "NL1" / "Basic_Science_Notes").glob("NL1_KB_*.md"))), 10)
            nl1_note = vault_tmp / "NL1" / f"Q{tmp_q.id:04d}_{NL1Category.PHYSIOLOGY.value}.md"
            self.assertTrue(nl1_note.is_file(), f"Missing {nl1_note}")
            content = nl1_note.read_text(encoding="utf-8")
            self.assertIn('exam_level: "nl1"', content)
            self.assertIn("[[NL1/00_NL1_Master_Index]]", content)
            self.assertIn("[[NL1/Basic_Science_Notes/NL1_KB_03_Physiology]]", content)
            self.assertIn("[[Medical_Conditions/Bleeding_Disorders]]", content)
        finally:
            if vault_tmp.exists():
                shutil.rmtree(vault_tmp)


if __name__ == "__main__":
    unittest.main()
