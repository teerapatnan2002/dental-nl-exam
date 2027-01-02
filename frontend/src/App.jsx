import React, { useState, useEffect, useRef, useMemo, useCallback, Suspense } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Dashboard from './components/Dashboard';
import AuthModal from './components/AuthModal';
import ResetPasswordModal from './components/ResetPasswordModal';
import ScheduledExamModal from './components/ScheduledExamModal';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import {
  XCircle,
  User as UserIcon,
  Users,
  LogOut,
  LogIn,
  Sun,
  Moon,
  Scale,
  Calendar,
  BookOpen,
  AlertCircle,
  Search,
  ChevronDown,
  BarChart3,
  Bookmark,
  Trophy,
  Flag,
  SlidersHorizontal,
  Shield,
  FileText,
  Layers,
} from 'lucide-react';
import { API_BASE } from './config';
import { getPrimaryUpcomingExam, calculateTimeRemaining } from './data/examSchedule';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

const ExamSession = lazyWithRetry(() => import('./components/ExamSession'));
const ExamResult = lazyWithRetry(() => import('./components/ExamResult'));
const AccountModal = lazyWithRetry(() => import('./components/AccountModal'));
const ExamScheduleModal = lazyWithRetry(() => import('./components/ExamScheduleModal'));

const LAW_CATEGORY = 'กฎหมายและจรรยาบรรณ';
const VALID_TRACKS = ['nl1', 'nl2', 'law'];
const VALID_TABS = [
  'fullExam',
  'practice',
  'custom',
  'study_hub',
  'mind_map',
  'visual_atlas',
  'cram',
  'labs',
  'tos_analytics',
  'search',
  'mystats',
  'bookmarks',
  'leaderboard',
  'myreports',
  'admin',
];
const HASH_SECTION_ALIASES = {
  exams: 'fullExam',
  study: 'study_hub',
  mindmap: 'mind_map',
  atlas: 'visual_atlas',
  '3d_atlas': 'visual_atlas',
  survival: 'cram',
  tos: 'tos_analytics',
};
const DEFAULT_TRACK_COUNTS = {
  nl1: 2610,
  nl2: 1947,
  law: 301,
};

const TRACK_PILL_ITEMS = [
  { id: 'nl1', label: 'NL 1', title: 'สนามสอบ NL 1 (วิทยาศาสตร์การแพทย์และทันตกรรมพื้นฐาน)' },
  { id: 'nl2', label: 'NL 2', title: 'สนามสอบ NL 2 (คลินิกทันตกรรม 10 สาขา)' },
  { id: 'law', label: 'กฎหมาย', title: 'สนามสอบ NL กฎหมายและจรรยาบรรณวิชาชีพ' },
];

function normalizeTabForTrack(track, tab) {
  if (!tab || !VALID_TABS.includes(tab)) return 'fullExam';
  if (track === 'nl1' && (tab === 'study_hub' || tab === 'labs' || tab === 'mind_map' || tab === 'cram')) return 'fullExam';
  if (track === 'law' && tab === 'labs') return 'fullExam';
  return tab;
}

function parseTrackHash() {
  try {
    const raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
    if (!raw) return null;
    const parts = raw.split('/').filter(Boolean);
    if (parts.length === 0) return null;
    const track = parts[0].toLowerCase();
    if (!VALID_TRACKS.includes(track)) return null;
    const rawSection = parts[1] || '';
    const mappedSection = HASH_SECTION_ALIASES[rawSection] || rawSection;
    const section = VALID_TABS.includes(mappedSection)
      ? normalizeTabForTrack(track, mappedSection)
      : 'fullExam';
    return { track, section };
  } catch {
    return null;
  }
}

function readInitialTrackCounts() {
  try {
    const raw = window.sessionStorage.getItem('nl_track_counts_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          nl1: typeof parsed.nl1 === 'number' && parsed.nl1 > 0 ? parsed.nl1 : DEFAULT_TRACK_COUNTS.nl1,
          nl2: typeof parsed.nl2 === 'number' && parsed.nl2 > 0 ? parsed.nl2 : DEFAULT_TRACK_COUNTS.nl2,
          law: typeof parsed.law === 'number' && parsed.law > 0 ? parsed.law : DEFAULT_TRACK_COUNTS.law,
        };
      }
    }
  } catch {}
  return { ...DEFAULT_TRACK_COUNTS };
}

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
    } catch {}
  }, [key, value]);
  return [value, setValue];
}

function readLegacySessionView() {
  try {
    const raw = window.sessionStorage.getItem('nl_v4_currentView');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed === 'law_hub' || parsed === 'study_hub' ? parsed : null;
  } catch {
    return null;
  }
}

