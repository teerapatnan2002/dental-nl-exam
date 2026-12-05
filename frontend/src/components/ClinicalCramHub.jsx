import React, { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  Clock,
  AlertTriangle,
  Flame,
  Search,
  CheckCircle2,
  Check,
  RotateCcw,
  BookOpen,
  Play,
  Rocket,
  Filter,
  Sparkles,
  EyeOff,
  Eye,
  Compass,
  ChevronRight,
  Brain,
  RotateCw,
  ChevronLeft,
  Shuffle,
} from 'lucide-react';
import {
  CRAM_SPECIALTIES,
  GOLDEN_NUMBERS,
  CLINICAL_TRAPS,
  GUIDELINE_UPDATES_2026,
} from '../data/clinicalCramData';
import { CLINICAL_CONCEPT_MAPS } from '../data/clinicalConceptMaps';
import { CLINICAL_CRAM_FLASHCARDS } from '../data/clinicalCramFlashcards';

const REVIEW_STORAGE_KEY = 'nl_clinical_cram_reviewed_v1';
const FLASHCARD_MASTERY_KEY = 'nl_clinical_cram_flashcards_mastered_v1';

const SPEC_CONTRAST_STYLE = {
  'วิทยาเอ็นโดดอนต์': { ink: 'var(--ink-rose)', fill: '#be123c' },
  'ปริทันตวิทยา': { ink: 'var(--ink-emerald)', fill: '#047857' },
  'ศัลยศาสตร์ช่องปาก': { ink: 'var(--ink-amber)', fill: '#b45309' },
  'วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก': { ink: 'var(--ink-teal)', fill: '#0f766e' },
  'ทันตกรรมประดิษฐ์': { ink: 'var(--ink-sky)', fill: '#0369a1' },
  'ทันตกรรมบูรณะ/หัตถการ': { ink: 'var(--ink-indigo)', fill: '#1d4ed8' },
  'ทันตกรรมสำหรับเด็ก': { ink: 'var(--ink-sky)', fill: '#0369a1' },
  'ทันตกรรมจัดฟัน': { ink: 'var(--ink-amber)', fill: '#b45309' },
  'ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า': { ink: 'var(--ink-teal)', fill: '#0f766e' },
  'ทันตกรรมชุมชน': { ink: 'var(--ink-emerald)', fill: '#047857' },
};

function getSpecTone(specId, fallback = '#1d4ed8') {
  return SPEC_CONTRAST_STYLE[specId] || { ink: 'var(--ink-indigo)', fill: fallback };
}

