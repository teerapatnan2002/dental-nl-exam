import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  CheckCircle2,
  TrendingUp,
  Layers,
  BookOpen,
  Search,
  Shield,
  Activity,
  Award,
  Info,
  Target,
  Zap,
  AlertTriangle,
  Scale,
  Brain,
} from 'lucide-react';
import { API_BASE } from '../config';
import { useAuth } from '../contexts/AuthContext';
import MLIntelligencePanel from './MLIntelligencePanel';

const LAW_CATEGORY = 'กฎหมายและจรรยาบรรณ';

const READINESS_STATUS_META = {
  ready: {
    label: 'พร้อมสอบ (>=75%)',
    color: 'var(--oa-status-pass)',
    bg: 'var(--oa-status-pass-tint)',
    border: 'var(--oa-status-pass)',
  },
  borderline: {
    label: 'ก้ำกึ่ง (60-74%)',
    color: 'var(--oa-status-warn)',
    bg: 'var(--oa-status-warn-tint)',
    border: 'var(--oa-status-warn)',
  },
  critical: {
    label: 'ต้องเร่งซ่อม (<60%)',
    color: 'var(--oa-status-danger)',
    bg: 'var(--oa-status-danger-tint)',
    border: 'var(--oa-status-danger)',
  },
  unpracticed: {
    label: 'ยังไม่เคยฝึก',
    color: 'var(--oa-text-muted)',
    bg: 'var(--oa-well)',
    border: 'var(--oa-border)',
  },
};