function AppContent() {
  const { user, token, logout, authFetch } = useAuth();
  const initialLegacyViewRef = useRef(readLegacySessionView());
  const initialHashRef = useRef(parseTrackHash());

  const [currentView, setCurrentView] = useSessionState(
    'dashboard',
    'nl_v4_currentView',
    (v) => typeof v === 'string' && ['dashboard', 'exam', 'result'].includes(v)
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

  const [activeTrack, setActiveTrack] = useState(() => {
    if (initialHashRef.current?.track) return initialHashRef.current.track;
    if (initialLegacyViewRef.current === 'law_hub') return 'law';
    if (initialLegacyViewRef.current === 'study_hub') return 'nl2';
    try {
      const savedV2 = window.localStorage.getItem('nl_active_track_v2');
      if (VALID_TRACKS.includes(savedV2)) return savedV2;
      const savedV1 = window.localStorage.getItem('nl_exam_level_v1');
      if (savedV1 === 'nl1' || savedV1 === 'nl2') return savedV1;
    } catch {}
    return 'nl2';
  });

  const [activeDashboardTab, setActiveDashboardTab] = useState(() => {
    if (initialHashRef.current?.section) return initialHashRef.current.section;
    if (initialLegacyViewRef.current === 'law_hub' || initialLegacyViewRef.current === 'study_hub') {
      return 'study_hub';
    }
    return 'fullExam';
  });

  const [studyHubInitialSpecialty, setStudyHubInitialSpecialty] = useState(null);
  const [pendingExamExit, setPendingExamExit] = useState(null);
  const [personalMenuOpen, setPersonalMenuOpen] = useState(false);
  const [trackCounts, setTrackCounts] = useState(readInitialTrackCounts);

  const apiExamLevel = activeTrack === 'nl1' ? 'nl1' : 'nl2';

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('nl_theme_pref');
      return saved === 'dark' || saved === 'light' ? saved : 'light';
    } catch {
      return 'light';
    }
  });

  const scrollBarRef = useRef(null);
  const personalMenuRef = useRef(null);
  const mobilePersonalBtnRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#09090B' : '#F8FAFC');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.track = activeTrack;
    try {
      window.localStorage.setItem('nl_active_track_v2', activeTrack);
      window.localStorage.setItem('nl_exam_level_v1', activeTrack === 'nl1' ? 'nl1' : 'nl2');
    } catch {}
  }, [activeTrack]);

  // Keep URL hash synchronized cleanly (#/{track}/{section}) on dashboard view
  const [resetPasswordToken, setResetPasswordToken] = useState(null);
  useEffect(() => {
    if (currentView !== 'dashboard' || resetPasswordToken !== null) return;
    const targetHash = `#/${activeTrack}/${activeDashboardTab}`;
    if (window.location.hash !== targetHash) {
      try {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${targetHash}`);
      } catch {}
    }
  }, [activeTrack, activeDashboardTab, currentView, resetPasswordToken]);

  // Scroll progress hairline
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
  }, [currentView, activeDashboardTab, activeTrack]);

  const toggleTheme = () => {
    setTheme((t) => {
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
  const [accountModalState, setAccountModalState] = useState({ open: false, tab: 'profile' });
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

    const initialTimerId = window.setTimeout(() => sendHeartbeat(true), 1500);
    const intervalId = window.setInterval(() => sendHeartbeat(false), 45000);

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
      window.clearTimeout(initialTimerId);
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('nl-presence-refresh', onRefreshEvent);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [token]);

  // Close exit modal & personal menu on Escape / outside click
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (pendingExamExit) setPendingExamExit(null);
        if (personalMenuOpen) setPersonalMenuOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (currentView === 'exam') return;
        e.preventDefault();
        setPersonalMenuOpen(false);
        setCurrentView('dashboard');
        setActiveDashboardTab('search');
      }
    };
    const onMouseDown = (e) => {
      if (
        personalMenuOpen &&
        personalMenuRef.current &&
        !personalMenuRef.current.contains(e.target) &&
        !(mobilePersonalBtnRef.current && mobilePersonalBtnRef.current.contains(e.target))
      ) {
        setPersonalMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [pendingExamExit, personalMenuOpen, currentView, setCurrentView]);

  const clearExamDrafts = useCallback(() => {
    try {
      const toRemove = [];
      for (let i = 0; i < window.sessionStorage.length; i += 1) {
        const k = window.sessionStorage.key(i);
        if (k && k.startsWith('nl_v4_exam_draft_')) toRemove.push(k);
      }
      toRemove.forEach((k) => window.sessionStorage.removeItem(k));
    } catch {}
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentView]);

  // Compute countdown for sticky header badge (always selects nearest upcoming exam)
  const nextExam = getPrimaryUpcomingExam();
  const nextExamTimeLeft =
    nextExam?.timing || (nextExam ? calculateTimeRemaining(nextExam.targetDate, nextExam.endDate) : null);

  // Fetch categories, stats, years keyed STRICTLY on [apiExamLevel] -> nl2 <-> law makes 0 network requests!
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

    const cacheKey = `nl_boot_cache_v2_${apiExamLevel}`;
    try {
      const rawCache = window.sessionStorage.getItem(cacheKey);
      if (rawCache) {
        const parsed = JSON.parse(rawCache);
        if (parsed && typeof parsed === 'object') {
          if (parsed.catData && Array.isArray(parsed.catData.categories)) {
            setCategories(parsed.catData);
          }
          if (Array.isArray(parsed.nextStats)) setStats(parsed.nextStats);
          if (Array.isArray(parsed.taskStats)) setTaskStats(parsed.taskStats);
          if (parsed.categoryTasks && typeof parsed.categoryTasks === 'object') {
            setCategoryTasks(parsed.categoryTasks);
          }
          if (parsed.nextMock !== undefined) setMockSummary(parsed.nextMock);
          if (Array.isArray(parsed.nextYears)) setYears(parsed.nextYears);
        }
      }
    } catch {}

    const qs = `?exam_level=${encodeURIComponent(apiExamLevel)}`;
    Promise.all([
      fetchJsonSafe(`${API_BASE}/api/categories${qs}`),
      fetchJsonSafe(`${API_BASE}/api/stats${qs}`),
      fetchJsonSafe(`${API_BASE}/api/years${qs}`),
    ]).then(([catData, statsData, yearsData]) => {
      if (cancelled) return;
      if (catData && typeof catData === 'object' && Array.isArray(catData.categories)) {
        setCategories(catData);
      }
      let nextStats = [];
      let nextTaskStats = [];
      let nextCategoryTasks = {};
      let nextMock = null;
      if (statsData && typeof statsData === 'object') {
        nextStats = Array.isArray(statsData.categories)
          ? statsData.categories
          : (Array.isArray(statsData) ? statsData : []);
        nextTaskStats = Array.isArray(statsData.tasks) ? statsData.tasks : [];
        nextCategoryTasks =
          statsData.category_tasks && typeof statsData.category_tasks === 'object' && !Array.isArray(statsData.category_tasks)
            ? statsData.category_tasks
            : {};
        nextMock = statsData.mock_summary || null;
        setStats(nextStats);
        setTaskStats(nextTaskStats);
        setCategoryTasks(nextCategoryTasks);
        setMockSummary(nextMock);
      }
      const nextYears = yearsData && Array.isArray(yearsData.years_data) ? yearsData.years_data : [];
      if (yearsData && Array.isArray(yearsData.years_data)) {
        setYears(nextYears);
      }
      if (catData && statsData && yearsData) {
        try {
          window.sessionStorage.setItem(
            cacheKey,
            JSON.stringify({
              catData,
              nextStats,
              taskStats: nextTaskStats,
              categoryTasks: nextCategoryTasks,
              nextMock,
              nextYears,
              savedAt: Date.now(),
            })
          );
        } catch {}
      }

      // Update live track badge counts from real fetched payloads
      setTrackCounts((prev) => {
        const updated = { ...prev };
        if (apiExamLevel === 'nl1') {
          const realNl1 =
            nextYears.reduce((sum, y) => sum + (y.total || 0), 0) ||
            nextStats.reduce((sum, s) => sum + (s.count || 0), 0);
          const mockNl1 = nextMock?.total_mock || 0;
          if (realNl1 + mockNl1 > 0) {
            updated.nl1 = realNl1 + mockNl1;
          }
        } else {
          const realClinical =
            nextYears.reduce((sum, y) => sum + (y.clinical_count || 0), 0) ||
            nextStats.filter((s) => s.category !== LAW_CATEGORY).reduce((sum, s) => sum + (s.count || 0), 0);
          const realLaw =
            nextYears.reduce((sum, y) => sum + (y.law_count || 0), 0) ||
            nextStats.filter((s) => s.category === LAW_CATEGORY).reduce((sum, s) => sum + (s.count || 0), 0);
          const sets = Array.isArray(nextMock?.sets) ? nextMock.sets : [];
          const mockClinical = sets.filter((s) => !s.is_law).reduce((sum, s) => sum + (s.count || 0), 0);
          const mockLaw = sets.filter((s) => s.is_law).reduce((sum, s) => sum + (s.count || 0), 0);
          if (realClinical + mockClinical > 0) {
            updated.nl2 = realClinical + mockClinical;
          }
          if (realLaw + mockLaw > 0) {
            updated.law = realLaw + mockLaw;
          }
        }
        try {
          window.sessionStorage.setItem('nl_track_counts_v1', JSON.stringify(updated));
        } catch {}
        return updated;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [apiExamLevel]);

  const requestExamExit = useCallback(
    (label, actionFn) => {
      if (currentView === 'exam' && questions.length > 0) {
        setPendingExamExit({ label, run: actionFn });
        return;
      }
      actionFn();
    },
    [currentView, questions.length]
  );

  const goHome = useCallback(() => {
    clearExamDrafts();
    setPersonalMenuOpen(false);
    setCurrentView('dashboard');
    setActiveDashboardTab('fullExam');
    setExamConfig(null);
    setExamMode('exam');
    setQuestions([]);
    setUserAnswers({});
    setStartTime(null);
    setExamDuration(null);
    setAnalysisData(null);
    setStudyHubInitialSpecialty(null);
  }, [clearExamDrafts, setCurrentView, setExamConfig, setExamMode, setQuestions, setUserAnswers, setStartTime, setExamDuration, setAnalysisData]);

  const handleSwitchTrack = useCallback(
    (nextTrack, targetTab = null, options = {}) => {
      if (!VALID_TRACKS.includes(nextTrack)) return;
      const trackNameMap = { nl1: 'NL 1', nl2: 'NL 2 คลินิก', law: 'NL กฎหมาย' };
      const runSwitch = () => {
        setPersonalMenuOpen(false);
        const resolvedTab = normalizeTabForTrack(nextTrack, targetTab || activeDashboardTab);
        setActiveTrack(nextTrack);
        setActiveDashboardTab(resolvedTab);
        if (!options.preserveSpecialty) {
          setStudyHubInitialSpecialty(null);
        }
        if (currentView !== 'dashboard') {
          clearExamDrafts();
          setCurrentView('dashboard');
          setExamConfig(null);
          setQuestions([]);
          setUserAnswers({});
          setAnalysisData(null);
        }
      };

      if (currentView === 'exam' && questions.length > 0) {
        requestExamExit(`สลับไปสนามสอบ ${trackNameMap[nextTrack]}`, runSwitch);
        return;
      }
      runSwitch();
    },
    [
      activeDashboardTab,
      currentView,
      questions.length,
      requestExamExit,
      clearExamDrafts,
      setCurrentView,
      setExamConfig,
      setQuestions,
      setUserAnswers,
      setAnalysisData,
    ]
  );

  // Listen to browser hashchange (back/forward or pasted deep-link)
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseTrackHash();
      if (!parsed) return;
      if (parsed.track !== activeTrack || parsed.section !== activeDashboardTab || currentView !== 'dashboard') {
        handleSwitchTrack(parsed.track, parsed.section);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [activeTrack, activeDashboardTab, currentView, handleSwitchTrack]);

  const handleNavigateSection = useCallback(
    (sectionId, requireAuth = false) => {
      setPersonalMenuOpen(false);
      if (requireAuth && !user) {
        setIsAuthModalOpen(true);
        return;
      }
      if (sectionId === 'admin' && user?.role !== 'admin') {
        return;
      }
      requestExamExit('เปลี่ยนหน้า', () => {
        const safeTab = normalizeTabForTrack(activeTrack, sectionId);
        setCurrentView('dashboard');
        setActiveDashboardTab(safeTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    },
    [activeTrack, requestExamExit, setCurrentView, user]
  );

  const openStudyHubForCategory = useCallback(
    (category) => {
      if (category === LAW_CATEGORY) {
        handleSwitchTrack('law', 'study_hub');
        return;
      }
      setStudyHubInitialSpecialty(category || null);
      handleSwitchTrack('nl2', 'study_hub', { preserveSpecialty: true });
    },
    [handleSwitchTrack]
  );

  const startExam = async (config) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    const isExam = config.mode === 'exam' || config.examType === 'exam';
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
          pendingConfig: config,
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
          pendingConfig: config,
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
          category: LAW_CATEGORY,
          task: '',
          count: 30,
          year: '2570',
          mode: 'practice',
          ordered: true,
          part: 'law',
        },
      });
      return;
    }

    // Track-aware defaults while respecting explicit overrides
    const level = config.exam_level || apiExamLevel;
    const isClinicalPart = Boolean(
      config.part && ['1', '2', '3', '4', 'day1', 'day2'].includes(String(config.part))
    );
    const isExplicitLaw =
      config.part === 'law' ||
      config.category === LAW_CATEGORY ||
      config.exam_origin === 'dsat_mock' ||
      Boolean(config.source_exam && /law|กฎหมาย|dsat|mock test 70/i.test(String(config.source_exam)));

    let effectiveCategory = config.category || '';
    let effectiveClinicalOnly = config.clinical_only;

    if (
      activeTrack === 'law' &&
      level === 'nl2' &&
      !effectiveCategory &&
      !isClinicalPart &&
      !config.clinical_only &&
      !config.questions
    ) {
      effectiveCategory = LAW_CATEGORY;
    } else if (
      activeTrack === 'nl2' &&
      level === 'nl2' &&
      !effectiveCategory &&
      !isExplicitLaw &&
      effectiveClinicalOnly === undefined &&
      !config.questions
    ) {
      effectiveClinicalOnly = true;
    }

    const resolvedConfig = {
      ...config,
      exam_level: level,
      ...(effectiveCategory ? { category: effectiveCategory } : {}),
      ...(effectiveClinicalOnly ? { clinical_only: true } : {}),
    };

    clearExamDrafts();
    setPersonalMenuOpen(false);
    setExamConfig(resolvedConfig);
    setExamMode(resolvedConfig.examType || resolvedConfig.mode || 'exam');
    setUserAnswers({});
    setExamDuration(null);
    setAnalysisData(null);
    setStartTime(Date.now());

    setIsLoadingExam(true);
    try {
      let timeLimit = null;

      if (isExam) {
        if (resolvedConfig.part && ['1', '2', '3', '4'].includes(String(resolvedConfig.part))) {
          timeLimit = 105 * 60 * 1000; // 1 hr 45 min = 105 minutes (75 questions)
        } else if (resolvedConfig.part === 'day1' || resolvedConfig.part === 'day2') {
          timeLimit = 210 * 60 * 1000; // 3 hr 30 min = 210 minutes (150 questions)
        } else if (resolvedConfig.part === 'law' || resolvedConfig.category === LAW_CATEGORY) {
          // Real exam duration: 60 minutes for 30Q (scales cleanly for 90Q DSAT Marathon)
          timeLimit =
            resolvedConfig.count && resolvedConfig.count > 45
              ? Math.round(resolvedConfig.count * 1.5 * 60 * 1000)
              : 60 * 60 * 1000;
        } else if (resolvedConfig.clinical_only && (!resolvedConfig.count || resolvedConfig.count >= 250)) {
          timeLimit = 420 * 60 * 1000; // 7 hr (300 questions full exam)
        } else if (resolvedConfig.count) {
          timeLimit = Math.round(resolvedConfig.count * 1.4 * 60 * 1000);
        }
      }

      if (resolvedConfig.questions) {
        setQuestions(resolvedConfig.questions);
        setExamConfig({ ...resolvedConfig, timeLimit });
        setCurrentView('exam');
      } else {
        let url =
          `${API_BASE}/api/exam/random?n=` +
          resolvedConfig.count +
          '&exam_level=' +
          encodeURIComponent(level);
        if (resolvedConfig.category) url += '&category=' + encodeURIComponent(resolvedConfig.category);
        if (resolvedConfig.task) url += '&task=' + encodeURIComponent(resolvedConfig.task);
        if (resolvedConfig.must_know_topic) {
          url += '&must_know_topic=' + encodeURIComponent(resolvedConfig.must_know_topic);
        }
        if (resolvedConfig.year) url += '&year=' + encodeURIComponent(resolvedConfig.year);
        if (resolvedConfig.part) url += '&part=' + encodeURIComponent(resolvedConfig.part);
        if (resolvedConfig.source_exam) url += '&source_exam=' + encodeURIComponent(resolvedConfig.source_exam);
        if (resolvedConfig.exam_origin) url += '&exam_origin=' + encodeURIComponent(resolvedConfig.exam_origin);
        if (resolvedConfig.include_mock) url += '&include_mock=true';
        if (resolvedConfig.ordered) url += '&ordered=true';
        if (resolvedConfig.clinical_only) url += '&clinical_only=true';

        url += (url.includes('?') ? '&' : '?') + '_t=' + Date.now();
        const res = await fetch(url, {
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            Pragma: 'no-cache',
            Expires: '0',
          },
        });
        if (res.status === 403 || !res.ok) {
          if (resolvedConfig.year === '2570' || resolvedConfig.year === 2570 || resolvedConfig.targetExamId === 'mock-law-2570') {
            setScheduledModalData({
              examTitle: 'ศ.ป.ท. Mock Exam 2570: กฎหมายและจรรยาบรรณวิชาชีพ',
              dateText: 'วันเสาร์ที่ 26 กันยายน 2569',
              timeText: '13:00 – 14:00 น. (60 นาที)',
              timeLeft: calculateTimeRemaining('2026-09-26T13:00:00+07:00'),
              pendingConfig: null,
            });
            return;
          }
          const errData = await res.json().catch(() => ({}));
          alert(errData.detail || 'เกิดข้อผิดพลาดในการโหลดข้อสอบ');
          return;
        }

        const data = await res.json();

        if (!data || !Array.isArray(data) || data.length === 0) {
          if (resolvedConfig.year === '2570' || resolvedConfig.year === 2570 || resolvedConfig.targetExamId === 'mock-law-2570') {
            setScheduledModalData({
              examTitle: 'ศ.ป.ท. Mock Exam 2570: กฎหมายและจรรยาบรรณวิชาชีพ',
              dateText: 'วันเสาร์ที่ 26 กันยายน 2569',
              timeText: '13:00 – 14:00 น. (60 นาที)',
              timeLeft: calculateTimeRemaining('2026-09-26T13:00:00+07:00'),
              pendingConfig: null,
            });
            return;
          }
          let msg = 'ไม่พบข้อสอบที่ตรงตามเงื่อนไขที่เลือก';
          if (resolvedConfig.category && resolvedConfig.year) {
            msg += `\n(สำหรับปี พ.ศ. ${resolvedConfig.year} อาจไม่มีข้อสอบในหมวด "${resolvedConfig.category}")`;
          } else if (resolvedConfig.year) {
            msg += `\n(สำหรับปี พ.ศ. ${resolvedConfig.year})`;
          }
          alert(msg);
          return;
        }

        setQuestions(data);
        setExamConfig({ ...resolvedConfig, timeLimit });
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

    // Fire /api/analysis immediately so score & explanations render without waiting for DB persistence
    const analysisPromise = (async () => {
      try {
        const res = await authFetch(`${API_BASE}/api/analysis`, {
          method: 'POST',
          body: JSON.stringify({
            question_ids: questions.map((q) => q.id),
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
    })();

    // Persist history & SM-2 concurrently in the background (with 1 silent retry on transient failure)
    if (user && token) {
      let correctCount = 0;
      const mappedAnswers = questions.map((q) => {
        const is_correct = q.correct_answer && answers[q.id] === q.correct_answer;
        if (is_correct) correctCount += 1;
        return {
          question_id: q.id,
          selected_choice: answers[q.id] || null,
          is_correct: !!is_correct,
          time_spent_seconds: questionTimes[q.id] != null ? Math.round(questionTimes[q.id] / 1000) : null,
          confidence: confidenceMap[q.id] || null,
        };
      });
      const sessionBody = JSON.stringify({
        start_time: Math.floor((Date.now() - duration) / 1000),
        end_time: Math.floor(Date.now() / 1000),
        exam_type: examMode,
        score: correctCount,
        total_questions: questions.length,
        time_limit_seconds: timeLimitSec,
        time_spent_seconds: durationSec,
        exam_level: examConfig?.exam_level || apiExamLevel,
        answers: mappedAnswers,
      });

      (async () => {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            const res = await authFetch(`${API_BASE}/api/tracking/session`, {
              method: 'POST',
              body: sessionBody,
            });
            if (res.ok || (res.status < 500 && res.status !== 429)) break;
          } catch (err) {
            if (attempt === 1) console.error('Failed to save session history', err);
          }
          if (attempt === 0) await new Promise((r) => setTimeout(r, 800));
        }
      })();
    }

    await analysisPromise;
  };

  const userInitial = useMemo(() => {
    if (!user) return '';
    return (user.display_name || user.username || 'U')
      .replace(/^(นทพ\.|ทพ\.|ทพญ\.)\s*/i, '')
      .trim()
      .charAt(0)
      .toUpperCase();
  }, [user]);

  const scheduleDesktopText = useMemo(() => {
    if (nextExam && nextExamTimeLeft && !nextExamTimeLeft.isPassed) {
      if (nextExamTimeLeft.isInProgress) {
        return `กำลังสอบ ${nextExam.shortLabel || nextExam.series}`;
      }
      return `${nextExam.shortLabel || nextExam.series} · ${nextExamTimeLeft.days} วัน`;
    }
    return 'กำหนดสอบ';
  }, [nextExam, nextExamTimeLeft]);

  const scheduleMobileText = useMemo(() => {
    if (nextExam && nextExamTimeLeft && !nextExamTimeLeft.isPassed) {
      return nextExamTimeLeft.isInProgress ? 'กำลังสอบ' : `${nextExamTimeLeft.days} วัน`;
    }
    return '';
  }, [nextExam, nextExamTimeLeft]);

  const renderTrackPill = (ariaLabel) => (
    <div className="oa-track-pill" role="tablist" aria-label={ariaLabel}>
      {TRACK_PILL_ITEMS.map((item) => {
        const isActive = activeTrack === item.id;
        const count = trackCounts[item.id];
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            data-t={item.id}
            title={item.title}
            className={`oa-track-btn ${isActive ? 'active' : ''}`}
            onClick={() => handleSwitchTrack(item.id)}
          >
            <span className={`oa-dot oa-dot-${item.id}`} aria-hidden="true" />
            <span>{item.label}</span>
            <span className="oa-track-count">{count.toLocaleString()}</span>
          </button>
        );
      })}
    </div>
  );

  const isPersonalTabActive = ['mystats', 'bookmarks', 'leaderboard', 'myreports', 'admin'].includes(
    activeDashboardTab
  );

  const mobileThirdTab =
    activeTrack === 'nl1'
      ? { id: 'tos_analytics', label: 'TOS', Icon: BarChart3 }
      : activeTrack === 'nl2'
        ? { id: 'study_hub', label: 'คลังเรียน', Icon: BookOpen }
        : { id: 'study_hub', label: 'สรุปกฎหมาย', Icon: Scale };
  const ThirdTabIcon = mobileThirdTab.Icon;

  return (
    <>
      {/* ── Option A: Slim 60px Sticky Header + 3-Segment Track Switcher ── */}
      <header className={`oa-header ${currentView === 'exam' ? 'is-exam-mode' : ''}`}>
        <div className="oa-header-inner">
          <button
            type="button"
            className="oa-brand"
            onClick={() => requestExamExit('กลับหน้าหลัก', goHome)}
            aria-label="กลับหน้าหลัก NL Dental Treasury"
          >
            <span className="oa-brand-emblem" aria-hidden="true">
              <svg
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
            </span>
            <span className="oa-brand-name">NL Dental</span>
          </button>

          {currentView !== 'exam' && (
            <div className="oa-desktop-track-wrap">
              {renderTrackPill('สลับสนามสอบ NL 1, NL 2 หรือ กฎหมาย')}
            </div>
          )}

          <div className="oa-header-utils">
            {currentView === 'exam' && (
              <button
                type="button"
                className="oa-btn-danger"
                onClick={() => requestExamExit('ออกจากห้องสอบ', goHome)}
              >
                <XCircle size={15} />
                <span>ออกห้องสอบ</span>
              </button>
            )}

            {currentView !== 'exam' && (
              <button
                type="button"
                className={`oa-util-btn ${currentView === 'dashboard' && activeDashboardTab === 'search' ? 'active' : ''}`}
                onClick={() => handleNavigateSection('search')}
                aria-label="ค้นหาข้อสอบ (⌘K)"
                title="ค้นหาข้อสอบ (⌘K)"
              >
                <Search size={16} aria-hidden="true" />
                <span className="oa-desktop-only oa-desktop-label-lg">ค้นหา</span>
                <span className="oa-kbd oa-desktop-only">⌘K</span>
              </button>
            )}

            <button
              type="button"
              className="oa-util-btn oa-tabular"
              onClick={() => {
                setPersonalMenuOpen(false);
                setIsScheduleModalOpen(true);
              }}
              aria-label="กำหนดการสอบ ศ.ป.ท."
              title="ดูตารางสอบทางการและประกาศ ศ.ป.ท."
            >
              <Calendar size={16} aria-hidden="true" />
              <span className="oa-desktop-only">{scheduleDesktopText}</span>
              {scheduleMobileText && (
                <span className="oa-personal-mobile-only" style={{ fontSize: '12px', fontWeight: 600 }}>
                  {scheduleMobileText}
                </span>
              )}
            </button>

            <button
              type="button"
              className="oa-util-btn oa-util-icon-btn oa-desktop-only"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}
              title={theme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง (Light Mode)' : 'เปลี่ยนเป็นโหมดมืด (Dark Mode)'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {currentView !== 'exam' && (
              <div className="oa-personal-anchor" ref={personalMenuRef}>
                <button
                  type="button"
                  className={`oa-util-btn ${personalMenuOpen || isPersonalTabActive ? 'active' : ''}`}
                  onClick={() => setPersonalMenuOpen((prev) => !prev)}
                  aria-expanded={personalMenuOpen}
                  aria-haspopup="menu"
                  aria-label="คลังส่วนตัวและบัญชี"
                >
                  {user ? (
                    <span className="oa-avatar" aria-hidden="true">
                      {userInitial}
                    </span>
                  ) : (
                    <UserIcon size={16} aria-hidden="true" />
                  )}
                  <span className="oa-desktop-only">คลังส่วนตัว</span>
                  <ChevronDown size={14} className="oa-desktop-only" aria-hidden="true" />
                </button>

                {personalMenuOpen && (
                  <>
                    <div
                      className="oa-personal-backdrop"
                      onClick={() => setPersonalMenuOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="oa-personal-menu" role="menu" aria-label="เมนูคลังส่วนตัว">
                      <div className="oa-personal-head">
                        {user ? (
                          <>
                            <div className="oa-personal-name">{user.display_name || user.username}</div>
                            <div className="oa-personal-meta">
                              {user.role === 'admin' ? 'ผู้ดูแลระบบ · NL Dental' : 'สมาชิก NL Dental Treasury'}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="oa-personal-name">คลังส่วนตัว NL Dental</div>
                            <div className="oa-personal-meta">เข้าสู่ระบบเพื่อบันทึกสถิติและบุ๊กมาร์ก</div>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        role="menuitem"
                        className={`oa-personal-item ${activeDashboardTab === 'mystats' ? 'active' : ''}`}
                        onClick={() => handleNavigateSection('mystats', true)}
                      >
                        <span className="oa-personal-item-left">
                          <BarChart3 size={16} aria-hidden="true" />
                          <span>สถิติของฉัน</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        className={`oa-personal-item ${activeDashboardTab === 'bookmarks' ? 'active' : ''}`}
                        onClick={() => handleNavigateSection('bookmarks', true)}
                      >
                        <span className="oa-personal-item-left">
                          <Bookmark size={16} aria-hidden="true" />
                          <span>บุ๊กมาร์ก &amp; โน้ต</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        className={`oa-personal-item ${activeDashboardTab === 'leaderboard' ? 'active' : ''}`}
                        onClick={() => handleNavigateSection('leaderboard')}
                      >
                        <span className="oa-personal-item-left">
                          <Trophy size={16} aria-hidden="true" />
                          <span>ตารางอันดับ</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        className={`oa-personal-item ${activeDashboardTab === 'myreports' ? 'active' : ''}`}
                        onClick={() => handleNavigateSection('myreports', true)}
                      >
                        <span className="oa-personal-item-left">
                          <Flag size={16} aria-hidden="true" />
                          <span>รายงานปัญหา</span>
                        </span>
                      </button>

                      <hr className="oa-personal-sep" />

                      <button
                        type="button"
                        role="menuitem"
                        className="oa-personal-item oa-personal-mobile-only"
                        onClick={() => {
                          toggleTheme();
                          setPersonalMenuOpen(false);
                        }}
                      >
                        <span className="oa-personal-item-left">
                          {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
                          <span>{theme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}</span>
                        </span>
                      </button>

                      {user ? (
                        <>
                          <button
                            type="button"
                            role="menuitem"
                            className="oa-personal-item"
                            onClick={() => {
                              setPersonalMenuOpen(false);
                              setAccountModalState({ open: true, tab: 'profile' });
                            }}
                          >
                            <span className="oa-personal-item-left">
                              <SlidersHorizontal size={16} aria-hidden="true" />
                              <span>บัญชี &amp; 2FA</span>
                            </span>
                          </button>

                          {user.role === 'admin' && (
                            <button
                              type="button"
                              role="menuitem"
                              className={`oa-personal-item ${activeDashboardTab === 'admin' ? 'active' : ''}`}
                              onClick={() => handleNavigateSection('admin', true)}
                            >
                              <span className="oa-personal-item-left">
                                <Shield size={16} aria-hidden="true" />
                                <span>ผู้ดูแลระบบ</span>
                              </span>
                              <span className="oa-badge oa-badge-warn">Admin</span>
                            </button>
                          )}

                          <button
                            type="button"
                            role="menuitem"
                            className="oa-personal-item is-danger"
                            onClick={() => {
                              setPersonalMenuOpen(false);
                              logout();
                            }}
                          >
                            <span className="oa-personal-item-left">
                              <LogOut size={16} aria-hidden="true" />
                              <span>ออกจากระบบ</span>
                            </span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          role="menuitem"
                          className="oa-personal-item active"
                          onClick={() => {
                            setPersonalMenuOpen(false);
                            setIsAuthModalOpen(true);
                          }}
                        >
                          <span className="oa-personal-item-left">
                            <LogIn size={16} aria-hidden="true" />
                            <span>เข้าสู่ระบบ / สมัครสมาชิก</span>
                          </span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Sticky 3-Segment Track Row (<768px, hidden during active exam) */}
        {currentView !== 'exam' && (
          <div className="oa-mobile-track-row">
            {renderTrackPill('สลับสนามสอบบนมือถือ')}
          </div>
        )}

        <div className="oa-scroll-progress" ref={scrollBarRef} aria-hidden="true" />
      </header>

      {/* ── Modals ────────────────────────────────── */}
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
            onClose={() => setAccountModalState((prev) => ({ ...prev, open: false }))}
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
            onOpenLawHub={() => {
              setIsScheduleModalOpen(false);
              handleSwitchTrack('law', 'study_hub');
            }}
          />
        </Suspense>
      )}

      <ScheduledExamModal
        data={scheduledModalData}
        onClose={() => setScheduledModalData(null)}
        onOpenLawHub={() => {
          setScheduledModalData(null);
          handleSwitchTrack('law', 'study_hub');
        }}
      />

      {/* ── Main Content ───────────────────────────── */}
      <main className={currentView === 'dashboard' ? 'oa-main' : 'container'}>
        {currentView === 'dashboard' && (
          <Dashboard
            activeTrack={activeTrack}
            onSwitchTrack={handleSwitchTrack}
            examLevel={apiExamLevel}
            onSwitchExamLevel={handleSwitchTrack}
            categories={categories}
            stats={stats}
            taskStats={taskStats}
            categoryTasks={categoryTasks}
            mockSummary={mockSummary}
            years={years}
            activeTab={activeDashboardTab}
            onTabChange={(tab) => setActiveDashboardTab(normalizeTabForTrack(activeTrack, tab))}
            onStart={startExam}
            onOpenLawHub={() => handleSwitchTrack('law', 'study_hub')}
            onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
            onOpenAccountModal={(tab = 'profile') => setAccountModalState({ open: true, tab })}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            presenceStats={presenceStats}
            studyHubInitialSpecialty={studyHubInitialSpecialty}
            onClearInitialSpecialty={() => setStudyHubInitialSpecialty(null)}
          />
        )}

        {currentView === 'exam' && questions.length > 0 && (
          <Suspense
            fallback={
              <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                กำลังเตรียมห้องสอบ...
              </div>
            }
          >
            <ExamSession
              questions={questions}
              mode={examConfig?.mode}
              config={examConfig}
              startTime={startTime}
              onFinish={finishExam}
              onPracticeTopic={startExam}
            />
          </Suspense>
        )}

        {currentView === 'exam' && questions.length === 0 && (
          <div className="glass-panel animate-fade-in" style={{ padding: '3rem', textAlign: 'center', marginTop: '2rem' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: 'var(--oa-status-warn-tint)',
                border: '1px solid var(--oa-law-border)',
                marginBottom: '1rem',
              }}
            >
              <AlertCircle size={28} style={{ color: 'var(--oa-status-warn)' }} />
            </div>
            <h2 style={{ marginBottom: '0.5rem' }}>ไม่พบข้อสอบตามเงื่อนไขที่เลือก</h2>
            <p style={{ color: 'var(--oa-text-muted)', marginBottom: '1.5rem' }}>
              ไม่พบข้อสอบที่ตรงกับตัวกรองที่คุณเลือก กรุณากลับไปเลือกชุดข้อสอบใหม่อีกครั้ง
            </p>
            <button type="button" className="oa-btn-primary" onClick={goHome}>
              กลับสู่หน้าหลัก
            </button>
          </div>
        )}

        {isLoadingExam && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(10, 15, 29, 0.82)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
            }}
          >
            <div
              style={{
                width: '46px',
                height: '46px',
                marginBottom: '1.25rem',
                border: '3px solid rgba(255,255,255,0.15)',
                borderTopColor: 'var(--oa-track-ink)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#fff' }}>กำลังจัดเตรียมชุดข้อสอบ...</h3>
            <p style={{ margin: '0.5rem 0 0', color: '#cbd5e1', fontSize: '0.85rem' }}>
              ดึงคำถามและตัวเลือกจากคลังข้อสอบ กรุณารอสักครู่
            </p>
          </div>
        )}

        {currentView === 'result' && (
          <Suspense
            fallback={
              <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                กำลังสรุปผลสอบ...
              </div>
            }
          >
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
                  className="oa-btn-primary"
                  onClick={() => setPendingExamExit(null)}
                >
                  ทำข้อสอบต่อ
                </button>
                <button
                  type="button"
                  className="oa-btn-danger"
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

        {/* Quiet Single Community Presence Footer (No Hero duplication) */}
        {currentView !== 'exam' && (
          <footer className="oa-footer oa-tabular" aria-label="สถานะผู้ใช้งานและสมาชิก">
            <div className="oa-footer-live">
              <span className="oa-dot oa-dot-pass" aria-hidden="true" />
              <span>
                ออนไลน์ตอนนี้{' '}
                <strong>{presenceStats.online_count !== null ? presenceStats.online_count.toLocaleString() : '—'}</strong>{' '}
                คน
              </span>
              <span aria-hidden="true">·</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Users size={13} aria-hidden="true" />
                สมาชิกในระบบ{' '}
                <strong>
                  {presenceStats.registered_members !== null ? presenceStats.registered_members.toLocaleString() : '—'}
                </strong>{' '}
                คน
              </span>
            </div>
            <div>NL Dental Treasury · NL 1 · NL 2 คลินิก · NL กฎหมาย</div>
          </footer>
        )}
      </main>

      {/* ── Option A Mobile Fixed Bottom Navigation (<768px, hidden during active exam) ── */}
      {currentView !== 'exam' && (
        <nav className="oa-bottom-nav" aria-label="เมนูนำทางหลักบนมือถือ">
          <button
            type="button"
            className={`oa-bottom-nav-btn ${currentView === 'dashboard' && activeDashboardTab === 'fullExam' && !personalMenuOpen ? 'active' : ''}`}
            onClick={() => handleNavigateSection('fullExam')}
          >
            <FileText size={19} aria-hidden="true" />
            <span>ข้อสอบ</span>
          </button>

          <button
            type="button"
            className={`oa-bottom-nav-btn ${currentView === 'dashboard' && (activeDashboardTab === 'practice' || activeDashboardTab === 'custom') && !personalMenuOpen ? 'active' : ''}`}
            onClick={() => handleNavigateSection('practice')}
          >
            <Layers size={19} aria-hidden="true" />
            <span>{activeTrack === 'law' ? 'ฝึกหมวด' : 'ฝึกวิชา'}</span>
          </button>

          <button
            type="button"
            className={`oa-bottom-nav-btn ${currentView === 'dashboard' && activeDashboardTab === mobileThirdTab.id && !personalMenuOpen ? 'active' : ''}`}
            onClick={() => handleNavigateSection(mobileThirdTab.id)}
          >
            <ThirdTabIcon size={19} aria-hidden="true" />
            <span>{mobileThirdTab.label}</span>
          </button>

          <button
            ref={mobilePersonalBtnRef}
            type="button"
            className={`oa-bottom-nav-btn ${personalMenuOpen || isPersonalTabActive ? 'active' : ''}`}
            onClick={() => setPersonalMenuOpen((prev) => !prev)}
            aria-expanded={personalMenuOpen}
          >
            <UserIcon size={19} aria-hidden="true" />
            <span>ส่วนตัว</span>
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
