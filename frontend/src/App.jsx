import React, { useState, useEffect, useRef, Suspense } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Dashboard from './components/Dashboard';
import AuthModal from './components/AuthModal';
import ResetPasswordModal from './components/ResetPasswordModal';
import ScheduledExamModal from './components/ScheduledExamModal';
import { lazyWithRetry } from './utils/lazyWithRetry';

const ExamSession = lazyWithRetry(() => import('./components/ExamSession'));
const ExamResult = lazyWithRetry(() => import('./components/ExamResult'));
const LawStudyHub = lazyWithRetry(() => import('./components/LawStudyHub'));
const ClinicalStudyHub = lazyWithRetry(() => import('./components/ClinicalStudyHub'));
const AccountModal = lazyWithRetry(() => import('./components/AccountModal'));
const ExamScheduleModal = lazyWithRetry(() => import('./components/ExamScheduleModal'));
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { XCircle, User as UserIcon, Users, LogOut, Sun, Moon, Scale, Calendar, BookOpen, AlertCircle } from 'lucide-react';
import { API_BASE } from './config';
import { getPrimaryUpcomingExam, calculateTimeRemaining } from './data/examSchedule';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

function getOrCreateClientKey(storageType, storageKey) {
  const makeId = () => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '');
    }
    return `nl_${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
  };
  try {
    const store = storageType === 'session' ? window.sessionStorage : window.localStorage;
    const existing = store.getItem(storageKey);
    if (existing && /^[A-Za-z0-9_-]{6,64}$/.test(existing)) return existing;
    const created = makeId();
    store.setItem(storageKey, created);
    return created;
  } catch {
    return makeId();
  }
}

function useSessionState(defaultValue, key, validator = null) {
  const [value, setValue] = useState(() => {
    try {
      const stickyValue = window.sessionStorage.getItem(key);
      if (stickyValue === null) return defaultValue;
      const parsed = JSON.parse(stickyValue);
      if (parsed === null || parsed === undefined) return defaultValue;
      if (validator && !validator(parsed)) return defaultValue;
      return parsed;
    } catch {
      return defaultValue;
    }
  });
  useEffect(() => {
    try {
      if (value === undefined || value === null) {
        window.sessionStorage.removeItem(key);
      } else {
        window.sessionStorage.setItem(key, JSON.stringify(value));
      }
    } catch (err) {}
  }, [key, value]);
  return [value, setValue];
}

function AppContent() {
  const { user, token, logout, authFetch } = useAuth();
  const [currentView, setCurrentView] = useSessionState(
    'dashboard',
    'nl_v4_currentView',
    (v) => typeof v === 'string' && ['dashboard', 'exam', 'result', 'study_hub', 'law_hub'].includes(v)
  );
  const [examConfig, setExamConfig] = useSessionState(null, 'nl_v4_examConfig');
  const [examMode, setExamMode] = useSessionState('exam', 'nl_v4_examMode', (v) => typeof v === 'string');
  const [questions, setQuestions] = useSessionState([], 'nl_v4_questions', Array.isArray);
  const [userAnswers, setUserAnswers] = useSessionState(
    {},
    'nl_v4_userAnswers',
    (v) => v && typeof v === 'object' && !Array.isArray(v)
  );
  const [startTime, setStartTime] = useSessionState(null, 'nl_v4_startTime');
  const [examDuration, setExamDuration] = useSessionState(null, 'nl_v4_examDuration');
  const [analysisData, setAnalysisData] = useSessionState(null, 'nl_v4_analysisData');
  const [activeDashboardTab, setActiveDashboardTab] = useState('fullExam');
  const [studyHubInitialSpecialty, setStudyHubInitialSpecialty] = useState(null);
  const [pendingExamExit, setPendingExamExit] = useState(null);
  const [examLevel, setExamLevel] = useState(() => {
    try {
      const saved = window.localStorage.getItem('nl_exam_level_v1');
      return saved === 'nl1' || saved === 'nl2' ? saved : 'nl2';
    } catch {
      return 'nl2';
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('nl_theme_pref');
      return saved === 'dark' || saved === 'light' ? saved : 'light';
    } catch {
      return 'light';
    }
  });
  const scrollBarRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#09090b' : '#f8fafc');
    }
  }, [theme]);

  useEffect(() => {
    if (currentView === 'aihub') {
      setCurrentView('dashboard');
    }
  }, [currentView, setCurrentView]);

  useEffect(() => {
    let rafId = null;
    const updateScroll = () => {
      rafId = null;
      if (!scrollBarRef.current) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 20 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      scrollBarRef.current.style.transform = `scaleX(${pct / 100})`;
    };
    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    updateScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [currentView, activeDashboardTab]);

  const toggleTheme = () => {
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('nl_theme_pref', next);
      } catch {}
      return next;
    });
  };

  const [categories, setCategories] = useState({ categories: [], tasks: [], clinical_tasks: [], law_tasks: [] });
  const [stats, setStats] = useState([]);
  const [taskStats, setTaskStats] = useState([]);
  const [categoryTasks, setCategoryTasks] = useState({});
  const [mockSummary, setMockSummary] = useState(null);
  const [years, setYears] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalInitialMode, setAuthModalInitialMode] = useState('login');
  const [resetPasswordToken, setResetPasswordToken] = useState(null);
  const [accountModalState, setAccountModalState] = useState({ open: false, tab: 'profile' });

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const isResetPath = url.pathname === '/reset-password' || url.pathname === '/reset-password/';
      const rawToken = url.searchParams.get('token') || url.searchParams.get('reset_token');
      if (isResetPath || rawToken !== null) {
        const cleaned = (rawToken || '').trim();
        setResetPasswordToken(cleaned || '__missing__');
        window.history.replaceState({}, '', '/reset-password');
      }
    } catch {}
  }, []);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [scheduledModalData, setScheduledModalData] = useState(null);
  const [isLoadingExam, setIsLoadingExam] = useState(false);
  const [presenceStats, setPresenceStats] = useState({ online_count: null, registered_members: null });
  const presenceTabKeyRef = useRef(null);
  const presenceVisitorKeyRef = useRef(null);
  const lastPresencePingRef = useRef(0);

  if (!presenceTabKeyRef.current) {
    presenceTabKeyRef.current = getOrCreateClientKey('session', 'nl_presence_tab_v1');
  }
  if (!presenceVisitorKeyRef.current) {
    presenceVisitorKeyRef.current = getOrCreateClientKey('local', 'nl_presence_visitor_v1');
  }

  // Live online presence heartbeat + registered member counter
  useEffect(() => {
    let active = true;

    const sendHeartbeat = async (force = false) => {
      if (!force && document.visibilityState === 'hidden') return;
      const now = Date.now();
      if (!force && now - lastPresencePingRef.current < 10000) return;
      lastPresencePingRef.current = now;

      try {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await fetch(`${API_BASE}/api/presence/ping`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            session_key: presenceTabKeyRef.current,
            visitor_key: presenceVisitorKeyRef.current,
          }),
        });
        if (res.ok && active) {
          const data = await res.json();
          setPresenceStats({
            online_count: typeof data.online_count === 'number' ? data.online_count : null,
            registered_members: typeof data.registered_members === 'number' ? data.registered_members : null,
          });
        }
      } catch {}
    };

    sendHeartbeat(true);
    const intervalId = window.setInterval(() => sendHeartbeat(false), 35000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        sendHeartbeat(false);
      }
    };
    const onRefreshEvent = () => sendHeartbeat(true);
    const onPageHide = () => {
      try {
        if (navigator.sendBeacon) {
          const payload = new Blob(
            [JSON.stringify({ session_key: presenceTabKeyRef.current })],
            { type: 'application/json' }
          );
          navigator.sendBeacon(`${API_BASE}/api/presence/leave`, payload);
        }
      } catch {}
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('nl-presence-refresh', onRefreshEvent);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('nl-presence-refresh', onRefreshEvent);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [token]);

  useEffect(() => {
    if (!pendingExamExit) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setPendingExamExit(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingExamExit]);

  const clearExamDrafts = () => {
    try {
      const toRemove = [];
      for (let i = 0; i < window.sessionStorage.length; i += 1) {
        const k = window.sessionStorage.key(i);
        if (k && k.startsWith('nl_v4_exam_draft_')) toRemove.push(k);
      }
      toRemove.forEach((k) => window.sessionStorage.removeItem(k));
    } catch {}
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentView]);

  // Compute countdown for sticky header badge (always selects nearest upcoming exam)
  const nextExam = getPrimaryUpcomingExam();
  const nextExamTimeLeft = nextExam?.timing || (nextExam ? calculateTimeRemaining(nextExam.targetDate, nextExam.endDate) : null);

  // Fetch categories and stats on load & whenever examLevel switches (with transient cold-start retry & schema validation)
  useEffect(() => {
    let cancelled = false;
    const fetchJsonSafe = async (url, retries = 2) => {
      for (let attempt = 0; attempt <= retries; attempt += 1) {
        try {
          const res = await fetch(url);
          if (res.ok) return await res.json();
          if (res.status < 500 && res.status !== 429) return null;
        } catch {
          // Transient network / cold-start error
        }
        if (attempt < retries && !cancelled) {
          await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
        }
      }
      return null;
    };

    const qs = `?exam_level=${encodeURIComponent(examLevel)}`;
    Promise.all([
      fetchJsonSafe(`${API_BASE}/api/categories${qs}`),
      fetchJsonSafe(`${API_BASE}/api/stats${qs}`),
      fetchJsonSafe(`${API_BASE}/api/years${qs}`),
    ]).then(([catData, statsData, yearsData]) => {
      if (cancelled) return;
      if (catData && typeof catData === 'object' && Array.isArray(catData.categories)) {
        setCategories(catData);
      }
      if (statsData && typeof statsData === 'object') {
        const nextStats = Array.isArray(statsData.categories)
          ? statsData.categories
          : (Array.isArray(statsData) ? statsData : []);
        setStats(nextStats);
        setTaskStats(Array.isArray(statsData.tasks) ? statsData.tasks : []);
        setCategoryTasks(
          statsData.category_tasks && typeof statsData.category_tasks === 'object' && !Array.isArray(statsData.category_tasks)
            ? statsData.category_tasks
            : {}
        );
        setMockSummary(statsData.mock_summary || null);
      }
      if (yearsData && Array.isArray(yearsData.years_data)) {
        setYears(yearsData.years_data);
      }
    });

    return () => { cancelled = true; };
  }, [examLevel]);

  const startExam = async (config) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    const isExam = (config.mode === 'exam' || config.examType === 'exam');
    const isMock70 =
      config.targetExamId === 'mock-law-2570' ||
      Boolean(config.source_exam && String(config.source_exam).includes('Mock Test 70')) ||
      (!config.source_exam && (config.year === '2570' || config.year === 2570));

    // Strict lock: Mock 70 does not allow taking exam or practice before Saturday 13:00
    if (isMock70) {
      const mock70TargetDate = '2026-09-26T13:00:00+07:00';
      const timeLeft = calculateTimeRemaining(mock70TargetDate);
      if (!timeLeft.isExpired) {
        setScheduledModalData({
          examTitle: 'ศ.ป.ท. Mock Exam 2570: กฎหมายและจรรยาบรรณวิชาชีพ',
          dateText: 'วันเสาร์ที่ 26 กันยายน 2569',
          timeText: '13:00 – 14:00 น. (60 นาที)',
          timeLeft,
          pendingConfig: config
        });
        return;
      }
    }

    if (config.targetDate) {
      const timeLeft = calculateTimeRemaining(config.targetDate);
      if (!timeLeft.isExpired) {
        setScheduledModalData({
          examTitle: config.examTitle || 'การสอบประเมินความรู้ฯ (NL)',
          dateText: config.examDateText || 'ตามกำหนดการจริง',
          timeText: config.examTimeText || '',
          timeLeft,
          pendingConfig: config
        });
        return;
      }
    }

    // If attempting to take clinical parts for year 2570 (which only has Mock 70 Law)
    if (isMock70 && config.part && config.part !== 'law') {
      const timeLeft = calculateTimeRemaining('2026-09-26T13:00:00+07:00');
      setScheduledModalData({
        examTitle: 'ศ.ป.ท. Mock Exam 2570: กฎหมายและจรรยาบรรณวิชาชีพ (Mock 70)',
        dateText: 'วันเสาร์ที่ 26 กันยายน 2569',
        timeText: '13:00 – 14:00 น. (60 นาที)',
        timeLeft,
        pendingConfig: {
          category: 'กฎหมายและจรรยาบรรณ',
          task: '',
          count: 30,
          year: '2570',
          mode: 'practice',
          ordered: true,
          part: 'law'
        }
      });
      return;
    }

    clearExamDrafts();
    setExamConfig(config);
    setExamMode(config.examType || config.mode || 'exam');
    setUserAnswers({});
    setExamDuration(null);
    setAnalysisData(null);
    setStartTime(Date.now());

    setIsLoadingExam(true);
    try {
      let timeLimit = null;

      if (isExam) {
        if (config.part && ['1', '2', '3', '4'].includes(String(config.part))) {
          timeLimit = 105 * 60 * 1000; // 1 hr 45 min = 105 minutes (75 questions)
        } else if (config.part === 'day1' || config.part === 'day2') {
          timeLimit = 210 * 60 * 1000; // 3 hr 30 min = 210 minutes (150 questions)
        } else if (config.part === 'law' || config.category === 'กฎหมายและจรรยาบรรณ') {
          // Real exam duration: 60 minutes (1 hour) for 30 questions (13:00 – 14:00 น.)
          timeLimit = 60 * 60 * 1000;
        } else if (config.clinical_only && (!config.count || config.count >= 250)) {
          timeLimit = 420 * 60 * 1000; // 7 hr (300 questions full exam)
        } else if (config.count) {
          timeLimit = Math.round(config.count * 1.4 * 60 * 1000); // 1.4 min per question for any custom or 'all' count
        }
      }

      if (config.questions) {
        setQuestions(config.questions);
        setExamConfig({ ...config, timeLimit });
        setCurrentView('exam');
      } else {
        const level = config.exam_level || examLevel;
        let url = `${API_BASE}/api/exam/random?n=` + config.count + '&exam_level=' + encodeURIComponent(level);
        if (config.category) url += '&category=' + encodeURIComponent(config.category);
        if (config.task)     url += '&task='     + encodeURIComponent(config.task);
        if (config.must_know_topic) url += '&must_know_topic=' + encodeURIComponent(config.must_know_topic);
        if (config.year)     url += '&year='     + encodeURIComponent(config.year);
        if (config.part)     url += '&part='     + encodeURIComponent(config.part);
        if (config.source_exam) url += '&source_exam=' + encodeURIComponent(config.source_exam);
        if (config.exam_origin) url += '&exam_origin=' + encodeURIComponent(config.exam_origin);
        if (config.include_mock) url += '&include_mock=true';
        if (config.ordered)  url += '&ordered=true';
        if (config.clinical_only) url += '&clinical_only=true';

        url += (url.includes('?') ? '&' : '?') + '_t=' + Date.now();
        const res  = await fetch(url, { headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache', 'Expires': '0' } });
        if (res.status === 403 || !res.ok) {
          if (config.year === '2570' || config.year === 2570 || config.targetExamId === 'mock-law-2570') {
            setScheduledModalData({
              examTitle: 'ศ.ป.ท. Mock Exam 2570: กฎหมายและจรรยาบรรณวิชาชีพ',
              dateText: 'วันเสาร์ที่ 26 กันยายน 2569',
              timeText: '13:00 – 14:00 น. (60 นาที)',
              timeLeft: calculateTimeRemaining('2026-09-26T13:00:00+07:00'),
              pendingConfig: null
            });
            return;
          }
          const errData = await res.json().catch(() => ({}));
          alert(errData.detail || 'เกิดข้อผิดพลาดในการโหลดข้อสอบ');
          return;
        }

        const data = await res.json();
        
        if (!data || !Array.isArray(data) || data.length === 0) {
          if (config.year === '2570' || config.year === 2570 || config.targetExamId === 'mock-law-2570') {
            setScheduledModalData({
              examTitle: 'ศ.ป.ท. Mock Exam 2570: กฎหมายและจรรยาบรรณวิชาชีพ',
              dateText: 'วันเสาร์ที่ 26 กันยายน 2569',
              timeText: '13:00 – 14:00 น. (60 นาที)',
              timeLeft: calculateTimeRemaining('2026-09-26T13:00:00+07:00'),
              pendingConfig: null
            });
            return;
          }
          let msg = 'ไม่พบข้อสอบที่ตรงตามเงื่อนไขที่เลือก';
          if (config.category && config.year) {
            msg += `\n(สำหรับปี พ.ศ. ${config.year} อาจไม่มีข้อสอบในหมวด "${config.category}")`;
          } else if (config.year) {
            msg += `\n(สำหรับปี พ.ศ. ${config.year})`;
          }
          alert(msg);
          return;
        }

        setQuestions(data);
        setExamConfig({ ...config, timeLimit });
        setCurrentView('exam');
      }
    } catch (err) {
      console.error('Failed to fetch questions:', err);
      alert('Failed to start exam. Make sure backend is running.');
    } finally {
      setIsLoadingExam(false);
    }
  };

  const finishExam = async (answers, duration, questionTimes = {}, confidenceMap = {}) => {
    clearExamDrafts();
    setExamDuration(duration);
    setUserAnswers(answers);
    setCurrentView('result');

    const durationSec = Math.floor(duration / 1000);
    const timeLimitSec = examConfig?.timeLimit ? Math.floor(examConfig.timeLimit / 1000) : null;

    // If logged in, save session to tracking API
    if (user && token) {
      try {
        let correctCount = 0;
        const mappedAnswers = questions.map(q => {
          const is_correct = q.correct_answer && answers[q.id] === q.correct_answer;
          if (is_correct) correctCount++;
          return {
            question_id: q.id,
            selected_choice: answers[q.id] || null,
            is_correct: !!is_correct,
            time_spent_seconds: questionTimes[q.id] != null ? Math.round(questionTimes[q.id] / 1000) : null,
            confidence: confidenceMap[q.id] || null,
          };
        });

        await authFetch(`${API_BASE}/api/tracking/session`, {
          method: 'POST',
          body: JSON.stringify({
            start_time: Math.floor((Date.now() - duration) / 1000),
            end_time: Math.floor(Date.now() / 1000),
            exam_type: examMode,
            score: correctCount,
            total_questions: questions.length,
            time_limit_seconds: timeLimitSec,
            time_spent_seconds: durationSec,
            exam_level: examConfig?.exam_level || examLevel,
            answers: mappedAnswers
          })
        });
      } catch (err) {
        console.error('Failed to save session history', err);
      }
    }

    // Immediately fetch analysis from cached DB answers — no wait needed
    try {
      const res = await authFetch(`${API_BASE}/api/analysis`, {
        method: 'POST',
        body: JSON.stringify({
          question_ids: questions.map(q => q.id),
          user_answers: answers,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAnalysisData(data);
      }
    } catch (err) {
      console.error('Analysis fetch failed:', err);
    }
  };

  const goHome = () => {
    clearExamDrafts();
    setCurrentView('dashboard');
    setExamConfig(null);
    setExamMode('exam');
    setQuestions([]);
    setUserAnswers({});
    setStartTime(null);
    setExamDuration(null);
    setAnalysisData(null);
    setStudyHubInitialSpecialty(null);
  };

  const requestExamExit = (label, actionFn) => {
    if (currentView === 'exam' && questions.length > 0) {
      setPendingExamExit({ label, run: actionFn });
      return;
    }
    actionFn();
  };

  const openStudyHubForCategory = (category) => {
    if (category === 'กฎหมายและจรรยาบรรณ') {
      setCurrentView('law_hub');
      return;
    }
    setStudyHubInitialSpecialty(category || null);
    setCurrentView('study_hub');
  };

  const handleSwitchExamLevel = (nextLevel) => {
    if (nextLevel !== 'nl1' && nextLevel !== 'nl2') return;
    if (nextLevel === examLevel) return;
    requestExamExit(`สลับไปสนามสอบ ${nextLevel.toUpperCase()}`, () => {
      try {
        window.localStorage.setItem('nl_exam_level_v1', nextLevel);
      } catch {}
      setExamLevel(nextLevel);
      setExamConfig(null);
      setQuestions([]);
      setUserAnswers({});
      setAnalysisData(null);
      setStudyHubInitialSpecialty(null);
      setCurrentView('dashboard');
      if (nextLevel === 'nl1' && (activeDashboardTab === 'study_hub' || activeDashboardTab === 'law_hub')) {
        setActiveDashboardTab('fullExam');
      }
    });
  };

  const handleHeaderNav = (tabId) => {
    requestExamExit('เปลี่ยนหน้า', () => {
      if (tabId === 'law_hub') {
        setCurrentView('law_hub');
        return;
      }
      setCurrentView('dashboard');
      setActiveDashboardTab(tabId);
      setTimeout(() => {
        const el = document.getElementById('workspace-tabs');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    });
  };

  const headerNavLinks = examLevel === 'nl1'
    ? [
        { id: 'fullExam', label: 'คลังข้อสอบ NL1' },
        { id: 'practice', label: 'ฝึก 10 สาขาพื้นฐาน' },
        { id: 'custom', label: 'จัดชุดสอบเอง' },
        { id: 'tos_analytics', label: 'TOS Analytics' },
      ]
    : [
        { id: 'fullExam', label: 'สนามสอบจำลอง' },
        { id: 'practice', label: 'ฝึกซ้อมรายวิชา' },
        { id: 'study_hub', label: 'เลกเชอร์คลินิก' },
        { id: 'law_hub', label: 'สรุปกฎหมาย' },
        { id: 'tos_analytics', label: 'TOS Analytics' },
      ];

  return (
    <>
      {/* ── Sticky Editorial App Header ───────────── */}
      <header className="app-header">
        <div className="app-header-inner">
          <button
            type="button"
            className="app-brand"
            onClick={() => requestExamExit('กลับหน้าหลัก', goHome)}
            aria-label="กลับหน้าหลัก NL Dental Treasury"
          >
            <div className="app-brand-emblem" aria-hidden="true">
              <svg
                className="app-brand-svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.15"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7 3.5c-2.4 0-3.8 1.9-3.8 4.8 0 2.4.9 4.3 1.4 6.7.6 2.7 1.3 5.5 2.5 5.5 1.1 0 1.5-1.9 2.3-3.8.5-1.1 1.1-1.9 2.1-1.9s1.6.8 2.1 1.9c.8 1.9 1.2 3.8 2.3 3.8 1.2 0 1.9-2.8 2.5-5.5.5-2.4 1.4-4.3 1.4-6.7 0-2.9-1.4-4.8-3.8-4.8-1.5 0-2.6.7-4.5.7s-3-.7-4.5-.7z" />
                <path className="brand-enamel-arc" d="M6.8 7.6c.2-1.2 1-2 2.1-2" strokeWidth="1.75" opacity="0.72" />
                <path className="brand-sparkle-node" d="M19.5 1.8v3.4M17.8 3.5h3.4" strokeWidth="1.9" />
              </svg>
            </div>
            <span className="app-brand-wordmark">
              <span className="app-brand-text">
                <span className="app-brand-main">NL Dental</span>
                <span className="app-brand-sub">Treasury</span>
              </span>
              <span className="app-brand-tagline" aria-hidden="true">
                <span className="app-brand-tagline-dot" />
                <span>NATIONAL LICENSE · ศ.ป.ท.</span>
              </span>
            </span>
          </button>

          <div className="exam-level-switcher" role="group" aria-label="สลับสนามสอบ NL1 หรือ NL2">
            {['nl1', 'nl2'].map((lvl) => {
              const isActive = examLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleSwitchExamLevel(lvl)}
                  aria-pressed={isActive}
                  className={`exam-level-switcher-btn ${isActive ? 'active' : ''}`}
                  title={lvl === 'nl1' ? 'สนามสอบ NL1 (Basic Medical & Dental Sciences)' : 'สนามสอบ NL2 (Clinical Sciences & Thai Dental Law)'}
                >
                  {lvl.toUpperCase()}
                </button>
              );
            })}
          </div>

          <nav className="app-header-nav" aria-label="เมนูหลักด้านบน">
            {headerNavLinks.map(link => {
              const isLinkActive =
                (link.id === 'law_hub' && currentView === 'law_hub') ||
                (currentView === 'dashboard' && activeDashboardTab === link.id);
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleHeaderNav(link.id)}
                  className={`app-header-nav-link ${isLinkActive ? 'active' : ''}`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <div className="app-header-actions">
            {currentView === 'exam' && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => requestExamExit('ออกจากห้องสอบ', goHome)}
              >
                <XCircle size={15} /> Abort
              </button>
            )}

            {/* Official Exam Schedule & Countdown Pill */}
            <button
              onClick={() => setIsScheduleModalOpen(true)}
              className="theme-toggle-btn header-schedule-btn"
              style={{
                background: 'var(--surface-subtle)',
                color: 'var(--text)',
                border: '1px solid var(--border)',
                cursor: 'pointer'
              }}
              title="คลิกเพื่อดูตารางสอบทางการและประกาศ ศ.ป.ท."
            >
              <span
                aria-hidden="true"
                className={nextExamTimeLeft && !nextExamTimeLeft.isPassed ? 'live-status-dot' : undefined}
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: nextExamTimeLeft && !nextExamTimeLeft.isPassed
                    ? (nextExamTimeLeft.days <= 14 ? 'var(--warning)' : 'var(--primary-light)')
                    : 'var(--text-muted)',
                  flexShrink: 0,
                }}
              />
              <span className="header-schedule-label tabular-nums" style={{ fontWeight: 600 }}>
                {nextExam && nextExamTimeLeft && !nextExamTimeLeft.isPassed
                  ? (nextExamTimeLeft.isInProgress
                      ? `กำลังสอบ ${nextExam.shortLabel || nextExam.series}`
                      : `${nextExam.shortLabel || nextExam.series} • ${nextExamTimeLeft.days} วัน`)
                  : 'ผ่านกำหนดการสอบแล้ว'}
              </span>
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`theme-toggle-btn ${theme === 'dark' ? 'is-dark' : 'is-light'}`}
              title={theme === 'dark' ? 'เปลี่ยนเป็นธีมสว่าง (Light Mode)' : 'เปลี่ยนเป็นธีมมืด (Dark Mode)'}
              aria-label="Toggle Light and Dark Theme"
            >
              <span className="theme-toggle-icon" aria-hidden="true">
                {theme === 'dark' ? <Sun size={15} color="#f59e0b" /> : <Moon size={15} color="var(--primary)" />}
              </span>
              <span className="theme-toggle-label">
                {theme === 'dark' ? 'โหมดสว่าง' : 'โหมดมืด'}
              </span>
            </button>
            
            {user ? (
              <div className="header-user-wrap">
                <button
                  type="button"
                  className="header-profile-trigger"
                  onClick={() => setAccountModalState({ open: true, tab: 'profile' })}
                  title="เปิดโปรไฟล์และตั้งค่าเป้าหมายการสอบ"
                >
                  <div className="header-profile-avatar">
                    {(user.display_name || user.username || 'U').replace(/^(นทพ\.|ทพ\.|ทพญ\.)\s*/i, '').trim().charAt(0).toUpperCase()}
                  </div>
                  <span className="header-user-name">{user.display_name || user.username}</span>
                </button>
                <button
                  onClick={logout}
                  className="header-icon-btn"
                  title="ออกจากระบบ"
                  aria-label="ออกจากระบบ"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button className="btn btn-editorial-contrast btn-sm header-auth-btn" onClick={() => setIsAuthModalOpen(true)} style={{ marginLeft: '0.15rem' }}>
                <UserIcon size={14} />
                <span className="header-auth-label">เข้าสู่ระบบ</span>
              </button>
            )}
          </div>
        </div>
        <div className="header-scroll-progress" ref={scrollBarRef} aria-hidden="true" />
      </header>

      <AuthModal
        isOpen={isAuthModalOpen}
        initialMode={authModalInitialMode}
        onClose={() => {
          setIsAuthModalOpen(false);
          setAuthModalInitialMode('login');
        }}
      />
      {resetPasswordToken !== null && (
        <ResetPasswordModal
          token={resetPasswordToken}
          onClose={() => {
            setResetPasswordToken(null);
            try {
              window.history.replaceState({}, '', '/');
            } catch {}
          }}
          onOpenSignIn={() => {
            setResetPasswordToken(null);
            try {
              window.history.replaceState({}, '', '/');
            } catch {}
            setAuthModalInitialMode('login');
            setIsAuthModalOpen(true);
          }}
          onRequestNewLink={() => {
            setResetPasswordToken(null);
            try {
              window.history.replaceState({}, '', '/');
            } catch {}
            setAuthModalInitialMode('forgot');
            setIsAuthModalOpen(true);
          }}
        />
      )}
      {accountModalState.open && (
        <Suspense fallback={null}>
          <AccountModal
            isOpen={accountModalState.open}
            initialTab={accountModalState.tab}
            onClose={() => setAccountModalState(prev => ({ ...prev, open: false }))}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
          />
        </Suspense>
      )}
      {isScheduleModalOpen && (
        <Suspense fallback={null}>
          <ExamScheduleModal
            isOpen={isScheduleModalOpen}
            onClose={() => setIsScheduleModalOpen(false)}
            onStartExam={startExam}
            onOpenLawHub={() => setCurrentView('law_hub')}
          />
        </Suspense>
      )}
      <ScheduledExamModal
        data={scheduledModalData}
        onClose={() => setScheduledModalData(null)}
        onOpenLawHub={() => setCurrentView('law_hub')}
      />

      {/* ── Main Content ───────────────────────────── */}
      <main className="container">
        {currentView === 'dashboard' && (
          <Dashboard
            examLevel={examLevel}
            onSwitchExamLevel={handleSwitchExamLevel}
            categories={categories}
            stats={stats}
            taskStats={taskStats}
            categoryTasks={categoryTasks}
            mockSummary={mockSummary}
            years={years}
            activeTab={activeDashboardTab}
            onTabChange={setActiveDashboardTab}
            onStart={startExam}
            onOpenLawHub={() => setCurrentView('law_hub')}
            onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
            onOpenAccountModal={(tab = 'profile') => setAccountModalState({ open: true, tab })}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            presenceStats={presenceStats}
          />
        )}

        {currentView === 'study_hub' && (
          <Suspense fallback={<div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>กำลังโหลดคลังบทเรียน...</div>}>
            <ClinicalStudyHub
              onBack={goHome}
              onStartExam={startExam}
              onOpenAuthModal={() => setIsAuthModalOpen(true)}
              initialSpecialty={studyHubInitialSpecialty}
            />
          </Suspense>
        )}

        {currentView === 'law_hub' && (
          <Suspense fallback={<div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>กำลังโหลดสรุปกฎหมาย...</div>}>
            <LawStudyHub
              onBack={goHome}
              onStartExam={startExam}
            />
          </Suspense>
        )}

        {currentView === 'exam' && questions.length > 0 && (
          <Suspense fallback={<div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>กำลังเตรียมห้องสอบ...</div>}>
            <ExamSession
              questions={questions}
              mode={examConfig.mode}
              config={examConfig}
              startTime={startTime}
              onFinish={finishExam}
              onPracticeTopic={startExam}
            />
          </Suspense>
        )}

        {currentView === 'exam' && questions.length === 0 && (
          <div className="glass-panel animate-fade-in" style={{ padding: '3rem', textAlign: 'center', marginTop: '2rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(245, 158, 11, 0.14)', border: '1px solid rgba(245, 158, 11, 0.3)', marginBottom: '1rem' }}>
              <AlertCircle size={28} color="var(--warning)" />
            </div>
            <h2 style={{ marginBottom: '0.5rem' }}>ไม่พบข้อสอบตามเงื่อนไขที่เลือก</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              ไม่พบข้อสอบที่ตรงกับตัวกรองที่คุณเลือก (หรือปีที่เลือกอาจไม่มีข้อสอบในหมวดนี้ เช่น ปี 2565 มีเฉพาะข้อสอบคลินิก 4 Parts)
            </p>
            <button className="btn btn-primary" onClick={goHome}>กลับสู่หน้าหลัก (Go Back)</button>
          </div>
        )}

        {isLoadingExam && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(10, 15, 29, 0.82)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
          }}>
            <div style={{
              width: '46px',
              height: '46px',
              marginBottom: '1.25rem',
              border: '3px solid rgba(255,255,255,0.15)',
              borderTopColor: 'var(--primary-light)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite'
            }} />
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#fff' }}>กำลังจัดเตรียมชุดข้อสอบ...</h3>
            <p style={{ margin: '0.5rem 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              ดึงคำถามและตัวหลังจากคลังข้อสอบ กรุณารอสักครู่
            </p>
          </div>
        )}

        {currentView === 'result' && (
          <Suspense fallback={<div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>กำลังสรุปผลสอบ...</div>}>
            <ExamResult
              questions={questions}
              userAnswers={userAnswers}
              startTime={startTime}
              duration={examDuration}
              analysisData={analysisData}
              onHome={goHome}
              onPracticeTopic={startExam}
              onOpenStudyHub={openStudyHubForCategory}
            />
          </Suspense>
        )}

        {pendingExamExit && (
          <div
            className="exam-confirm-overlay"
            role="presentation"
            onClick={() => setPendingExamExit(null)}
          >
            <div
              className="exam-confirm-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="exam-exit-modal-title"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 id="exam-exit-modal-title" style={{ margin: '0 0 0.5rem', fontSize: '1.12rem', fontWeight: 800, color: 'var(--text)' }}>
                ออกจากห้องสอบตอนนี้ใช่หรือไม่?
              </h3>
              <p style={{ margin: '0 0 1.25rem', fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-sub)' }}>
                คำตอบที่ทำไว้ในรอบนี้จะยังไม่ถูกส่งตรวจคะแนน คุณต้องการ{pendingExamExit.label || 'ดำเนินการต่อ'}หรือไม่
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setPendingExamExit(null)}
                >
                  ทำข้อสอบต่อ
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    const action = pendingExamExit.run;
                    setPendingExamExit(null);
                    action();
                  }}
                >
                  ยืนยันออกจากห้องสอบ
                </button>
              </div>
            </div>
          </div>
        )}

        {currentView !== 'exam' && (
          <footer className="app-community-footer tabular-nums" aria-label="สถานะผู้ใช้งานและสมาชิก">
            <span>NL Dental Treasury</span>
            <span aria-hidden="true">·</span>
            <span className="app-footer-live">
              <span className="community-online-dot" aria-hidden="true" />
              ออนไลน์ตอนนี้ <strong>{presenceStats.online_count !== null ? presenceStats.online_count.toLocaleString() : '—'}</strong> คน
            </span>
            <span aria-hidden="true">·</span>
            <span className="app-footer-members">
              <Users size={13} aria-hidden="true" />
              สมาชิกในระบบ <strong>{presenceStats.registered_members !== null ? presenceStats.registered_members.toLocaleString() : '—'}</strong> คน
            </span>
          </footer>
        )}
      </main>

      {/* ── Mobile Sticky Bottom Navigation (< 768px, hidden during active exam) ── */}
      {currentView !== 'exam' && (
        <nav className="mobile-bottom-nav" aria-label="เมนูนำทางบนมือถือ">
          <button
            type="button"
            onClick={goHome}
            className={`mobile-bottom-nav-btn ${currentView === 'dashboard' && activeDashboardTab !== 'study_hub' ? 'active' : ''}`}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>หน้าหลัก</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (examLevel === 'nl1') {
                handleHeaderNav('practice');
              } else {
                setCurrentView('study_hub');
              }
            }}
            className={`mobile-bottom-nav-btn ${examLevel === 'nl1'
              ? (currentView === 'dashboard' && activeDashboardTab === 'practice' ? 'active' : '')
              : (currentView === 'study_hub' || (currentView === 'dashboard' && activeDashboardTab === 'study_hub') ? 'active' : '')}`}
          >
            <BookOpen size={19} aria-hidden="true" />
            <span>{examLevel === 'nl1' ? 'ฝึก 10 สาขา' : 'เลกเชอร์'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (examLevel === 'nl1') {
                handleHeaderNav('tos_analytics');
              } else {
                setCurrentView('law_hub');
              }
            }}
            className={`mobile-bottom-nav-btn ${examLevel === 'nl1'
              ? (currentView === 'dashboard' && activeDashboardTab === 'tos_analytics' ? 'active' : '')
              : (currentView === 'law_hub' ? 'active' : '')}`}
          >
            <Scale size={19} aria-hidden="true" />
            <span>{examLevel === 'nl1' ? 'TOS' : 'กฎหมาย'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsScheduleModalOpen(true)}
            className={`mobile-bottom-nav-btn ${isScheduleModalOpen ? 'active' : ''}`}
          >
            <Calendar size={19} aria-hidden="true" />
            <span>กำหนดสอบ</span>
          </button>
        </nav>
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
        <Analytics />
        <SpeedInsights />
      </AuthProvider>
    </ErrorBoundary>
  );
}