export default function ClinicalCramHub({
  onStartExam,
  onOpenTopic = null,
  initialSpecialty = 'all',
}) {
  const validSpecIds = useMemo(
    () => new Set(CRAM_SPECIALTIES.map((s) => s.id)),
    []
  );

  const [activeSubTab, setActiveSubTab] = useState('cheat_sheet');
  const [selectedSpecialty, setSelectedSpecialty] = useState(() =>
    initialSpecialty && validSpecIds.has(initialSpecialty) ? initialSpecialty : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [hideReviewed, setHideReviewed] = useState(false);

  const [reviewedIds, setReviewedIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem(REVIEW_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [masteredCardIds, setMasteredCardIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem(FLASHCARD_MASTERY_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [hideMasteredCards, setHideMasteredCards] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviewedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviewedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FLASHCARD_MASTERY_KEY, JSON.stringify(masteredCardIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [masteredCardIds]);

  const reviewedSet = useMemo(() => new Set(reviewedIds), [reviewedIds]);

  const specialtyMap = useMemo(() => {
    const map = {};
    for (const spec of CRAM_SPECIALTIES) {
      map[spec.id] = spec;
    }
    return map;
  }, []);

  const toggleReviewed = (itemId) => {
    setReviewedIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const resetReviewed = () => {
    setReviewedIds([]);
    setHideReviewed(false);
  };

  const totalTrackable = GOLDEN_NUMBERS.length + CLINICAL_TRAPS.length;
  const validTrackableIds = useMemo(() => {
    const set = new Set();
    for (const item of GOLDEN_NUMBERS) set.add(item.id);
    for (const item of CLINICAL_TRAPS) set.add(item.id);
    return set;
  }, []);

  const reviewedCount = useMemo(
    () => reviewedIds.filter((id) => validTrackableIds.has(id)).length,
    [reviewedIds, validTrackableIds]
  );
  const progressPct = totalTrackable > 0 ? Math.round((reviewedCount / totalTrackable) * 100) : 0;

  const queryLower = searchQuery.trim().toLowerCase();

  const filteredNumbers = useMemo(() => {
    return GOLDEN_NUMBERS.filter((item) => {
      if (selectedSpecialty !== 'all' && item.specialty !== selectedSpecialty) return false;
      if (hideReviewed && reviewedSet.has(item.id)) return false;
      if (queryLower) {
        const spec = specialtyMap[item.specialty];
        const haystack = `${item.num} ${item.label} ${item.source} ${item.note} ${spec?.shortName || ''} ${spec?.label || ''}`.toLowerCase();
        if (!haystack.includes(queryLower)) return false;
      }
      return true;
    });
  }, [selectedSpecialty, hideReviewed, reviewedSet, queryLower, specialtyMap]);

  const filteredTraps = useMemo(() => {
    return CLINICAL_TRAPS.filter((item) => {
      if (selectedSpecialty !== 'all' && item.specialty !== selectedSpecialty) return false;
      if (hideReviewed && reviewedSet.has(item.id)) return false;
      if (queryLower) {
        const spec = specialtyMap[item.specialty];
        const haystack = `${item.title} ${item.trap} ${item.truth} ${item.source} ${spec?.shortName || ''} ${spec?.label || ''}`.toLowerCase();
        if (!haystack.includes(queryLower)) return false;
      }
      return true;
    });
  }, [selectedSpecialty, hideReviewed, reviewedSet, queryLower, specialtyMap]);

  const filteredUpdates = useMemo(() => {
    return GUIDELINE_UPDATES_2026.filter((item) => {
      if (selectedSpecialty !== 'all' && item.specialty !== selectedSpecialty) return false;
      if (queryLower) {
        const spec = specialtyMap[item.specialty];
        const haystack = `${item.title} ${item.badge} ${item.summary} ${item.keyChange} ${spec?.shortName || ''} ${spec?.label || ''}`.toLowerCase();
        if (!haystack.includes(queryLower)) return false;
      }
      return true;
    });
  }, [selectedSpecialty, queryLower, specialtyMap]);

  const filteredConceptMaps = useMemo(() => {
    return CLINICAL_CONCEPT_MAPS.filter((cat) => {
      if (selectedSpecialty !== 'all' && cat.specialty !== selectedSpecialty) return false;
      if (queryLower) {
        const branchText = cat.branches
          .map((b) => `${b.topic} ${b.points.join(' ')}`)
          .join(' ');
        const haystack = `${cat.title} ${cat.shortName} ${cat.specialty} ${branchText}`.toLowerCase();
        if (!haystack.includes(queryLower)) return false;
      }
      return true;
    });
  }, [selectedSpecialty, queryLower]);

  const masteredCardSet = useMemo(() => new Set(masteredCardIds), [masteredCardIds]);

  const validFlashcardIds = useMemo(
    () => new Set(CLINICAL_CRAM_FLASHCARDS.map((c) => c.id)),
    []
  );
  const masteredCardCount = useMemo(
    () => masteredCardIds.filter((id) => validFlashcardIds.has(id)).length,
    [masteredCardIds, validFlashcardIds]
  );
  const flashcardProgressPct =
    CLINICAL_CRAM_FLASHCARDS.length > 0
      ? Math.round((masteredCardCount / CLINICAL_CRAM_FLASHCARDS.length) * 100)
      : 0;

  const filteredFlashcards = useMemo(() => {
    return CLINICAL_CRAM_FLASHCARDS.filter((card) => {
      if (selectedSpecialty !== 'all' && card.specialty !== selectedSpecialty) return false;
      if (hideMasteredCards && masteredCardSet.has(card.id)) return false;
      if (queryLower) {
        const haystack = `${card.question} ${card.answer} ${card.reference} ${card.trap} ${card.shortName} ${card.specialty}`.toLowerCase();
        if (!haystack.includes(queryLower)) return false;
      }
      return true;
    });
  }, [selectedSpecialty, hideMasteredCards, masteredCardSet, queryLower]);

  const flashcardCountsBySpec = useMemo(() => {
    const counts = { all: CLINICAL_CRAM_FLASHCARDS.length };
    for (const s of CRAM_SPECIALTIES) counts[s.id] = 0;
    for (const c of CLINICAL_CRAM_FLASHCARDS) counts[c.specialty] = (counts[c.specialty] || 0) + 1;
    return counts;
  }, []);

  const safeCardIndex =
    filteredFlashcards.length > 0 ? Math.min(cardIndex, filteredFlashcards.length - 1) : 0;
  const currentCard = filteredFlashcards[safeCardIndex] || null;

  const handleNextCard = () => {
    if (filteredFlashcards.length <= 1) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % filteredFlashcards.length);
  };

  const handlePrevCard = () => {
    if (filteredFlashcards.length <= 1) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + filteredFlashcards.length) % filteredFlashcards.length);
  };

  const handleShuffleCard = () => {
    if (filteredFlashcards.length <= 1) return;
    setIsFlipped(false);
    let rand = Math.floor(Math.random() * filteredFlashcards.length);
    if (rand === safeCardIndex) {
      rand = (rand + 1) % filteredFlashcards.length;
    }
    setCardIndex(rand);
  };

  const toggleCardMastery = (cardId) => {
    setMasteredCardIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const resetMasteredCards = () => {
    setMasteredCardIds([]);
    setHideMasteredCards(false);
    setCardIndex(0);
    setIsFlipped(false);
  };

  useEffect(() => {
    if (activeSubTab !== 'flashcards') return undefined;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.code === 'ArrowRight' && filteredFlashcards.length > 1) {
        e.preventDefault();
        setIsFlipped(false);
        setCardIndex((prev) => (prev + 1) % filteredFlashcards.length);
      } else if (e.code === 'ArrowLeft' && filteredFlashcards.length > 1) {
        e.preventDefault();
        setIsFlipped(false);
        setCardIndex((prev) => (prev - 1 + filteredFlashcards.length) % filteredFlashcards.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSubTab, filteredFlashcards.length]);

  const specialtyCounts = useMemo(() => {
    const counts = { all: GOLDEN_NUMBERS.length + CLINICAL_TRAPS.length };
    for (const s of CRAM_SPECIALTIES) counts[s.id] = 0;
    for (const n of GOLDEN_NUMBERS) counts[n.specialty] = (counts[n.specialty] || 0) + 1;
    for (const t of CLINICAL_TRAPS) counts[t.specialty] = (counts[t.specialty] || 0) + 1;
    return counts;
  }, []);

  const specialtyBreakdowns = useMemo(() => {
    const map = {};
    for (const s of CRAM_SPECIALTIES) {
      map[s.id] = { nums: 0, traps: 0, updates: 0 };
    }
    for (const n of GOLDEN_NUMBERS) {
      if (map[n.specialty]) map[n.specialty].nums += 1;
    }
    for (const t of CLINICAL_TRAPS) {
      if (map[t.specialty]) map[t.specialty].traps += 1;
    }
    for (const u of GUIDELINE_UPDATES_2026) {
      if (map[u.specialty]) map[u.specialty].updates += 1;
    }
    return map;
  }, []);

  const renderOpenTopicBtn = (topicId, compactLabel = 'อ่านบทเต็ม') => {
    if (!onOpenTopic || !topicId) return null;
    return (
      <button
        type="button"
        className="cram-action-chip"
        onClick={(e) => {
          e.stopPropagation();
          onOpenTopic(topicId);
        }}
        title="เปิดบทเรียนฉบับเต็มพร้อมภาพประกอบ SVG ในโหมดเลกเชอร์"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.3rem',
          padding: '0.26rem 0.6rem',
          borderRadius: '7px',
          fontSize: '0.75rem',
          fontWeight: 700,
          cursor: 'pointer',
          background: 'rgba(56, 189, 248, 0.1)',
          color: 'var(--ink-sky)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          whiteSpace: 'nowrap',
        }}
      >
        <BookOpen size={12} /> {compactLabel}
      </button>
    );
  };

  return (
    <div className="animate-fade-in">
      {/* ══════════════════════════════════════════════════════
          HERO BANNER & PROGRESS TRACKER
      ══════════════════════════════════════════════════════ */}
      <div
        className="glass-panel"
        style={{
          borderRadius: 'var(--radius)',
          padding: '1.35rem 1.5rem',
          marginBottom: '1.15rem',
          borderTop: '4px solid #f59e0b',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1rem',
            flexWrap: 'wrap',
            marginBottom: '1rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  color: 'var(--ink-amber)',
                  background: 'rgba(245, 158, 11, 0.14)',
                  border: '1px solid rgba(245, 158, 11, 0.38)',
                  padding: '0.2rem 0.65rem',
                  borderRadius: '999px',
                }}
              >
                <Zap size={13} /> PRE-EXAM CRAM MODE · NL2
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                สไตล์สรุปไวก่อนเข้าห้องสอบ (10 สาขาคลินิก)
              </span>
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: 'var(--text)' }}>
              สรุปก่อนเข้าห้องสอบ NL2 — ตัวเลขทองคำ · หลุมพราง · เกณฑ์อัปเดต 2026
            </h2>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.88rem', margin: '0.35rem 0 0' }}>
              รวบรวมตัวเลข Cutoff, ข้อห้ามสำคัญ และหลุมพรางข้อสอบคลินิกครบทั้ง 10 สาขา สำหรับทวนเร็วใน 15 นาทีสุดท้ายก่อนเข้าห้องสอบ
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '0.5rem',
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.32rem 0.72rem',
                borderRadius: '8px',
                background: 'var(--bg-panel)',
                border: '1px solid var(--border)',
                color: 'var(--ink-amber)',
              }}
            >
              {GOLDEN_NUMBERS.length} ตัวเลขทองคำ
            </span>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.32rem 0.72rem',
                borderRadius: '8px',
                background: 'var(--bg-panel)',
                border: '1px solid var(--border)',
                color: 'var(--ink-rose)',
              }}
            >
              {CLINICAL_TRAPS.length} หลุมพราง
            </span>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.32rem 0.72rem',
                borderRadius: '8px',
                background: 'var(--bg-panel)',
                border: '1px solid var(--border)',
                color: 'var(--primary-light)',
              }}
            >
              {GUIDELINE_UPDATES_2026.length} เกณฑ์อัปเดต 2026
            </span>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.32rem 0.72rem',
                borderRadius: '8px',
                background: 'var(--bg-panel)',
                border: '1px solid var(--border)',
                color: 'var(--ink-sky)',
              }}
            >
              {CLINICAL_CONCEPT_MAPS.length} ผังมโนทัศน์
            </span>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.32rem 0.72rem',
                borderRadius: '8px',
                background: 'var(--bg-panel)',
                border: '1px solid var(--border)',
                color: 'var(--ink-purple)',
              }}
            >
              {CLINICAL_CRAM_FLASHCARDS.length} Flashcards
            </span>
          </div>
        </div>

        {/* Checklist Progress Bar */}
        <div
          style={{
            background: 'var(--bg-panel)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '0.7rem 0.95rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle2 size={15} color="var(--ink-emerald)" />
              ความคืบหน้าการทวนก่อนสอบ: <strong style={{ color: 'var(--ink-emerald)' }}>{reviewedCount} / {totalTrackable} รายการ</strong> ({progressPct}%)
            </span>
            {reviewedCount > 0 && (
              <button
                type="button"
                className="cram-action-chip"
                onClick={resetReviewed}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '0.22rem 0.55rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  background: 'transparent',
                  color: 'var(--text-muted)',
                  border: '1px solid var(--border)',
                }}
              >
                <RotateCcw size={12} /> ล้างรายการที่ติ๊กแล้ว
              </button>
            )}
          </div>
          <div
            style={{
              height: '8px',
              width: '100%',
              borderRadius: '999px',
              background: 'var(--surface-subtle)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, #f59e0b, #10b981)',
                borderRadius: '999px',
                transition: 'width 0.25s ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          SUB-TAB NAVIGATION (Phase 1: Cheat Sheet & Fast Sprint)
      ══════════════════════════════════════════════════════ */}
      <div
        role="tablist"
        aria-label="หมวดสรุปก่อนสอบ NL2"
        style={{
          display: 'flex',
          gap: '0.6rem',
          flexWrap: 'wrap',
          marginBottom: '1.15rem',
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'cheat_sheet'}
          className="cram-subtab-btn"
          onClick={() => setActiveSubTab('cheat_sheet')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.6rem 1.05rem',
            borderRadius: '10px',
            fontSize: '0.88rem',
            fontWeight: 800,
            cursor: 'pointer',
            background: activeSubTab === 'cheat_sheet' ? '#b45309' : 'var(--bg-panel)',
            color: activeSubTab === 'cheat_sheet' ? '#ffffff' : 'var(--text)',
            border: activeSubTab === 'cheat_sheet' ? '1px solid #b45309' : '1px solid var(--border)',
          }}
        >
          <Zap size={16} /> สูตรโกง 15 นาทีสุดท้าย (ตัวเลข · หลุมพราง · อัปเดต 2026)
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'concept_map'}
          className="cram-subtab-btn"
          onClick={() => setActiveSubTab('concept_map')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.6rem 1.05rem',
            borderRadius: '10px',
            fontSize: '0.88rem',
            fontWeight: 800,
            cursor: 'pointer',
            background: activeSubTab === 'concept_map' ? '#0369a1' : 'var(--bg-panel)',
            color: activeSubTab === 'concept_map' ? '#ffffff' : 'var(--text)',
            border: activeSubTab === 'concept_map' ? '1px solid #0369a1' : '1px solid var(--border)',
          }}
        >
          <Compass size={16} /> ผังมโนทัศน์ 10 สาขา (Concept Map)
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'flashcards'}
          className="cram-subtab-btn"
          onClick={() => {
            setIsFlipped(false);
            setActiveSubTab('flashcards');
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.6rem 1.05rem',
            borderRadius: '10px',
            fontSize: '0.88rem',
            fontWeight: 800,
            cursor: 'pointer',
            background: activeSubTab === 'flashcards' ? '#6d28d9' : 'var(--bg-panel)',
            color: activeSubTab === 'flashcards' ? '#ffffff' : 'var(--text)',
            border: activeSubTab === 'flashcards' ? '1px solid #6d28d9' : '1px solid var(--border)',
          }}
        >
          <Brain size={16} /> Flashcards จำไว ({CLINICAL_CRAM_FLASHCARDS.length} ใบ)
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'fast_sprint'}
          className="cram-subtab-btn"
          onClick={() => setActiveSubTab('fast_sprint')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.6rem 1.05rem',
            borderRadius: '10px',
            fontSize: '0.88rem',
            fontWeight: 800,
            cursor: 'pointer',
            background: activeSubTab === 'fast_sprint' ? '#1d4ed8' : 'var(--bg-panel)',
            color: activeSubTab === 'fast_sprint' ? '#ffffff' : 'var(--text)',
            border: activeSubTab === 'fast_sprint' ? '1px solid #1d4ed8' : '1px solid var(--border)',
          }}
        >
          <Rocket size={16} /> ซ้อมด่วนก่อนสอบ (Fast Sprint 10 สาขา)
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════
          SUB-TAB 1: CHEAT SHEET (GOLDEN NUMBERS + TRAPS + UPDATES)
      ══════════════════════════════════════════════════════ */}
      {activeSubTab === 'cheat_sheet' && (
        <div className="animate-fade-in">
          {/* Search + Filter Bar */}
          <div
            className="glass-panel"
            style={{
              borderRadius: 'var(--radius)',
              padding: '1rem 1.15rem',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.8rem' }}>
              <div style={{ position: 'relative', flex: '1 1 240px', minWidth: '200px' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาตัวเลข, ยา, หรือหัวข้อ เช่น INR, Epinephrine, VRF, Hall, Ferrule..."
                  aria-label="ค้นหาในสรุปก่อนสอบ NL2"
                  style={{
                    width: '100%',
                    padding: '0.52rem 0.85rem 0.52rem 2.2rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-panel)',
                    color: 'var(--text)',
                    fontSize: '0.86rem',
                    outline: 'none',
                  }}
                />
              </div>

              <button
                type="button"
                className="cram-action-chip"
                onClick={() => setHideReviewed((v) => !v)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: hideReviewed ? 'rgba(16, 185, 129, 0.16)' : 'var(--bg-panel)',
                  color: hideReviewed ? 'var(--ink-emerald)' : 'var(--text-sub)',
                  border: hideReviewed ? '1px solid rgba(16, 185, 129, 0.45)' : '1px solid var(--border)',
                }}
              >
                {hideReviewed ? <EyeOff size={14} /> : <Eye size={14} />}
                {hideReviewed ? 'ซ่อนข้อที่ทวนแล้ว' : 'แสดงทั้งหมด'}
              </button>

              {(selectedSpecialty !== 'all' || searchQuery || hideReviewed) && (
                <button
                  type="button"
                  className="cram-action-chip"
                  onClick={() => {
                    setSelectedSpecialty('all');
                    setSearchQuery('');
                    setHideReviewed(false);
                  }}
                  style={{
                    padding: '0.5rem 0.8rem',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border)',
                  }}
                >
                  ล้างตัวกรอง
                </button>
              )}
            </div>

            {/* Specialty Filter Pills */}
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginRight: '0.2rem' }}>
                <Filter size={12} /> สาขา:
              </span>
              <button
                type="button"
                className="cram-filter-pill"
                onClick={() => setSelectedSpecialty('all')}
                style={{
                  padding: '0.3rem 0.7rem',
                  borderRadius: '999px',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: selectedSpecialty === 'all' ? '#1d4ed8' : 'var(--bg-panel)',
                  color: selectedSpecialty === 'all' ? '#fff' : 'var(--text-sub)',
                  border: selectedSpecialty === 'all' ? '1px solid #1d4ed8' : '1px solid var(--border)',
                }}
              >
                ทั้งหมด ({specialtyCounts.all})
              </button>
              {CRAM_SPECIALTIES.map((spec) => {
                const active = selectedSpecialty === spec.id;
                const tone = getSpecTone(spec.id, spec.color);
                return (
                  <button
                    key={spec.id}
                    type="button"
                    className="cram-filter-pill"
                    onClick={() => setSelectedSpecialty(spec.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.3rem 0.68rem',
                      borderRadius: '999px',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: active ? tone.fill : 'var(--bg-panel)',
                      color: active ? '#fff' : 'var(--text-sub)',
                      border: active ? `1px solid ${tone.fill}` : '1px solid var(--border)',
                    }}
                  >
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        background: active ? '#fff' : tone.ink,
                      }}
                    />
                    {spec.shortName} ({specialtyCounts[spec.id] || 0})
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Section 1: Golden Numbers Cheat Sheet ─────────────────────── */}
          <div className="glass-panel" style={{ borderRadius: 'var(--radius)', padding: '1.35rem', marginBottom: '1.35rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={20} color="#f59e0b" />
                <h3 style={{ fontSize: '1.18rem', fontWeight: 800, margin: 0, color: 'var(--text)' }}>
                  1. สูตรโกงตัวเลขทองคำ 15 นาทีสุดท้าย (Golden Numbers)
                </h3>
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                แสดง {filteredNumbers.length} / {GOLDEN_NUMBERS.length} รายการ
              </span>
            </div>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginBottom: '1.1rem' }}>
              จำค่า Cutoff มาตรฐานเหล่านี้ให้แม่น ช่วยตัดตัวเลือกและทำโจทย์คำนวณคลินิกได้ทันที
            </p>

            {filteredNumbers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                ไม่พบตัวเลขทองคำที่ตรงกับเงื่อนไขการค้นหา
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))',
                  gap: '0.85rem',
                }}
              >
                {filteredNumbers.map((item) => {
                  const spec = specialtyMap[item.specialty];
                  const tone = getSpecTone(item.specialty, spec?.color);
                  const isDone = reviewedSet.has(item.id);
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: 'var(--bg-panel)',
                        border: '1px solid',
                        borderColor: isDone ? 'rgba(16, 185, 129, 0.45)' : 'var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '0.9rem 1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '0.65rem',
                        opacity: isDone ? 0.85 : 1,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                        <div
                          style={{
                            fontSize: '1.02rem',
                            fontWeight: 800,
                            color: tone.ink,
                            minWidth: '96px',
                            maxWidth: '112px',
                            textAlign: 'center',
                            background: `${spec?.color || '#2563eb'}18`,
                            padding: '0.45rem 0.45rem',
                            borderRadius: '8px',
                            border: `1px solid ${spec?.color || '#2563eb'}40`,
                            fontVariantNumeric: 'tabular-nums',
                            flexShrink: 0,
                            lineHeight: 1.25,
                          }}
                        >
                          {item.num}
                        </div>

                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 800, color: tone.ink, marginBottom: '0.15rem' }}>
                            {spec?.shortName || item.specialty} · {item.source}
                          </div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.35 }}>
                            {item.label}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-sub)', marginTop: '0.28rem', lineHeight: 1.45 }}>
                            {item.note}
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.5rem',
                          paddingTop: '0.55rem',
                          borderTop: '1px dashed var(--border)',
                        }}
                      >
                        {renderOpenTopicBtn(item.relatedTopicId, 'บทเต็ม')}
                        <button
                          type="button"
                          className="cram-action-chip"
                          onClick={() => toggleReviewed(item.id)}
                          aria-pressed={isDone}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            padding: '0.26rem 0.6rem',
                            borderRadius: '7px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            background: isDone ? 'rgba(16, 185, 129, 0.16)' : 'var(--surface-subtle)',
                            color: isDone ? 'var(--ink-emerald)' : 'var(--text-sub)',
                            border: isDone ? '1px solid rgba(16, 185, 129, 0.45)' : '1px solid var(--border)',
                          }}
                        >
                          {isDone ? <CheckCircle2 size={13} /> : <Check size={13} />}
                          {isDone ? 'ทวนแล้ว' : 'ติ๊กทวนแล้ว'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Section 2: Top 15 Clinical Traps ──────────────────────────── */}
          <div
            className="glass-panel"
            style={{
              borderRadius: 'var(--radius)',
              padding: '1.35rem',
              marginBottom: '1.35rem',
              borderLeft: '4px solid #e11d48',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={20} color="var(--ink-rose)" />
                <h3 style={{ fontSize: '1.18rem', fontWeight: 800, margin: 0, color: 'var(--ink-rose)' }}>
                  2. หลุมพรางข้อสอบ NL2 ที่คนพลาดมากที่สุด (Common Clinical Traps)
                </h3>
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                แสดง {filteredTraps.length} / {CLINICAL_TRAPS.length} ข้อ
              </span>
            </div>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              จุดช้อยส์ลวงที่ออกซ้ำทุกปี — เช็กความเข้าใจระหว่าง “สิ่งที่คนมักจำผิด” กับ “เกณฑ์เฉลยจริง”
            </p>

            {filteredTraps.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                ไม่พบหลุมพรางที่ตรงกับเงื่อนไขการค้นหา
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                {filteredTraps.map((item, idx) => {
                  const spec = specialtyMap[item.specialty];
                  const tone = getSpecTone(item.specialty, spec?.color);
                  const isDone = reviewedSet.has(item.id);
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: 'var(--bg-panel)',
                        padding: '1rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid',
                        borderColor: isDone ? 'rgba(16, 185, 129, 0.45)' : 'var(--border)',
                        opacity: isDone ? 0.85 : 1,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontSize: '0.75rem',
                              fontWeight: 800,
                              color: '#fff',
                              background: tone.fill,
                              padding: '0.16rem 0.55rem',
                              borderRadius: '6px',
                            }}
                          >
                            {spec?.shortName || item.specialty}
                          </span>
                          <span style={{ fontWeight: 800, fontSize: '0.94rem', color: 'var(--text)' }}>
                            {idx + 1}. {item.title}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {item.source}
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '0.6rem' }}>
                        <div
                          style={{
                            background: 'rgba(244, 63, 94, 0.08)',
                            borderLeft: '3px solid #e11d48',
                            padding: '0.55rem 0.75rem',
                            borderRadius: '0 6px 6px 0',
                            fontSize: '0.82rem',
                            color: 'var(--text-sub)',
                            lineHeight: 1.5,
                          }}
                        >
                          <strong style={{ color: 'var(--ink-rose)' }}>⚠️ จุดลวงที่พลาดบ่อย:</strong> {item.trap}
                        </div>

                        <div
                          style={{
                            background: 'rgba(16, 185, 129, 0.08)',
                            borderLeft: '3px solid #10b981',
                            padding: '0.55rem 0.75rem',
                            borderRadius: '0 6px 6px 0',
                            fontSize: '0.82rem',
                            color: 'var(--text)',
                            lineHeight: 1.5,
                          }}
                        >
                          <strong style={{ color: 'var(--ink-emerald)' }}>✅ เฉลยที่ถูกต้อง:</strong> {item.truth}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.65rem', gap: '0.5rem' }}>
                        {renderOpenTopicBtn(item.relatedTopicId, 'อ่านบทเต็ม & รูปภาพ')}
                        <button
                          type="button"
                          className="cram-action-chip"
                          onClick={() => toggleReviewed(item.id)}
                          aria-pressed={isDone}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            padding: '0.26rem 0.65rem',
                            borderRadius: '7px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            background: isDone ? 'rgba(16, 185, 129, 0.16)' : 'var(--surface-subtle)',
                            color: isDone ? 'var(--ink-emerald)' : 'var(--text-sub)',
                            border: isDone ? '1px solid rgba(16, 185, 129, 0.45)' : '1px solid var(--border)',
                          }}
                        >
                          {isDone ? <CheckCircle2 size={13} /> : <Check size={13} />}
                          {isDone ? 'ทวนแล้ว' : 'ติ๊กทวนแล้ว'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Section 3: Predicted High-Yield & Guideline Updates 2026 ─── */}
          <div
            className="glass-panel"
            style={{
              borderRadius: 'var(--radius)',
              padding: '1.35rem',
              marginBottom: '1rem',
              borderLeft: '4px solid var(--primary)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Flame size={20} color="var(--primary)" />
                <h3 style={{ fontSize: '1.18rem', fontWeight: 800, margin: 0, color: 'var(--text)' }}>
                  3. เกณฑ์ & แนวทางอัปเดตล่าสุด (High-Yield 2025–2026)
                </h3>
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                แสดง {filteredUpdates.length} / {GUIDELINE_UPDATES_2026.length} หัวข้อ
              </span>
            </div>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              แนวทางคลินิกที่มีการปรับเกณฑ์ใหม่จากตำราเดิม — นิยมนำมาออกข้อสอบเทียบเคียงหรือข้อเก็งใหม่
            </p>

            {filteredUpdates.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.25rem', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                ไม่พบหัวข้ออัปเดตที่ตรงกับเงื่อนไขการค้นหา
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                  gap: '0.9rem',
                }}
              >
                {filteredUpdates.map((item) => {
                  const spec = specialtyMap[item.specialty];
                  const tone = getSpecTone(item.specialty, spec?.color);
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: 'var(--bg-panel)',
                        padding: '1rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '0.65rem',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontSize: '0.75rem',
                              fontWeight: 800,
                              color: tone.ink,
                              background: `${spec?.color || '#2563eb'}18`,
                              padding: '0.18rem 0.55rem',
                              borderRadius: '6px',
                            }}
                          >
                            {item.badge}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                            {spec?.shortName || item.specialty}
                          </span>
                        </div>
                        <div style={{ fontWeight: 800, fontSize: '0.93rem', color: 'var(--text)', marginBottom: '0.4rem' }}>
                          {item.title}
                        </div>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-sub)', lineHeight: 1.5, margin: '0 0 0.55rem' }}>
                          {item.summary}
                        </p>
                        <div
                          style={{
                            background: 'rgba(37, 99, 235, 0.08)',
                            borderLeft: '3px solid var(--primary)',
                            padding: '0.5rem 0.7rem',
                            borderRadius: '0 6px 6px 0',
                            fontSize: '0.8rem',
                            color: 'var(--text)',
                            lineHeight: 1.48,
                          }}
                        >
                          <strong style={{ color: 'var(--primary-light)' }}>จุดเปลี่ยนสำคัญ:</strong> {item.keyChange}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        {renderOpenTopicBtn(item.relatedTopicId, 'อ่านรายละเอียด')}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div
            style={{
              textAlign: 'center',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              padding: '0.5rem 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
            }}
          >
            <Sparkles size={13} /> ครบทั้ง 4 โหมดเตรียมสอบ NL2 (ตัวเลขทองคำ · หลุมพราง · ผังมโนทัศน์ · Flashcards 80 ใบ · ซ้อมด่วน 10 สาขา)
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SUB-TAB 2: CLINICAL CONCEPT MAP (10 SPECIALTIES)
      ══════════════════════════════════════════════════════ */}
      {activeSubTab === 'concept_map' && (
        <div className="animate-fade-in">
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.18rem', fontWeight: 800, marginBottom: '0.3rem', color: 'var(--text)' }}>
              🗺️ ผังมโนทัศน์ 10 สาขาคลินิก (Clinical Concept Map)
            </h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.86rem', margin: 0 }}>
              สรุป 3 เสาหลักที่ออกข้อสอบ NL2 ซ้ำทุกปีของแต่ละสาขา พร้อมปุ่มเชื่อมไปอ่านบทเต็ม, ดูตัวเลข/หลุมพราง หรือกดฝึกทำโจทย์เฉพาะสาขาได้ทันที
            </p>
          </div>

          {/* Search + Specialty Filter Bar */}
          <div
            className="glass-panel"
            style={{
              borderRadius: 'var(--radius)',
              padding: '1rem 1.15rem',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.8rem' }}>
              <div style={{ position: 'relative', flex: '1 1 240px', minWidth: '200px' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาในผังมโนทัศน์ เช่น Zirconia, Gracey, VRF, Hall, Ottawa..."
                  aria-label="ค้นหาในผังมโนทัศน์ 10 สาขา"
                  style={{
                    width: '100%',
                    padding: '0.52rem 0.85rem 0.52rem 2.2rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-panel)',
                    color: 'var(--text)',
                    fontSize: '0.86rem',
                    outline: 'none',
                  }}
                />
              </div>

              {(selectedSpecialty !== 'all' || searchQuery) && (
                <button
                  type="button"
                  className="cram-action-chip"
                  onClick={() => {
                    setSelectedSpecialty('all');
                    setSearchQuery('');
                  }}
                  style={{
                    padding: '0.5rem 0.8rem',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border)',
                  }}
                >
                  ล้างตัวกรอง
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginRight: '0.2rem' }}>
                <Filter size={12} /> สาขา:
              </span>
              <button
                type="button"
                className="cram-filter-pill"
                onClick={() => setSelectedSpecialty('all')}
                style={{
                  padding: '0.3rem 0.7rem',
                  borderRadius: '999px',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: selectedSpecialty === 'all' ? '#0369a1' : 'var(--bg-panel)',
                  color: selectedSpecialty === 'all' ? '#fff' : 'var(--text-sub)',
                  border: selectedSpecialty === 'all' ? '1px solid #0369a1' : '1px solid var(--border)',
                }}
              >
                ทั้งหมด ({CLINICAL_CONCEPT_MAPS.length})
              </button>
              {CRAM_SPECIALTIES.map((spec) => {
                const active = selectedSpecialty === spec.id;
                const tone = getSpecTone(spec.id, spec.color);
                return (
                  <button
                    key={spec.id}
                    type="button"
                    className="cram-filter-pill"
                    onClick={() => setSelectedSpecialty(spec.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.3rem 0.68rem',
                      borderRadius: '999px',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: active ? tone.fill : 'var(--bg-panel)',
                      color: active ? '#fff' : 'var(--text-sub)',
                      border: active ? `1px solid ${tone.fill}` : '1px solid var(--border)',
                    }}
                  >
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        background: active ? '#fff' : tone.ink,
                      }}
                    />
                    {spec.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Concept Map Cards Grid */}
          {filteredConceptMaps.length === 0 ? (
            <div className="glass-panel" style={{ borderRadius: 'var(--radius)', padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              ไม่พบผังมโนทัศน์ที่ตรงกับเงื่อนไขการค้นหา
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
                gap: '1.15rem',
              }}
            >
              {filteredConceptMaps.map((cat) => {
                const tone = getSpecTone(cat.specialty, cat.color);
                return (
                <div
                  key={cat.id}
                  className="glass-panel"
                  style={{
                    borderRadius: 'var(--radius)',
                    padding: '1.25rem',
                    borderTop: `4px solid ${cat.color}`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.9rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            background: `${cat.color}20`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: tone.ink,
                            flexShrink: 0,
                          }}
                        >
                          <Compass size={18} />
                        </div>
                        <h4 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                          {cat.title}
                        </h4>
                      </div>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: tone.ink,
                          background: `${cat.color}16`,
                          padding: '0.2rem 0.58rem',
                          borderRadius: '999px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {cat.badge}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                      {cat.branches.map((b, idx) => (
                        <div
                          key={idx}
                          style={{
                            background: 'var(--bg-panel)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '0.8rem 0.9rem',
                            border: '1px solid var(--border)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text)' }}>
                              📌 {b.topic}
                            </div>
                            {renderOpenTopicBtn(b.relatedTopicId, 'บทเต็ม')}
                          </div>
                          <ul style={{ paddingLeft: '1.15rem', margin: 0, fontSize: '0.8rem', color: 'var(--text-sub)', lineHeight: 1.55 }}>
                            {b.points.map((pt, pIdx) => (
                              <li key={pIdx} style={{ marginBottom: pIdx < b.points.length - 1 ? '0.28rem' : 0 }}>
                                {pt}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.6rem',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid var(--border)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <button
                      type="button"
                      className="cram-action-chip"
                      onClick={() => {
                        setSelectedSpecialty(cat.specialty);
                        setActiveSubTab('cheat_sheet');
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: tone.ink,
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: '0.2rem 0',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                      }}
                    >
                      ดูตัวเลข & หลุมพรางสาขานี้ <ChevronRight size={14} />
                    </button>

                    <button
                      type="button"
                      className="cram-action-chip"
                      onClick={() => {
                        setSelectedSpecialty(cat.specialty);
                        setCardIndex(0);
                        setIsFlipped(false);
                        setActiveSubTab('flashcards');
                      }}
                      style={{
                        padding: '0.32rem 0.68rem',
                        borderRadius: '7px',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: 'rgba(139, 92, 246, 0.14)',
                        color: 'var(--ink-purple)',
                        border: '1px solid rgba(139, 92, 246, 0.4)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      <Brain size={12} /> Flashcards (8)
                    </button>

                    <button
                      type="button"
                      className="cram-action-chip"
                      onClick={() =>
                        onStartExam &&
                        onStartExam({ category: cat.specialty, mode: 'practice', count: 20 })
                      }
                      style={{
                        padding: '0.32rem 0.68rem',
                        borderRadius: '7px',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: `${cat.color}18`,
                        color: tone.ink,
                        border: `1px solid ${cat.color}45`,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      <Play size={12} /> ฝึก 20 ข้อ
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          )}

          <div
            style={{
              textAlign: 'center',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              padding: '0.85rem 0 0.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
            }}
          >
            <Sparkles size={13} /> ครบทั้ง 4 โหมดเตรียมสอบ NL2 (ตัวเลขทองคำ · หลุมพราง · ผังมโนทัศน์ · Flashcards 80 ใบ · ซ้อมด่วน 10 สาขา)
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SUB-TAB 3: CLINICAL FLASHCARDS (80 HIGH-YIELD CARDS)
      ══════════════════════════════════════════════════════ */}
      {activeSubTab === 'flashcards' && (
        <div className="animate-fade-in">
          {/* Mastery Progress Strip */}
          <div
            className="glass-panel"
            style={{
              borderRadius: 'var(--radius)',
              padding: '0.9rem 1.15rem',
              marginBottom: '1rem',
              borderLeft: '4px solid #7c3aed',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text)', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <Brain size={16} color="var(--ink-purple)" />
                Flashcards จำได้แล้ว: <strong style={{ color: 'var(--ink-purple)' }}>{masteredCardCount} / {CLINICAL_CRAM_FLASHCARDS.length} ใบ</strong> ({flashcardProgressPct}%)
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  คีย์ลัด: Space (พลิกการ์ด) · ← / → (เปลี่ยนใบ)
                </span>
                {masteredCardCount > 0 && (
                  <button
                    type="button"
                    className="cram-action-chip"
                    onClick={resetMasteredCards}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '0.22rem 0.55rem',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      background: 'transparent',
                      color: 'var(--text-muted)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <RotateCcw size={12} /> รีเซ็ตการ์ด
                  </button>
                )}
              </div>
            </div>
            <div style={{ height: '7px', width: '100%', borderRadius: '999px', background: 'var(--surface-subtle)', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${flashcardProgressPct}%`,
                  background: 'linear-gradient(90deg, #7c3aed, #10b981)',
                  borderRadius: '999px',
                  transition: 'width 0.25s ease',
                }}
              />
            </div>
          </div>

          {/* Search & Specialty Filter Bar */}
          <div
            className="glass-panel"
            style={{
              borderRadius: 'var(--radius)',
              padding: '1rem 1.15rem',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.8rem' }}>
              <div style={{ position: 'relative', flex: '1 1 240px', minWidth: '200px' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCardIndex(0);
                    setIsFlipped(false);
                  }}
                  placeholder="ค้นหาใน Flashcards เช่น Warfarin, Zirconia, DDwoR, Avulsion..."
                  aria-label="ค้นหาใน Flashcards 10 สาขา"
                  style={{
                    width: '100%',
                    padding: '0.52rem 0.85rem 0.52rem 2.2rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-panel)',
                    color: 'var(--text)',
                    fontSize: '0.86rem',
                    outline: 'none',
                  }}
                />
              </div>

              <button
                type="button"
                className="cram-action-chip"
                onClick={() => {
                  setHideMasteredCards((v) => !v);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: hideMasteredCards ? 'rgba(124, 58, 237, 0.16)' : 'var(--bg-panel)',
                  color: hideMasteredCards ? 'var(--ink-purple)' : 'var(--text-sub)',
                  border: hideMasteredCards ? '1px solid rgba(124, 58, 237, 0.45)' : '1px solid var(--border)',
                }}
              >
                {hideMasteredCards ? <EyeOff size={14} /> : <Eye size={14} />}
                {hideMasteredCards ? 'ซ่อนใบที่จำได้แล้ว' : 'แสดงทุกใบ'}
              </button>

              {(selectedSpecialty !== 'all' || searchQuery || hideMasteredCards) && (
                <button
                  type="button"
                  className="cram-action-chip"
                  onClick={() => {
                    setSelectedSpecialty('all');
                    setSearchQuery('');
                    setHideMasteredCards(false);
                    setCardIndex(0);
                    setIsFlipped(false);
                  }}
                  style={{
                    padding: '0.5rem 0.8rem',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border)',
                  }}
                >
                  ล้างตัวกรอง
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginRight: '0.2rem' }}>
                <Filter size={12} /> สาขา:
              </span>
              <button
                type="button"
                className="cram-filter-pill"
                onClick={() => {
                  setSelectedSpecialty('all');
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                style={{
                  padding: '0.3rem 0.7rem',
                  borderRadius: '999px',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: selectedSpecialty === 'all' ? '#6d28d9' : 'var(--bg-panel)',
                  color: selectedSpecialty === 'all' ? '#fff' : 'var(--text-sub)',
                  border: selectedSpecialty === 'all' ? '1px solid #6d28d9' : '1px solid var(--border)',
                }}
              >
                ทั้งหมด ({flashcardCountsBySpec.all})
              </button>
              {CRAM_SPECIALTIES.map((spec) => {
                const active = selectedSpecialty === spec.id;
                const tone = getSpecTone(spec.id, spec.color);
                return (
                  <button
                    key={spec.id}
                    type="button"
                    className="cram-filter-pill"
                    onClick={() => {
                      setSelectedSpecialty(spec.id);
                      setCardIndex(0);
                      setIsFlipped(false);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.3rem 0.68rem',
                      borderRadius: '999px',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: active ? tone.fill : 'var(--bg-panel)',
                      color: active ? '#fff' : 'var(--text-sub)',
                      border: active ? `1px solid ${tone.fill}` : '1px solid var(--border)',
                    }}
                  >
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        background: active ? '#fff' : tone.ink,
                      }}
                    />
                    {spec.shortName} ({flashcardCountsBySpec[spec.id] || 0})
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3D Flip Card Stage */}
          {currentCard ? (
            <div style={{ maxWidth: '820px', margin: '0 auto' }}>
              <div
                role="button"
                tabIndex={0}
                aria-label={isFlipped ? 'พลิกการ์ดกลับไปดูคำถาม' : 'พลิกการ์ดเพื่อดูเฉลยและหลุมพราง'}
                onClick={() => setIsFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsFlipped((f) => !f);
                  }
                }}
                style={{
                  perspective: '1200px',
                  cursor: 'pointer',
                  marginBottom: '1rem',
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.48s cubic-bezier(0.22, 1, 0.36, 1)',
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* FRONT FACE */}
                  <div
                    style={{
                      gridRow: '1 / 2',
                      gridColumn: '1 / 2',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      pointerEvents: isFlipped ? 'none' : 'auto',
                      minHeight: '340px',
                      background: 'var(--bg-panel)',
                      border: '1px solid var(--border)',
                      borderTop: `4px solid ${currentCard.color}`,
                      borderRadius: 'var(--radius)',
                      padding: '1.65rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          color: getSpecTone(currentCard.specialty, currentCard.color).ink,
                          background: `${currentCard.color}18`,
                          padding: '0.28rem 0.72rem',
                          borderRadius: '999px',
                          border: `1px solid ${currentCard.color}40`,
                        }}
                      >
                        {currentCard.shortName} · {currentCard.specialty}
                      </span>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {masteredCardSet.has(currentCard.id) && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              color: 'var(--ink-emerald)',
                              background: 'rgba(16, 185, 129, 0.14)',
                              padding: '0.22rem 0.58rem',
                              borderRadius: '999px',
                            }}
                          >
                            <CheckCircle2 size={12} /> จำได้แล้ว
                          </span>
                        )}
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                          ใบที่ {safeCardIndex + 1} / {filteredFlashcards.length}
                        </span>
                      </div>
                    </div>

                    <div
                      style={{
                        fontSize: '1.2rem',
                        fontWeight: 700,
                        color: 'var(--text)',
                        lineHeight: 1.55,
                        textAlign: 'center',
                        padding: '1.5rem 0.75rem',
                      }}
                    >
                      {currentCard.question}
                    </div>

                    <div
                      style={{
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        fontSize: '0.82rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        paddingTop: '0.85rem',
                        borderTop: '1px dashed var(--border)',
                      }}
                    >
                      <RotateCw size={14} /> แตะที่การ์ด หรือกด Space เพื่อพลิกดูเฉลย & หลุมพราง
                    </div>
                  </div>

                  {/* BACK FACE */}
                  <div
                    style={{
                      gridRow: '1 / 2',
                      gridColumn: '1 / 2',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      pointerEvents: isFlipped ? 'auto' : 'none',
                      minHeight: '340px',
                      background: 'var(--bg-panel)',
                      border: '1px solid var(--border)',
                      borderTop: '4px solid #10b981',
                      borderRadius: 'var(--radius)',
                      padding: '1.65rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            fontWeight: 800,
                            color: 'var(--ink-emerald)',
                            background: 'rgba(16, 185, 129, 0.15)',
                            padding: '0.28rem 0.72rem',
                            borderRadius: '999px',
                          }}
                        >
                          ✅ เฉลย & จุดเน้นสอบ ({currentCard.shortName})
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                          {renderOpenTopicBtn(currentCard.relatedTopicId, 'บทเต็ม')}
                          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                            ใบที่ {safeCardIndex + 1} / {filteredFlashcards.length}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          fontSize: '0.98rem',
                          color: 'var(--text)',
                          lineHeight: 1.6,
                          whiteSpace: 'pre-line',
                          marginBottom: '1rem',
                          fontWeight: 600,
                        }}
                      >
                        {currentCard.answer}
                      </div>

                      <div
                        style={{
                          background: 'rgba(37, 99, 235, 0.08)',
                          borderLeft: '3px solid var(--primary)',
                          padding: '0.55rem 0.85rem',
                          borderRadius: '0 8px 8px 0',
                          fontSize: '0.81rem',
                          color: 'var(--primary-light)',
                          marginBottom: '0.65rem',
                          lineHeight: 1.45,
                        }}
                      >
                        <strong>ตำรา/เกณฑ์อ้างอิง:</strong> {currentCard.reference}
                      </div>

                      {currentCard.trap && (
                        <div
                          style={{
                            background: 'rgba(245, 158, 11, 0.09)',
                            borderLeft: '3px solid #f59e0b',
                            padding: '0.55rem 0.85rem',
                            borderRadius: '0 8px 8px 0',
                            fontSize: '0.81rem',
                            color: 'var(--ink-amber)',
                            lineHeight: 1.45,
                          }}
                        >
                          <strong>⚠️ หลุมพรางข้อสอบ:</strong> {currentCard.trap}
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        fontSize: '0.82rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        paddingTop: '0.85rem',
                        marginTop: '0.85rem',
                        borderTop: '1px dashed var(--border)',
                      }}
                    >
                      <RotateCw size={14} /> แตะที่การ์ดเพื่อพลิกกลับไปดูโจทย์
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Navigation & Mastery Controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handlePrevCard}
                    disabled={filteredFlashcards.length <= 1}
                    style={{ padding: '0.55rem 0.95rem' }}
                  >
                    <ChevronLeft size={16} /> ก่อนหน้า
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleShuffleCard}
                    disabled={filteredFlashcards.length <= 1}
                    title="สุ่มใบถัดไป"
                    style={{ padding: '0.55rem 0.9rem' }}
                  >
                    <Shuffle size={16} /> สุ่มการ์ด
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleNextCard}
                    disabled={filteredFlashcards.length <= 1}
                    style={{ padding: '0.55rem 0.95rem' }}
                  >
                    ถัดไป <ChevronRight size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleCardMastery(currentCard.id)}
                  aria-pressed={masteredCardSet.has(currentCard.id)}
                  className="btn"
                  style={{
                    background: masteredCardSet.has(currentCard.id)
                      ? 'rgba(16, 185, 129, 0.18)'
                      : 'var(--bg-panel)',
                    color: masteredCardSet.has(currentCard.id) ? 'var(--ink-emerald)' : 'var(--text)',
                    border: '1px solid',
                    borderColor: masteredCardSet.has(currentCard.id) ? 'var(--ink-emerald)' : 'var(--border)',
                    padding: '0.55rem 1.1rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  {masteredCardSet.has(currentCard.id) ? (
                    <>
                      <CheckCircle2 size={16} color="var(--ink-emerald)" />
                      <span>จำได้แล้ว (Mastered)</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>ทำเครื่องหมายว่าจำได้</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-panel" style={{ borderRadius: 'var(--radius)', textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              ไม่พบบัตรคำที่ตรงกับเงื่อนไขการค้นหา (หรือคุณจำครบทุกใบในหมวดนี้แล้ว!)
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SUB-TAB 4: FAST SPRINT LAUNCH (10 SPECIALTIES)
      ══════════════════════════════════════════════════════ */}
      {activeSubTab === 'fast_sprint' && (
        <div className="animate-fade-in">
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.18rem', fontWeight: 800, marginBottom: '0.3rem', color: 'var(--text)' }}>
              🚀 ซ้อมด่วนก่อนเข้าห้องสอบ (Fast Sprint Simulation)
            </h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.86rem', margin: 0 }}>
              เลือกทำชุดรวมคลินิกแบบจับเวลา หรือเจาะเฉพาะสาขาวิชาที่ยังไม่แม่น (20 ข้อ/ชุด)
            </p>
          </div>

          {/* 2 Featured Clinical Sprints */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: '1rem',
              marginBottom: '1.35rem',
            }}
          >
            <div className="glass-panel" style={{ borderRadius: 'var(--radius)', padding: '1.25rem', borderLeft: '4px solid #f59e0b' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--ink-amber)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                Fast Sprint · 42 นาที
              </div>
              <h4 style={{ fontSize: '1.08rem', fontWeight: 800, margin: '0 0 0.4rem', color: 'var(--text)' }}>
                สุ่มซ้อมคลินิกรวมจับเวลา (30 ข้อ)
              </h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-sub)', marginBottom: '1rem', lineHeight: 1.5 }}>
                สัดส่วนเวลาจริง 1.4 นาที/ข้อ รวมข้อสอบคลินิก 10 สาขา สำหรับฝึกคุมเวลาโค้งสุดท้าย
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  onStartExam &&
                  onStartExam({ clinical_only: true, mode: 'exam', count: 30 })
                }
                style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.45rem' }}
              >
                <Clock size={15} /> เริ่มซ้อมจับเวลา 30 ข้อ
              </button>
            </div>

            <div className="glass-panel" style={{ borderRadius: 'var(--radius)', padding: '1.25rem', borderLeft: '4px solid #10b981' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--ink-emerald)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                Practice Sprint · เฉลยทันที
              </div>
              <h4 style={{ fontSize: '1.08rem', fontWeight: 800, margin: '0 0 0.4rem', color: 'var(--text)' }}>
                ฝึกซ้อมคลินิกพร้อมเฉลยทันที (50 ข้อ)
              </h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-sub)', marginBottom: '1rem', lineHeight: 1.5 }}>
                สุ่มโจทย์คลินิกไม่จับเวลา อ่านเฉลยและจุดหลุมพรางทันทีหลังกดคำตอบทีละข้อ
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  onStartExam &&
                  onStartExam({ clinical_only: true, mode: 'practice', count: 50 })
                }
                style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.45rem' }}
              >
                <Play size={15} /> เริ่มฝึกพร้อมเฉลย 50 ข้อ
              </button>
            </div>
          </div>

          {/* 10 Specialty Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: '0.9rem',
            }}
          >
            {CRAM_SPECIALTIES.map((spec) => {
              const info = specialtyBreakdowns[spec.id] || { nums: 0, traps: 0, updates: 0 };
              const tone = getSpecTone(spec.id, spec.color);
              return (
                <div
                  key={spec.id}
                  className="glass-panel"
                  style={{
                    borderRadius: 'var(--radius-sm)',
                    padding: '1rem',
                    borderTop: `3px solid ${spec.color}`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 800, color: tone.ink }}>
                        {spec.shortName}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                        {info.nums} ตัวเลข · {info.traps} หลุมพราง
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text)' }}>
                      {spec.label}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className="cram-action-chip"
                      onClick={() =>
                        onStartExam &&
                        onStartExam({ category: spec.id, mode: 'practice', count: 20 })
                      }
                      style={{
                        flex: 1,
                        padding: '0.42rem 0.55rem',
                        borderRadius: '7px',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: `${spec.color}18`,
                        color: tone.ink,
                        border: `1px solid ${spec.color}45`,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      <Play size={12} /> ฝึก 20 ข้อ
                    </button>
                    <button
                      type="button"
                      className="cram-action-chip"
                      onClick={() =>
                        onStartExam &&
                        onStartExam({ category: spec.id, mode: 'exam', count: 20 })
                      }
                      style={{
                        flex: 1,
                        padding: '0.42rem 0.55rem',
                        borderRadius: '7px',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: 'var(--bg-panel)',
                        color: 'var(--text-sub)',
                        border: '1px solid var(--border)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      <Clock size={12} /> จับเวลา 20
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