export default function TOSAnalytics({
  onStartPractice,
  onOpenTopic,
  activeTrack,
  examLevel = 'nl2',
}) {
  const resolvedTrack = activeTrack || (examLevel === 'nl1' ? 'nl1' : 'nl2');
  const apiLevel = resolvedTrack === 'nl1' ? 'nl1' : 'nl2';
  const isNL1 = resolvedTrack === 'nl1';
  const isLaw = resolvedTrack === 'law';
  const isNL2Clinical = resolvedTrack === 'nl2';

  const { user, token, authFetch } = useAuth() || {};
  const [data, setData] = useState(null);
  const [readiness, setReadiness] = useState(null);
  const [loadingReadiness, setLoadingReadiness] = useState(false);
  const [launchingIds, setLaunchingIds] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);
  const [activeSubTab, setActiveSubTab] = useState('benchmark'); // 'benchmark' | 'readiness' | 'heatmap' | 'topics'
  const [searchTopic, setSearchTopic] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');

  // Reset UI filters whenever track changes (0 network calls on nl2 <-> law)
  useEffect(() => {
    setSelectedCategoryFilter('ALL');
    setSearchTopic('');
  }, [resolvedTrack]);

  // Fetch TOS analytics keyed ONLY on apiLevel so nl2 <-> law triggers 0 requests
  useEffect(() => {
    let cancelled = false;
    const loadTOS = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/api/analytics/tos?exam_level=${encodeURIComponent(apiLevel)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!cancelled) setData(json);
      } catch (err) {
        console.error('Failed to load TOS analytics:', err);
        if (!cancelled) setError('ไม่สามารถโหลดข้อมูลสถิติ TOS ได้ กรุณาลองใหม่อีกครั้ง');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadTOS();
    return () => {
      cancelled = true;
    };
  }, [apiLevel, retryTick]);

  // Fetch personal readiness keyed ONLY on [token, authFetch, apiLevel]
  useEffect(() => {
    if (!token || !authFetch) {
      setReadiness(null);
      return;
    }
    let cancelled = false;
    const loadReadiness = async () => {
      try {
        setLoadingReadiness(true);
        const res = await authFetch(
          `${API_BASE}/api/analytics/my-readiness?exam_level=${encodeURIComponent(apiLevel)}`
        );
        if (res.ok && !cancelled) {
          setReadiness(await res.json());
        }
      } catch (err) {
        console.error('Failed to load personal TOS readiness:', err);
      } finally {
        if (!cancelled) setLoadingReadiness(false);
      }
    };
    loadReadiness();
    return () => {
      cancelled = true;
    };
  }, [token, authFetch, apiLevel]);

  const handleStartRemediation = async (keyId, questionIds) => {
    if (!onStartPractice || !questionIds || questionIds.length === 0) return;
    try {
      setLaunchingIds(keyId);
      const res = await fetch(`${API_BASE}/api/questions/by-ids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question_ids: questionIds }),
      });
      if (res.ok) {
        const qs = await res.json();
        if (qs.length > 0) onStartPractice(qs);
      }
    } catch (err) {
      console.error('Failed to launch remediation quiz:', err);
    } finally {
      setLaunchingIds(null);
    }
  };

  // Track-scoped derived metrics using existing API payload fields
  const derived = useMemo(() => {
    if (!data) return null;
    const {
      summary = {},
      categories = [],
      tasks = [],
      cognitive = [],
      heatmap_matrix = {},
      cognitive_matrix = {},
      topics_by_category = {},
    } = data;

    const scopedCategories = isNL1
      ? categories
      : isLaw
        ? categories.filter((c) => c.category === LAW_CATEGORY)
        : categories.filter((c) => c.category !== LAW_CATEGORY);

    const lawTaskMap = heatmap_matrix[LAW_CATEGORY] || {};
    const lawRealTotal =
      summary.law_questions ||
      Object.values(lawTaskMap).reduce((s, n) => s + (Number(n) || 0), 0);

    const lawTasksList = Object.entries(lawTaskMap)
      .filter(([name]) => name && name !== 'Unknown')
      .map(([taskName, count]) => ({
        task: taskName,
        actual_count: count,
        actual_pct: lawRealTotal > 0 ? Math.round((count / lawRealTotal) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.actual_count - a.actual_count);

    // Compute track-accurate Cognitive R / A / P from cognitive_matrix when available
    let scopedCognitive = cognitive;
    if (!isNL1 && cognitive_matrix && Object.keys(cognitive_matrix).length > 0) {
      const targetCats = isLaw
        ? [LAW_CATEGORY]
        : Object.keys(cognitive_matrix).filter((cat) => cat !== LAW_CATEGORY);
      const cogSums = { R: 0, A: 0, P: 0 };
      let cogTotal = 0;
      targetCats.forEach((cat) => {
        const m = cognitive_matrix[cat] || {};
        ['R', 'A', 'P'].forEach((lvl) => {
          const val = Number(m[lvl]) || 0;
          cogSums[lvl] += val;
          cogTotal += val;
        });
      });
      if (cogTotal > 0) {
        scopedCognitive = cognitive.map((cog) => {
          const cnt = cogSums[cog.level] || 0;
          const pct = Math.round((cnt / cogTotal) * 1000) / 10;
          return {
            ...cog,
            actual_count: cnt,
            actual_pct: pct,
            diff_pct: Math.round((pct - cog.target_pct) * 10) / 10,
          };
        });
      }
    }

    // Scoped topics by category
    const scopedTopicsByCat = {};
    Object.entries(topics_by_category).forEach(([cat, list]) => {
      if (isNL1) {
        scopedTopicsByCat[cat] = list;
      } else if (isLaw && cat === LAW_CATEGORY) {
        scopedTopicsByCat[cat] = list;
      } else if (isNL2Clinical && cat !== LAW_CATEGORY) {
        scopedTopicsByCat[cat] = list;
      }
    });

    const totalScopedTopics = Object.values(scopedTopicsByCat).reduce(
      (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
      0
    );

    const totalScopedQuestions = isNL1
      ? summary.total_questions || 0
      : isLaw
        ? lawRealTotal
        : summary.clinical_questions || 0;

    return {
      summary,
      scopedCategories,
      tasks,
      lawTasksList,
      scopedCognitive,
      heatmap_matrix,
      scopedTopicsByCat,
      totalScopedTopics,
      totalScopedQuestions,
    };
  }, [data, isNL1, isLaw, isNL2Clinical]);

  // Scoped personal readiness
  const scopedReadiness = useMemo(() => {
    if (!readiness) return null;
    const allCats = Array.isArray(readiness.category_readiness) ? readiness.category_readiness : [];
    const allWeak = Array.isArray(readiness.top_weak_topics) ? readiness.top_weak_topics : [];

    if (isNL1) {
      return {
        ...readiness,
        scopedCats: allCats,
        scopedWeakTopics: allWeak,
      };
    }
    if (isLaw) {
      const lawCat = allCats.find((c) => c.category === LAW_CATEGORY) || null;
      const lawWeak = allWeak.filter((wt) => wt.category === LAW_CATEGORY);
      return {
        ...readiness,
        lawCat,
        scopedCats: lawCat ? [lawCat] : [],
        scopedWeakTopics: lawWeak,
      };
    }
    // NL 2 Clinical only
    const clinicalCats = allCats.filter((c) => c.category !== LAW_CATEGORY);
    const clinicalWeak = allWeak.filter((wt) => wt.category !== LAW_CATEGORY);
    return {
      ...readiness,
      scopedCats: clinicalCats,
      scopedWeakTopics: clinicalWeak,
    };
  }, [readiness, isNL1, isLaw]);

  if (loading) {
    return (
      <div className="oa-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
        <div
          className="spinner"
          style={{
            margin: '0 auto 18px',
            width: 36,
            height: 36,
            border: '3px solid var(--oa-well)',
            borderTopColor: 'var(--oa-track-ink)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }}
        />
        <h3 style={{ marginBottom: '6px', color: 'var(--oa-text)' }}>กำลังประมวลผลข้อมูล TOS Analytics...</h3>
        <p style={{ color: 'var(--oa-text-sub)', fontSize: '13.5px', margin: 0 }}>
          วิเคราะห์พิมพ์เขียวเกณฑ์มาตรฐาน ศ.ป.ท. (
          {isLaw ? 'NL กฎหมาย' : isNL1 ? 'NL 1 พื้นฐาน' : 'NL 2 คลินิก'}) เทียบกับคลังข้อสอบจริง
        </p>
      </div>
    );
  }

  if (error || !data || !derived) {
    return (
      <div className="oa-card" style={{ padding: '36px 24px', textAlign: 'center' }}>
        <p style={{ color: 'var(--oa-status-danger)', marginBottom: '14px' }}>
          {error || 'เกิดข้อผิดพลาดในการโหลดข้อมูล'}
        </p>
        <button
          type="button"
          className="oa-btn-primary"
          onClick={() => setRetryTick((t) => t + 1)}
        >
          ลองใหม่อีกครั้ง
        </button>
      </div>
    );
  }

  const {
    scopedCategories,
    tasks,
    lawTasksList,
    scopedCognitive,
    heatmap_matrix,
    scopedTopicsByCat,
    totalScopedTopics,
    totalScopedQuestions,
  } = derived;

  const taskHeaders = (tasks || []).map((t) => t.task);

  const getCellStyle = (count) => {
    if (!count || count === 0) {
      return { bg: 'var(--oa-well)', fg: 'var(--oa-text-muted)', border: '1px solid transparent' };
    }
    if (count < 10) {
      return { bg: 'var(--oa-track-tint)', fg: 'var(--oa-text)', border: '1px solid var(--oa-track-border)' };
    }
    if (count < 30) {
      return {
        bg: isNL1 ? 'rgba(15, 118, 110, 0.22)' : 'rgba(29, 78, 216, 0.22)',
        fg: 'var(--oa-text)',
        border: '1px solid var(--oa-track-border)',
      };
    }
    if (count < 60) {
      return {
        bg: isNL1 ? 'rgba(15, 118, 110, 0.56)' : 'rgba(29, 78, 216, 0.52)',
        fg: '#FFFFFF',
        border: '1px solid transparent',
      };
    }
    if (count < 100) {
      return {
        bg: isNL1 ? 'rgba(15, 118, 110, 0.78)' : 'rgba(29, 78, 216, 0.76)',
        fg: '#FFFFFF',
        border: '1px solid transparent',
      };
    }
    return { bg: 'var(--oa-track-solid)', fg: '#FFFFFF', border: '1px solid transparent' };
  };

  // Filtered topics for explorer
  const allTopicItems = [];
  Object.entries(scopedTopicsByCat).forEach(([cat, tList]) => {
    if (selectedCategoryFilter === 'ALL' || selectedCategoryFilter === cat) {
      (tList || []).forEach((t) => allTopicItems.push({ ...t, category: cat }));
    }
  });

  const filteredTopics = allTopicItems.filter(
    (t) =>
      t.topic.toLowerCase().includes(searchTopic.toLowerCase()) ||
      t.category.toLowerCase().includes(searchTopic.toLowerCase())
  );

  const trackTitle = isLaw
    ? 'TOS Analytics · NL กฎหมายและจรรยาบรรณ'
    : isNL1
      ? 'TOS Analytics · NL 1 วิทยาศาสตร์พื้นฐาน'
      : 'TOS Analytics · NL 2 คลินิกทันตกรรม';

  const trackBadge = isLaw
    ? 'ศ.ป.ท. Dental Jurisprudence Blueprint'
    : isNL1
      ? 'ศ.ป.ท. NL 1 Basic Sciences Blueprint'
      : 'ศ.ป.ท. NL 2 Clinical Blueprint 2563';

  const trackDesc = isLaw
    ? `วิเคราะห์สัดส่วนข้อสอบจริงหมวดกฎหมายและจรรยาบรรณวิชาชีพ ${totalScopedQuestions.toLocaleString()} ข้อ แยกตาม 4 หมวดกฎหมายหลัก ระดับพฤติกรรม R / A / P และหัวข้อ Must-Know`
    : isNL1
      ? `พิมพ์เขียวเกณฑ์มาตรฐาน NL 1 วิทยาศาสตร์การแพทย์และทันตกรรมพื้นฐาน 10 สาขา, 4 Sections และระดับพฤติกรรม R 30% / A 40% / P 30% (ข้อสอบจริงในคลัง ${totalScopedQuestions.toLocaleString()} ข้อ)`
      : `วิเคราะห์ความสอดคล้องระหว่างเกณฑ์มาตรฐาน NL 2 คลินิก (TOS 2563) กับข้อสอบคลินิกจริง ${totalScopedQuestions.toLocaleString()} ข้อ ครบ 10 สาขาคลินิก และ 5 สมรรถนะ (แยกวิชากฎหมายออกชัดเจน)`;

  const readinessHeadlinePct = isLaw
    ? scopedReadiness?.lawCat?.accuracy ?? null
    : scopedReadiness?.summary?.unique_answered > 0
      ? scopedReadiness.summary.weighted_accuracy_pct
      : null;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* ── Header & KPI Banner ─────────────────────── */}
      <div className="oa-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <span className="oa-badge oa-badge-track" style={{ marginBottom: '10px' }}>
              {isLaw ? <Scale size={13} /> : <Shield size={13} />}
              <span>{trackBadge}</span>
            </span>
            <h2
              style={{
                fontSize: 'clamp(1.2rem, 2.2vw, 1.55rem)',
                fontWeight: 700,
                margin: '0 0 6px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                color: 'var(--oa-text)',
              }}
            >
              <BarChart3 size={22} style={{ color: 'var(--oa-track-ink)', flexShrink: 0 }} />
              <span>{trackTitle}</span>
            </h2>
            <p style={{ color: 'var(--oa-text-sub)', fontSize: '13.5px', maxWidth: '780px', margin: 0, lineHeight: 1.6 }}>
              {trackDesc}
            </p>
          </div>

          {/* Track-scoped Quick Stats Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 155px), 1fr))',
              gap: '10px',
              width: '100%',
            }}
          >
            <div
              style={{
                background: 'var(--oa-well)',
                padding: '14px 12px',
                borderRadius: '12px',
                border: '1px solid var(--oa-border)',
                textAlign: 'center',
              }}
            >
              <div className="oa-tabular" style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--oa-track-ink)' }}>
                {totalScopedQuestions.toLocaleString()}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--oa-text-muted)', marginTop: '2px' }}>
                {isLaw ? 'ข้อสอบกฎหมายจริง' : isNL1 ? 'ข้อสอบ NL 1 จริง' : 'ข้อสอบคลินิกจริง'}
              </div>
            </div>

            <div
              style={{
                background: 'var(--oa-well)',
                padding: '14px 12px',
                borderRadius: '12px',
                border: '1px solid var(--oa-border)',
                textAlign: 'center',
              }}
            >
              <div className="oa-tabular" style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--oa-text)' }}>
                {isLaw ? `${lawTasksList.length || 4} หมวด` : `${scopedCategories.length} สาขา`}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--oa-text-muted)', marginTop: '2px' }}>
                {isLaw ? 'ขอบเขต พ.ร.บ. & จรรยาบรรณ' : isNL1 ? 'วิทยาศาสตร์พื้นฐาน' : 'สาขาคลินิกทันตกรรม'}
              </div>
            </div>

            <div
              style={{
                background: 'var(--oa-well)',
                padding: '14px 12px',
                borderRadius: '12px',
                border: '1px solid var(--oa-border)',
                textAlign: 'center',
              }}
            >
              <div className="oa-tabular" style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--oa-text)' }}>
                {isLaw ? '30 ข้อ / 45 น.' : '300 ข้อ / รอบ'}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--oa-text-muted)', marginTop: '2px' }}>
                รูปแบบสอบ ศ.ป.ท.
              </div>
            </div>

            <div
              style={{
                background: 'var(--oa-well)',
                padding: '14px 12px',
                borderRadius: '12px',
                border: '1px solid var(--oa-border)',
                textAlign: 'center',
              }}
            >
              <div className="oa-tabular" style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--oa-text)' }}>
                {totalScopedTopics}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--oa-text-muted)', marginTop: '2px' }}>
                Must-Know Topics
              </div>
            </div>
          </div>

          {isNL1 && totalScopedQuestions === 0 && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                background: 'var(--oa-well)',
                border: '1px solid var(--oa-border)',
                color: 'var(--oa-text-sub)',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Info size={16} style={{ color: 'var(--oa-track-ink)', flexShrink: 0 }} />
              <span>ตารางด้านล่างแสดงพิมพ์เขียวเป้าหมาย ศ.ป.ท. NL 1 เต็มรูปแบบ</span>
            </div>
          )}
        </div>

        {/* Sub Navigation Segmented Control (Wraps cleanly on mobile 390px!) */}
        <div className="oa-mode-bar" style={{ marginTop: '16px', marginBottom: 0, paddingTop: '14px', borderTop: '1px solid var(--oa-border)' }}>
          <div className="oa-seg-control" role="tablist" aria-label="มุมมองวิเคราะห์ TOS">
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'benchmark'}
              onClick={() => setActiveSubTab('benchmark')}
              className={`oa-seg-btn ${activeSubTab === 'benchmark' ? 'active' : ''}`}
            >
              <BarChart3 size={15} /> เทียบเกณฑ์ ศ.ป.ท.
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'readiness'}
              onClick={() => setActiveSubTab('readiness')}
              className={`oa-seg-btn ${activeSubTab === 'readiness' ? 'active' : ''}`}
            >
              <Target size={15} /> ความพร้อมของฉัน
              {readinessHeadlinePct !== null && (
                <span
                  className={`oa-badge oa-tabular ${readinessHeadlinePct >= 60 ? 'oa-badge-pass' : 'oa-badge-danger'}`}
                  style={{ padding: '1px 7px', fontSize: '11px' }}
                >
                  {readinessHeadlinePct}%
                </span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'heatmap'}
              onClick={() => setActiveSubTab('heatmap')}
              className={`oa-seg-btn ${activeSubTab === 'heatmap' ? 'active' : ''}`}
            >
              <Layers size={15} /> {isLaw ? 'สัดส่วน 4 หมวดกฎหมาย' : 'Coverage Heatmap'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'topics'}
              onClick={() => setActiveSubTab('topics')}
              className={`oa-seg-btn ${activeSubTab === 'topics' ? 'active' : ''}`}
            >
              <BookOpen size={15} /> Must-Know ({totalScopedTopics})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'ml_coach'}
              onClick={() => setActiveSubTab('ml_coach')}
              className={`oa-seg-btn ${activeSubTab === 'ml_coach' ? 'active' : ''}`}
            >
              <Brain size={15} /> ML Coach &amp; เทรนด์
            </button>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════
         VIEW 1: BENCHMARK COMPARISON
      ════════════════════════════════════════════════ */}
      {activeSubTab === 'benchmark' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Cognitive Levels Comparison Cards */}
          <div className="oa-card" style={{ padding: '20px' }}>
            <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
              <Award size={18} style={{ color: 'var(--oa-track-ink)' }} /> ระดับพฤติกรรมการเรียนรู้ (Cognitive Domains)
            </h3>
            <p className="oa-section-sub" style={{ marginBottom: '16px' }}>
              {isLaw
                ? 'สัดส่วนข้อสอบจริงหมวดกฎหมายจำแนกตาม Bloom’s Taxonomy (Recall / Application / Problem Solving)'
                : `สัดส่วนข้อสอบจริงในระบบจำแนกตาม Bloom’s Taxonomy เทียบกับพิมพ์เขียว ศ.ป.ท. (${isNL1 ? 'R 30% : A 40% : P 30%' : 'R 17.3% : A 29.7% : P 53.0%'})`}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '12px' }}>
              {scopedCognitive.map((cog) => {
                const isNear = Math.abs(cog.diff_pct) <= 5.0;
                return (
                  <div
                    key={cog.level}
                    style={{
                      background: 'var(--oa-well)',
                      padding: '16px',
                      borderRadius: '12px',
                      border: '1px solid var(--oa-border)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                      <div>
                        <span className="oa-tabular" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--oa-track-ink)' }}>
                          {cog.level}
                        </span>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--oa-text)' }}>{cog.name}</div>
                      </div>
                      {!isLaw && (
                        <span className={`oa-badge oa-tabular ${isNear ? 'oa-badge-pass' : 'oa-badge-warn'}`}>
                          {cog.diff_pct >= 0 ? `+${cog.diff_pct}%` : `${cog.diff_pct}%`}
                        </span>
                      )}
                    </div>

                    <div
                      className="oa-tabular"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12.5px',
                        color: 'var(--oa-text-sub)',
                        margin: '10px 0 6px',
                      }}
                    >
                      <span>
                        ในคลัง: <strong>{cog.actual_count.toLocaleString()} ข้อ ({cog.actual_pct}%)</strong>
                      </span>
                      {!isLaw && (
                        <span>
                          เกณฑ์: <strong>{cog.target_pct}%</strong>
                        </span>
                      )}
                    </div>

                    <div style={{ height: '7px', width: '100%', background: 'var(--oa-border)', borderRadius: '99px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(100, cog.actual_pct)}%`,
                          background: 'var(--oa-track-ink)',
                          borderRadius: '99px',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Law Track: 4 Law Domains Breakdown OR NL1/NL2: 10 Categories Table */}
          {isLaw ? (
            <div className="oa-card" style={{ padding: '20px' }}>
              <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
                <Scale size={18} style={{ color: 'var(--oa-track-ink)' }} /> สัดส่วนข้อสอบจริงตาม 4 หมวดกฎหมายและจรรยาบรรณ
              </h3>
              <p className="oa-section-sub" style={{ marginBottom: '16px' }}>
                วิเคราะห์จากคลังข้อสอบจริง ศ.ป.ท. ทั้งหมด {totalScopedQuestions.toLocaleString()} ข้อ (สอบรอบละ 30 ข้อ / 45 นาที · เกณฑ์ผ่าน 60%)
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {lawTasksList.map((lt) => (
                  <div
                    key={lt.task}
                    style={{
                      background: 'var(--oa-well)',
                      border: '1px solid var(--oa-border)',
                      borderRadius: '12px',
                      padding: '14px 16px',
                    }}
                  >
                    <div
                      className="oa-tabular"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        flexWrap: 'wrap',
                        marginBottom: '8px',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--oa-text)' }}>{lt.task}</span>
                      <span className="oa-badge oa-badge-track">
                        {lt.actual_count} ข้อ ({lt.actual_pct}%)
                      </span>
                    </div>
                    <div style={{ height: '8px', width: '100%', background: 'var(--oa-border)', borderRadius: '99px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(100, lt.actual_pct)}%`,
                          background: 'var(--oa-track-ink)',
                          borderRadius: '99px',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="oa-card" style={{ padding: '20px' }}>
                <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
                  <Layers size={18} style={{ color: 'var(--oa-track-ink)' }} />{' '}
                  {isNL1
                    ? '10 สาขาวิชาวิทยาศาสตร์พื้นฐาน (NL 1): เป้าหมาย TOS vs ข้อสอบจริง'
                    : 'ภาควิทยาคลินิก 10 สาขาวิชา (NL 2): เป้าหมาย TOS vs ข้อสอบจริง'}
                </h3>
                <p className="oa-section-sub" style={{ marginBottom: '16px' }}>
                  เปรียบเทียบโควตา 300 ข้อ (1 รอบสอบ) กับจำนวนข้อสอบจริงในฐานข้อมูล {totalScopedQuestions.toLocaleString()} ข้อ
                </p>

                <div style={{ overflowX: 'auto' }}>
                  <table className="oa-tabular" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--oa-border-hover)', textAlign: 'left', color: 'var(--oa-text-muted)' }}>
                        <th style={{ padding: '10px 12px' }}>สาขาวิชา</th>
                        <th style={{ padding: '10px 8px', textAlign: 'center' }}>เป้าหมาย TOS (300 ข้อ)</th>
                        <th style={{ padding: '10px 8px', textAlign: 'center' }}>ในคลังข้อสอบจริง</th>
                        <th style={{ padding: '10px 8px', textAlign: 'center' }}>สัดส่วนจริง</th>
                        <th style={{ padding: '10px 8px', textAlign: 'center' }}>ส่วนต่าง</th>
                        <th style={{ padding: '10px 12px', textAlign: 'right' }}>สถานะ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scopedCategories.map((cat) => {
                        const isBalanced = cat.status === 'Balanced';
                        const isHigh = cat.status === 'High';
                        return (
                          <tr key={cat.category} style={{ borderBottom: '1px solid var(--oa-border)' }}>
                            <td style={{ padding: '12px', fontWeight: 600, color: 'var(--oa-text)' }}>{cat.category}</td>
                            <td style={{ padding: '12px 8px', textAlign: 'center', color: 'var(--oa-text-sub)' }}>
                              {cat.target_count} ข้อ ({cat.target_pct}%)
                            </td>
                            <td style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 700, color: 'var(--oa-text)' }}>
                              {cat.actual_count} ข้อ
                            </td>
                            <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <span>{cat.actual_pct}%</span>
                                <div style={{ width: '52px', height: '6px', background: 'var(--oa-well)', borderRadius: '99px', overflow: 'hidden' }}>
                                  <div
                                    style={{
                                      width: `${Math.min(100, (cat.actual_pct / 20) * 100)}%`,
                                      height: '100%',
                                      background: 'var(--oa-track-ink)',
                                    }}
                                  />
                                </div>
                              </div>
                            </td>
                            <td
                              style={{
                                padding: '12px 8px',
                                textAlign: 'center',
                                fontWeight: 600,
                                color:
                                  cat.diff_pct > 0
                                    ? 'var(--oa-status-pass)'
                                    : cat.diff_pct < -2
                                      ? 'var(--oa-status-warn)'
                                      : 'var(--oa-text-sub)',
                              }}
                            >
                              {cat.diff_pct > 0 ? `+${cat.diff_pct}%` : `${cat.diff_pct}%`}
                            </td>
                            <td style={{ padding: '12px', textAlign: 'right' }}>
                              <span
                                className={`oa-badge ${
                                  isBalanced ? 'oa-badge-pass' : isHigh ? 'oa-badge-track' : 'oa-badge-warn'
                                }`}
                              >
                                {isBalanced ? 'สมดุลตรงเกณฑ์' : isHigh ? 'คลังหนาแน่น' : 'พอดีเกณฑ์'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tasks / Sections Breakdown */}
              <div className="oa-card" style={{ padding: '20px' }}>
                <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
                  <TrendingUp size={18} style={{ color: 'var(--oa-track-ink)' }} />{' '}
                  {isNL1 ? '4 Sections ตามเกณฑ์ ศ.ป.ท. NL 1' : '5 สมรรถนะทางคลินิก (Clinical Tasks)'}
                </h3>
                <p className="oa-section-sub" style={{ marginBottom: '16px' }}>
                  สัดส่วนข้อสอบจริงเทียบกับเกณฑ์สมรรถนะ ศ.ป.ท.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '12px' }}>
                  {tasks.map((t) => (
                    <div
                      key={t.task}
                      style={{
                        background: 'var(--oa-well)',
                        padding: '15px',
                        borderRadius: '12px',
                        border: '1px solid var(--oa-border)',
                      }}
                    >
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--oa-text)', marginBottom: '6px', minHeight: '38px' }}>
                        {t.task}
                      </div>
                      <div
                        className="oa-tabular"
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}
                      >
                        <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--oa-text)' }}>
                          {t.actual_count} ข้อ
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--oa-text-sub)' }}>เป้าหมาย {t.target_pct}%</span>
                      </div>
                      <div
                        className="oa-tabular"
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '12px',
                          color: 'var(--oa-text-muted)',
                          marginBottom: '6px',
                        }}
                      >
                        <span>
                          สัดส่วนจริง: <strong>{t.actual_pct}%</strong>
                        </span>
                        <span
                          style={{
                            color: t.diff_pct >= 0 ? 'var(--oa-status-pass)' : 'var(--oa-status-warn)',
                            fontWeight: 600,
                          }}
                        >
                          {t.diff_pct >= 0 ? `+${t.diff_pct}%` : `${t.diff_pct}%`}
                        </span>
                      </div>
                      <div style={{ height: '6px', width: '100%', background: 'var(--oa-border)', borderRadius: '99px', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${Math.min(100, (t.actual_pct / 35) * 100)}%`,
                            background: 'var(--oa-track-ink)',
                            borderRadius: '99px',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════
         VIEW 2: COVERAGE HEATMAP (MATRIX)
      ════════════════════════════════════════════════ */}
      {activeSubTab === 'heatmap' && (
        <div className="oa-card" style={{ padding: '20px' }}>
          {isLaw ? (
            <>
              <div style={{ marginBottom: '16px' }}>
                <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
                  <Scale size={18} style={{ color: 'var(--oa-track-ink)' }} /> ความครอบคลุมข้อสอบกฎหมายตาม 4 หมวด พ.ร.บ.
                </h3>
                <p className="oa-section-sub">
                  เปรียบเทียบจำนวนข้อสอบจริงและน้ำหนักการออกสอบในแต่ละหมวดกฎหมาย (รวม {totalScopedQuestions} ข้อจริง)
                </p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '12px' }}>
                {lawTasksList.map((lt) => (
                  <div
                    key={lt.task}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      background: 'var(--oa-well)',
                      border: '1px solid var(--oa-track-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '10px',
                    }}
                  >
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--oa-text)' }}>{lt.task}</div>
                    <div className="oa-tabular" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--oa-track-ink)' }}>
                        {lt.actual_count} ข้อ
                      </span>
                      <span className="oa-badge oa-badge-track">{lt.actual_pct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '16px',
                }}
              >
                <div>
                  <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
                    <Layers size={18} style={{ color: 'var(--oa-track-ink)' }} /> 2D Coverage Heatmap: 10 สาขาวิชา ×{' '}
                    {taskHeaders.length} {isNL1 ? 'Sections' : 'สมรรถนะ'}
                  </h3>
                  <p className="oa-section-sub">
                    ความหนาแน่นของข้อสอบจริงในแต่ละช่องพิกัด ยิ่งสีเข้มแสดงว่ามีข้อสอบสะสมมาก
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--oa-text-sub)' }}>
                  <span>น้อย</span>
                  {[5, 18, 45, 80, 120].map((sample) => {
                    const st = getCellStyle(sample);
                    return (
                      <span
                        key={sample}
                        style={{
                          width: 14,
                          height: 14,
                          background: st.bg,
                          border: st.border,
                          borderRadius: 3,
                          display: 'inline-block',
                        }}
                      />
                    );
                  })}
                  <span>มาก (&gt;100)</span>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="oa-tabular" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'center' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--oa-border-hover)', color: 'var(--oa-text-muted)' }}>
                      <th style={{ padding: '10px 12px', textAlign: 'left', minWidth: '180px' }}>
                        สาขาวิชา \ {isNL1 ? 'Section' : 'สมรรถนะ'}
                      </th>
                      {taskHeaders.map((th, idx) => (
                        <th key={th} style={{ padding: '10px 6px' }}>
                          {isNL1
                            ? `Section ${idx + 1}`
                            : th
                                .replace('การสร้างเสริมสุขภาพและการป้องกัน', 'Task 1: ป้องกัน')
                                .replace('การเกิดและการดำเนินโรค', 'Task 2: กลไกโรค')
                                .replace('การวินิจฉัยโรค', 'Task 3: วินิจฉัย')
                                .replace('การจัดการและการรักษาผู้ป่วย', 'Task 4: วางแผนรักษา')
                                .replace('ขั้นตอนและวิธีการรักษา', 'Task 5: หัตถการ')}
                        </th>
                      ))}
                      <th style={{ padding: '10px 10px', fontWeight: 700, color: 'var(--oa-text)' }}>รวมสาขา</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scopedCategories.map((cat) => {
                      const catMatrix = heatmap_matrix[cat.category] || {};
                      const rowTotal = taskHeaders.reduce((sum, th) => sum + (catMatrix[th] || 0), 0);
                      return (
                        <tr key={cat.category} style={{ borderBottom: '1px solid var(--oa-border)' }}>
                          <td style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--oa-text)' }}>
                            {cat.category}
                          </td>
                          {taskHeaders.map((th) => {
                            const cnt = catMatrix[th] || 0;
                            const cellStyle = getCellStyle(cnt);
                            return (
                              <td key={th} style={{ padding: '6px' }}>
                                <div
                                  style={{
                                    background: cellStyle.bg,
                                    padding: '8px 4px',
                                    borderRadius: '7px',
                                    fontWeight: cnt > 0 ? 700 : 400,
                                    color: cellStyle.fg,
                                    border: cellStyle.border,
                                  }}
                                >
                                  {cnt}
                                </div>
                              </td>
                            );
                          })}
                          <td style={{ padding: '8px 10px', fontWeight: 800, color: 'var(--oa-track-ink)' }}>
                            {rowTotal}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════
         VIEW 3: MUST-KNOW TOPICS EXPLORER
      ════════════════════════════════════════════════ */}
      {activeSubTab === 'topics' && (
        <div className="oa-card" style={{ padding: '20px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
              <BookOpen size={18} style={{ color: 'var(--oa-track-ink)' }} /> คลังหัวข้อย่อย Must-Know ({filteredTopics.length} หัวข้อ)
            </h3>
            <p className="oa-section-sub">
              {isLaw
                ? 'หัวข้อกฎหมายและจรรยาบรรณที่ออกสอบซ้ำบ่อยตามคู่มือ ศ.ป.ท.'
                : 'สำรวจข้อสอบที่จัดกลุ่มตามหัวข้อโรค กลไก และหัตถการตามพิมพ์เขียวอย่างเจาะจง'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--oa-text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                className="oa-input"
                value={searchTopic}
                onChange={(e) => setSearchTopic(e.target.value)}
                placeholder={
                  isLaw
                    ? 'ค้นหาหัวข้อกฎหมาย (เช่น โฆษณา, ใบอนุญาต, ทันตนิติเวช)...'
                    : 'ค้นหาชื่อหัวข้อ (เช่น VPT, MRD, Ludwig, Biologic Width)...'
                }
                style={{ width: '100%', paddingLeft: '36px' }}
              />
            </div>

            {!isLaw && (
              <select
                className="oa-select"
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                style={{ minWidth: '220px', flex: '0 1 260px' }}
              >
                <option value="ALL">ทุกสาขาวิชา ({scopedCategories.length} สาขา)</option>
                {scopedCategories.map((c) => (
                  <option key={c.category} value={c.category}>
                    {c.category}
                  </option>
                ))}
              </select>
            )}
          </div>

          {filteredTopics.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--oa-text-muted)', padding: '28px 12px', fontSize: '13.5px' }}>
              ไม่พบหัวข้อ Must-Know ที่ตรงกับคำค้นหา
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '10px' }}>
              {filteredTopics.map((t, idx) => (
                <div
                  key={`${t.category}-${t.topic}-${idx}`}
                  style={{
                    background: 'var(--oa-well)',
                    border: '1px solid var(--oa-border)',
                    borderRadius: '12px',
                    padding: '14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--oa-text)', marginBottom: '3px' }}>
                      {t.topic}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--oa-text-muted)' }}>{t.category}</div>
                  </div>
                  <span className="oa-badge oa-badge-track oa-tabular">{t.count} ข้อ</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════
         VIEW 4: PERSONAL TOS READINESS & HIGH-ROI REMEDIATION
      ════════════════════════════════════════════════ */}
      {activeSubTab === 'readiness' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {!user ? (
            <div className="oa-card" style={{ padding: '36px 24px', textAlign: 'center' }}>
              <Target size={34} style={{ color: 'var(--oa-track-ink)', marginBottom: '10px' }} />
              <h3 style={{ margin: '0 0 6px 0', color: 'var(--oa-text)' }}>
                เข้าสู่ระบบเพื่อดูแผนที่ความพร้อมรายบุคคล (My Readiness)
              </h3>
              <p style={{ color: 'var(--oa-text-sub)', fontSize: '14px', maxWidth: '520px', margin: '0 auto' }}>
                ระบบจะนำคะแนนจริงจากการทำข้อสอบทุกครั้งมาซ้อนทับกับพิมพ์เขียว ศ.ป.ท. เพื่อคาดการณ์คะแนนสอบและจัดชุดซ่อมเฉพาะจุดให้คุณ
              </p>
            </div>
          ) : loadingReadiness && !scopedReadiness ? (
            <div className="oa-card" style={{ padding: '36px 24px', textAlign: 'center', color: 'var(--oa-text-sub)' }}>
              กำลังวิเคราะห์ความพร้อมเทียบพิมพ์เขียว ศ.ป.ท. ...
            </div>
          ) : scopedReadiness ? (
            <>
              {isLaw ? (
                /* Law-scoped Personal Readiness */
                <div className="oa-card" style={{ padding: '20px' }}>
                  <h3 className="oa-section-title" style={{ marginBottom: '12px' }}>
                    <Scale size={18} style={{ color: 'var(--oa-track-ink)' }} /> ความพร้อมส่วนบุคคล · NL กฎหมายและจรรยาบรรณ
                  </h3>
                  {scopedReadiness.lawCat ? (
                    (() => {
                      const cat = scopedReadiness.lawCat;
                      const meta = READINESS_STATUS_META[cat.status] || READINESS_STATUS_META.unpracticed;
                      return (
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                            gap: '12px',
                          }}
                        >
                          <div style={{ background: 'var(--oa-well)', padding: '16px', borderRadius: '12px', border: '1px solid var(--oa-border)' }}>
                            <div style={{ fontSize: '12px', color: 'var(--oa-text-muted)', marginBottom: '4px' }}>ความแม่นยำวิชากฎหมาย</div>
                            <div className="oa-tabular" style={{ fontSize: '1.8rem', fontWeight: 800, color: meta.color }}>
                              {cat.accuracy !== null ? `${cat.accuracy}%` : 'ยังไม่ทำ'}
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--oa-text-sub)' }}>เกณฑ์ผ่าน ศ.ป.ท.: 60.0%</div>
                          </div>
                          <div style={{ background: 'var(--oa-well)', padding: '16px', borderRadius: '12px', border: '1px solid var(--oa-border)' }}>
                            <div style={{ fontSize: '12px', color: 'var(--oa-text-muted)', marginBottom: '4px' }}>ความครอบคลุมคลังจริง</div>
                            <div className="oa-tabular" style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--oa-track-ink)' }}>
                              {cat.coverage_pct}%
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--oa-text-sub)' }}>
                              ทำแล้ว {cat.unique_answered} / {cat.total_in_bank} ข้อ
                            </div>
                          </div>
                          <div style={{ background: 'var(--oa-well)', padding: '16px', borderRadius: '12px', border: '1px solid var(--oa-border)' }}>
                            <div style={{ fontSize: '12px', color: 'var(--oa-text-muted)', marginBottom: '4px' }}>สถานะความพร้อม</div>
                            <div style={{ marginTop: '8px' }}>
                              <span
                                className="oa-badge"
                                style={{ background: meta.bg, color: meta.color, borderColor: 'transparent', fontSize: '13px', padding: '5px 12px' }}
                              >
                                {meta.label}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <p style={{ color: 'var(--oa-text-sub)', fontSize: '13.5px', margin: 0 }}>
                      ยังไม่มีประวัติการทำข้อสอบกฎหมาย — เริ่มฝึกทำชุดแรกเพื่อดูระดับความพร้อมของคุณ
                    </p>
                  )}
                </div>
              ) : (
                <>
                  {/* NL 1 & NL 2 Clinical Readiness KPI Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '12px' }}>
                    <div className="oa-card" style={{ padding: '18px' }}>
                      <div style={{ fontSize: '12.5px', color: 'var(--oa-text-muted)', marginBottom: '4px' }}>ความแม่นยำถ่วงน้ำหนัก TOS</div>
                      <div
                        className="oa-tabular"
                        style={{
                          fontSize: '1.85rem',
                          fontWeight: 800,
                          color:
                            scopedReadiness.summary.weighted_accuracy_pct >= 60
                              ? 'var(--oa-status-pass)'
                              : 'var(--oa-status-danger)',
                        }}
                      >
                        {scopedReadiness.summary.weighted_accuracy_pct}%
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--oa-text-sub)' }}>
                        เกณฑ์ผ่าน ศ.ป.ท.: 60.0%
                      </div>
                    </div>

                    <div className="oa-card" style={{ padding: '18px' }}>
                      <div style={{ fontSize: '12.5px', color: 'var(--oa-text-muted)', marginBottom: '4px' }}>ดัชนีความพร้อมรวม</div>
                      <div className="oa-tabular" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--oa-track-ink)' }}>
                        {scopedReadiness.summary.projected_nl_score}%
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--oa-text-sub)' }}>
                        ทำแล้ว {scopedReadiness.summary.unique_answered.toLocaleString()} ข้อ ({scopedReadiness.summary.coverage_pct}%)
                      </div>
                    </div>

                    <div className="oa-card" style={{ padding: '18px' }}>
                      <div style={{ fontSize: '12.5px', color: 'var(--oa-text-muted)', marginBottom: '4px' }}>ความแม่นยำรวมล่าสุด</div>
                      <div className="oa-tabular" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--oa-text)' }}>
                        {scopedReadiness.summary.overall_accuracy}%
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--oa-text-sub)' }}>
                        ถูก {scopedReadiness.summary.unique_correct.toLocaleString()} ข้อ · {scopedReadiness.summary.total_attempts.toLocaleString()} ครั้ง
                      </div>
                    </div>

                    <div className="oa-card" style={{ padding: '18px' }}>
                      <div style={{ fontSize: '12.5px', color: 'var(--oa-text-muted)', marginBottom: '4px' }}>สาขาที่ต้องเร่งซ่อม</div>
                      <div className="oa-tabular" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--oa-status-warn)' }}>
                        {scopedReadiness.scopedCats.filter((c) => c.status === 'critical').length} สาขา
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--oa-text-sub)' }}>
                        ยังไม่เคยฝึก {scopedReadiness.scopedCats.filter((c) => c.status === 'unpracticed').length} สาขา
                      </div>
                    </div>
                  </div>

                  {/* Cognitive & Task Readiness */}
                  <div className="oa-two-col-grid">
                    <div className="oa-card" style={{ padding: '18px' }}>
                      <h3 className="oa-section-title" style={{ marginBottom: '12px' }}>
                        <Award size={18} style={{ color: 'var(--oa-track-ink)' }} /> ความพร้อมตามระดับ R / A / P
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {(scopedReadiness.cognitive_readiness || []).map((cog) => {
                          const meta = READINESS_STATUS_META[cog.status] || READINESS_STATUS_META.unpracticed;
                          return (
                            <div
                              key={cog.level}
                              style={{
                                background: 'var(--oa-well)',
                                padding: '12px',
                                borderRadius: '10px',
                                border: '1px solid var(--oa-border)',
                              }}
                            >
                              <div className="oa-tabular" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                                <span>
                                  <strong>{cog.level}</strong> — {cog.name}
                                </span>
                                <strong style={{ color: meta.color }}>
                                  {cog.accuracy !== null ? `${cog.accuracy}%` : 'ยังไม่ทำ'}
                                </strong>
                              </div>
                              <div style={{ height: '6px', background: 'var(--oa-border)', borderRadius: '99px', overflow: 'hidden' }}>
                                <div style={{ width: `${cog.accuracy || 0}%`, height: '100%', background: meta.color }} />
                              </div>
                              <div style={{ fontSize: '12px', color: 'var(--oa-text-muted)', marginTop: '4px' }}>
                                ทำแล้ว {cog.unique_answered}/{cog.total_in_bank} ข้อ (ถูก {cog.correct} ข้อ)
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="oa-card" style={{ padding: '18px' }}>
                      <h3 className="oa-section-title" style={{ marginBottom: '12px' }}>
                        <Activity size={18} style={{ color: 'var(--oa-track-ink)' }} /> ความพร้อมตาม{' '}
                        {isNL1 ? '4 Sections (NL 1)' : '5 สมรรถนะ (Clinical Tasks)'}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {(scopedReadiness.task_readiness || []).map((task) => {
                          const meta = READINESS_STATUS_META[task.status] || READINESS_STATUS_META.unpracticed;
                          return (
                            <div key={task.task}>
                              <div className="oa-tabular" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '4px', gap: '8px' }}>
                                <span style={{ color: 'var(--oa-text)' }}>
                                  {task.task} <span style={{ color: 'var(--oa-text-muted)' }}>({task.target_pct}%)</span>
                                </span>
                                <strong style={{ color: meta.color, whiteSpace: 'nowrap' }}>
                                  {task.accuracy !== null ? `${task.accuracy}% (${task.unique_answered})` : 'ยังไม่ทำ'}
                                </strong>
                              </div>
                              <div style={{ height: '6px', background: 'var(--oa-border)', borderRadius: '99px', overflow: 'hidden' }}>
                                <div style={{ width: `${task.accuracy || 0}%`, height: '100%', background: meta.color }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* High-ROI Weak Topics Remediation */}
              <div className="oa-card" style={{ padding: '20px' }}>
                <div style={{ marginBottom: '14px' }}>
                  <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
                    <AlertTriangle size={18} style={{ color: 'var(--oa-status-warn)' }} /> จุดอ่อน High-ROI ที่ควรซ่อมด่วน
                  </h3>
                  <p className="oa-section-sub">
                    หัวข้อที่ฝึกซ่อมแล้วช่วยดันคะแนนสอบขึ้นได้เร็วที่สุด กดจัดชุดซ่อมเฉพาะจุดได้ทันที
                  </p>
                </div>

                {scopedReadiness.scopedWeakTopics.length === 0 ? (
                  <div
                    style={{
                      padding: '20px',
                      textAlign: 'center',
                      color: 'var(--oa-status-pass)',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    <CheckCircle2 size={18} /> ยอดเยี่ยม! คุณผ่านเกณฑ์ความแม่นยำสูงในหัวข้อที่ฝึกแล้ว
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '12px' }}>
                    {scopedReadiness.scopedWeakTopics.map((wt, idx) => (
                      <div
                        key={wt.topic_id}
                        style={{
                          background: 'var(--oa-well)',
                          border: '1px solid var(--oa-border)',
                          borderRadius: '12px',
                          padding: '15px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '12px',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <span className="oa-badge oa-badge-warn oa-tabular">#{idx + 1} ROI {wt.roi_score}</span>
                            <span style={{ fontSize: '12px', color: 'var(--oa-text-muted)' }}>{wt.category}</span>
                          </div>
                          <div style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--oa-text)', marginBottom: '4px' }}>
                            {wt.title_th}
                          </div>
                          <div style={{ fontSize: '12.5px', color: 'var(--oa-text-sub)' }}>{wt.reason_th}</div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {onStartPractice && wt.question_ids?.length > 0 && (
                            <button
                              type="button"
                              disabled={launchingIds === wt.topic_id}
                              onClick={() => handleStartRemediation(wt.topic_id, wt.question_ids)}
                              className="oa-btn-primary"
                              style={{ flex: 1, fontSize: '12.5px', padding: '0 12px' }}
                            >
                              <Zap size={14} />{' '}
                              {launchingIds === wt.topic_id ? 'กำลังโหลด...' : `ติวชุดซ่อม (${wt.question_ids.length} ข้อ)`}
                            </button>
                          )}
                          {onOpenTopic && !isLaw && (
                            <button
                              type="button"
                              onClick={() => onOpenTopic(wt.topic_id)}
                              className="oa-btn-secondary"
                              style={{ fontSize: '12.5px', padding: '0 12px' }}
                            >
                              <BookOpen size={14} /> บทเรียน
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Scoped Categories Readiness Breakdown (NL1 & NL2 Clinical) */}
              {!isLaw && scopedReadiness.scopedCats.length > 0 && (
                <div className="oa-card" style={{ padding: '20px' }}>
                  <h3 className="oa-section-title" style={{ marginBottom: '14px' }}>
                    <TrendingUp size={18} style={{ color: 'var(--oa-status-pass)' }} /> ความพร้อมรายสาขาวิชา ({scopedReadiness.scopedCats.length} สาขา)
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '12px' }}>
                    {scopedReadiness.scopedCats.map((cat) => {
                      const meta = READINESS_STATUS_META[cat.status] || READINESS_STATUS_META.unpracticed;
                      return (
                        <div
                          key={cat.category}
                          style={{
                            background: 'var(--oa-well)',
                            border: '1px solid var(--oa-border)',
                            borderRadius: '12px',
                            padding: '14px',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '6px' }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--oa-text)' }}>{cat.category}</div>
                            <span
                              className="oa-badge"
                              style={{ background: meta.bg, color: meta.color, borderColor: 'transparent', fontSize: '11px' }}
                            >
                              {meta.label}
                            </span>
                          </div>
                          <div
                            className="oa-tabular"
                            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--oa-text-sub)', marginBottom: '6px' }}
                          >
                            <span>
                              น้ำหนัก {cat.target_pct}% · ทำแล้ว {cat.unique_answered}/{cat.total_in_bank} ({cat.coverage_pct}%)
                            </span>
                            <strong style={{ color: meta.color }}>{cat.accuracy !== null ? `${cat.accuracy}%` : '-'}</strong>
                          </div>
                          <div style={{ height: '6px', background: 'var(--oa-border)', borderRadius: '99px', overflow: 'hidden', marginBottom: '8px' }}>
                            <div style={{ width: `${cat.accuracy || 0}%`, height: '100%', background: meta.color }} />
                          </div>
                          {onOpenTopic && cat.recommended_topic_ids?.length > 0 && (
                            <button
                              type="button"
                              onClick={() => onOpenTopic(cat.recommended_topic_ids[0])}
                              className="oa-btn-secondary"
                              style={{ fontSize: '12px', padding: '0 12px' }}
                            >
                              <BookOpen size={13} /> ทบทวนหัวข้อหลัก
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
      {activeSubTab === 'ml_coach' && (
        <MLIntelligencePanel
          activeTrack={resolvedTrack}
          apiLevel={apiLevel}
          onLaunchIds={handleStartRemediation}
          launchingIds={launchingIds}
          onOpenTopic={onOpenTopic}
        />
      )}
    </div>
  );
}
