import React, { useState, useEffect } from 'react';
import {
  BarChart3, CheckCircle2, TrendingUp, Layers, BookOpen,
  Search, Shield, Filter, ChevronRight, HelpCircle,
  Activity, Award, PieChart, PlayCircle, Info, Target, Zap, AlertTriangle
} from 'lucide-react';
import { API_BASE } from '../config';
import { useAuth } from '../contexts/AuthContext';

const READINESS_STATUS_META = {
  ready: { label: 'พร้อมสอบ (>=75%)', color: 'var(--ink-emerald)', bg: 'rgba(16, 185, 129, 0.14)', border: 'rgba(16, 185, 129, 0.35)' },
  borderline: { label: 'ก้ำกึ่ง (60-74%)', color: 'var(--ink-amber)', bg: 'rgba(245, 158, 11, 0.14)', border: 'rgba(245, 158, 11, 0.35)' },
  critical: { label: 'ต้องเร่งซ่อม (<60%)', color: 'var(--ink-rose)', bg: 'rgba(239, 68, 68, 0.14)', border: 'rgba(239, 68, 68, 0.35)' },
  unpracticed: { label: 'ยังไม่เคยฝึก', color: 'var(--text-muted)', bg: 'var(--surface-subtle)', border: 'var(--border)' },
};

export default function TOSAnalytics({ onStartPractice, onOpenTopic, examLevel = 'nl2' }) {
  const { user, token, authFetch } = useAuth() || {};
  const [data, setData] = useState(null);
  const [readiness, setReadiness] = useState(null);
  const [loadingReadiness, setLoadingReadiness] = useState(false);
  const [launchingIds, setLaunchingIds] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState('benchmark'); // 'benchmark' | 'readiness' | 'heatmap' | 'topics'
  const [searchTopic, setSearchTopic] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');

  useEffect(() => {
    setSelectedCategoryFilter('ALL');
    setSearchTopic('');
    fetchTOSData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examLevel]);

  useEffect(() => {
    if (!token || !authFetch) {
      setReadiness(null);
      return;
    }
    let cancelled = false;
    const loadReadiness = async () => {
      try {
        setLoadingReadiness(true);
        const res = await authFetch(`${API_BASE}/api/analytics/my-readiness?exam_level=${encodeURIComponent(examLevel)}`);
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
    return () => { cancelled = true; };
  }, [token, authFetch, examLevel]);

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

  const fetchTOSData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/api/analytics/tos?exam_level=${encodeURIComponent(examLevel)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to load TOS analytics:', err);
      setError('ไม่สามารถโหลดข้อมูลสถิติ TOS ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto 1.5rem', width: 40, height: 40, border: '3px solid var(--surface-subtle)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <h3 style={{ marginBottom: '0.5rem' }}>กำลังประมวลผลข้อมูล TOS Analytics...</h3>
        <p style={{ color: 'var(--text-sub)' }}>วิเคราะห์พิมพ์เขียวเกณฑ์มาตรฐาน ศ.ป.ท. ({examLevel.toUpperCase()}) เทียบกับคลังข้อสอบจริง</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', color: '#ef4444' }}>
        <p>{error || 'เกิดข้อผิดพลาดในการโหลดข้อมูล'}</p>
        <button className="btn btn-primary" onClick={fetchTOSData} style={{ marginTop: '1rem' }}>
          ลองใหม่อีกครั้ง
        </button>
      </div>
    );
  }

  const { summary, categories, tasks, cognitive, heatmap_matrix, top_topics, topics_by_category } = data;
  const isNL1 = examLevel === 'nl1';
  const totalQ = summary?.total_questions || 0;

  const clinicalCategories = isNL1
    ? categories
    : categories.filter(c => c.category !== 'กฎหมายและจรรยาบรรณ');
  const lawCategory = isNL1
    ? null
    : categories.find(c => c.category === 'กฎหมายและจรรยาบรรณ');

  // Dynamic Heatmap Tasks headers (supports 5 NL2 clinical tasks or 4 NL1 Sections)
  const taskHeaders = (tasks || []).map(t => t.task);

  // Helper for heatmap cell color (Clinical Teal density ramp — works on Dark & Light)
  const getCellStyle = (count) => {
    if (!count || count === 0) return { bg: 'var(--surface-subtle)', fg: 'var(--text-muted)', border: '1px solid transparent' };
    if (count < 10) return { bg: 'rgba(37, 99, 235, 0.12)', fg: 'var(--text)', border: '1px solid rgba(37, 99, 235, 0.22)' };
    if (count < 30) return { bg: 'rgba(37, 99, 235, 0.24)', fg: 'var(--text)', border: '1px solid rgba(37, 99, 235, 0.34)' };
    if (count < 60) return { bg: 'rgba(37, 99, 235, 0.42)', fg: '#fff', border: '1px solid rgba(37, 99, 235, 0.5)' };
    if (count < 100) return { bg: 'rgba(37, 99, 235, 0.68)', fg: '#fff', border: '1px solid rgba(37, 99, 235, 0.75)' };
    return { bg: 'var(--primary)', fg: '#fff', border: '1px solid var(--primary-light)' };
  };

  // Filtered topics for explorer
  const allTopicItems = [];
  Object.entries(topics_by_category || {}).forEach(([cat, tList]) => {
    if (selectedCategoryFilter === 'ALL' || selectedCategoryFilter === cat) {
      tList.forEach(t => allTopicItems.push({ ...t, category: cat }));
    }
  });

  const filteredTopics = allTopicItems.filter(t => 
    t.topic.toLowerCase().includes(searchTopic.toLowerCase()) ||
    t.category.toLowerCase().includes(searchTopic.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* ── Header & KPI Banner ─────────────────────── */}
      <div className="glass-panel" style={{ padding: 'clamp(1.2rem, 2.5vw, 1.75rem)', borderLeft: '3px solid var(--primary)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', background: 'var(--primary-surface)', border: '1px solid var(--primary-border)', color: 'var(--primary-light)', padding: '0.3rem 0.7rem', borderRadius: 'var(--radius-pill)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.75rem' }}>
              <Shield size={13} /> {isNL1 ? 'ศ.ป.ท. NL1 Basic Sciences Blueprint' : 'ศ.ป.ท. Dental Licensing Blueprint 2563'}
            </div>
            <h2 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.75rem)', fontWeight: 800, margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              <BarChart3 size={24} color="var(--primary-light)" style={{ flexShrink: 0 }} />
              <span>TOS Analytics &amp; Exam Bank Matrix ({examLevel.toUpperCase()})</span>
            </h2>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.92rem', maxWidth: '780px', margin: 0, lineHeight: 1.6 }}>
              {isNL1
                ? `พิมพ์เขียวเกณฑ์มาตรฐาน NL1 วิทยาศาสตร์การแพทย์และทันตกรรมพื้นฐาน 10 สาขา, 4 Section และระดับพฤติกรรม R 30% / A 40% / P 30% (ปัจจุบันในคลัง ${totalQ.toLocaleString()} ข้อ)`
                : `วิเคราะห์ความสอดคล้องระหว่างเกณฑ์มาตรฐานการประเมินความรู้ทันตแพทย์ (TOS 2563) กับคลังข้อสอบจริง ${totalQ.toLocaleString()} ข้อ ทั้ง 10 สาขาวิชาคลินิก, 5 สมรรถนะ และระดับพฤติกรรม R / A / P`}
            </p>
          </div>

          {/* Quick Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: '0.85rem', width: '100%', minWidth: 0 }}>
            <div className="stat-card" style={{ background: 'var(--surface-subtle)', padding: '1rem', borderRadius: 'var(--radius-inner)', border: '1px solid var(--border)', textAlign: 'center' }}>
              <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)' }}>{totalQ.toLocaleString()}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>ข้อสอบทั้งหมด</div>
            </div>
            <div className="stat-card" style={{ background: 'var(--surface-subtle)', padding: '1rem', borderRadius: 'var(--radius-inner)', border: '1px solid var(--border)', textAlign: 'center' }}>
              <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-light)' }}>{(summary.clinical_questions || 0).toLocaleString()}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{isNL1 ? 'วิทยาศาสตร์พื้นฐาน (10 สาขา)' : 'ภาคคลินิก (7.2x)'}</div>
            </div>
            {!isNL1 && (
              <div className="stat-card" style={{ background: 'var(--surface-subtle)', padding: '1rem', borderRadius: 'var(--radius-inner)', border: '1px solid var(--border)', textAlign: 'center' }}>
                <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--ink-amber)' }}>{(summary.law_questions || 0).toLocaleString()}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>หมวดกฎหมาย (9.5x)</div>
              </div>
            )}
            <div className="stat-card" style={{ background: 'var(--surface-subtle)', padding: '1rem', borderRadius: 'var(--radius-inner)', border: '1px solid var(--border)', textAlign: 'center' }}>
              <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--ink-sky)' }}>{summary.total_must_know_topics || 0}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Must-Know Topics</div>
            </div>
          </div>

          {isNL1 && totalQ === 0 && (
            <div style={{ padding: '0.85rem 1rem', borderRadius: 'var(--radius-inner)', background: 'var(--surface-subtle)', border: '1px solid var(--border)', color: 'var(--text-sub)', fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <Info size={16} color="var(--primary-light)" style={{ flexShrink: 0 }} />
              <span>ยังไม่มีข้อสอบ NL1 ในคลัง (อยู่ระหว่างเตรียมนำเข้า Wave 1: ปี 2569) — ตารางด้านล่างแสดงพิมพ์เขียวเป้าหมาย ศ.ป.ท. NL1 เต็มรูปแบบ</span>
            </div>
          )}
        </div>

        {/* Sub Navigation Pills */}
        <div style={{ display: 'flex', gap: '0.55rem', marginTop: '1.4rem', borderTop: '1px solid var(--border)', paddingTop: '1.15rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveSubTab('benchmark')}
            className={`btn ${activeSubTab === 'benchmark' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.84rem', padding: '0.48rem 0.95rem' }}
          >
            <BarChart3 size={15} /> เปรียบเทียบมาตรฐาน (TOS Benchmark)
          </button>
          <button
            onClick={() => setActiveSubTab('readiness')}
            className={`btn ${activeSubTab === 'readiness' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.84rem', padding: '0.48rem 0.95rem' }}
          >
            <Target size={15} /> ความพร้อมของฉัน (My Readiness)
            {readiness?.summary?.unique_answered > 0 && (
              <span className="tabular-nums" style={{
                marginLeft: '0.25rem',
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '0.1rem 0.45rem',
                borderRadius: '10px',
                background: readiness.summary.weighted_accuracy_pct >= 60 ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
                color: readiness.summary.weighted_accuracy_pct >= 60 ? 'var(--ink-emerald)' : 'var(--ink-rose)'
              }}>
                {readiness.summary.weighted_accuracy_pct}%
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveSubTab('heatmap')}
            className={`btn ${activeSubTab === 'heatmap' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.84rem', padding: '0.48rem 0.95rem' }}
          >
            <Layers size={15} /> แผนที่ความครอบคลุม (Coverage Heatmap)
          </button>
          <button
            onClick={() => setActiveSubTab('topics')}
            className={`btn ${activeSubTab === 'topics' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.84rem', padding: '0.48rem 0.95rem' }}
          >
            <BookOpen size={15} /> เจาะลึกหัวข้อ Must-Know ({summary.total_must_know_topics})
          </button>
        </div>
      </div>

      {/* ════════════════════════════════════════════════
         VIEW 1: BENCHMARK COMPARISON
      ════════════════════════════════════════════════ */}
      {activeSubTab === 'benchmark' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Cognitive Levels Comparison Cards */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={18} color="var(--accent)" /> ระดับพฤติกรรมการเรียนรู้ (Cognitive Domains) เทียบเกณฑ์ TOS
            </h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              สัดส่วนข้อสอบจริงในระบบจำแนกตาม Bloom's Taxonomy เทียบกับพิมพ์เขียว ศ.ป.ท. ({isNL1 ? 'R 30% : A 40% : P 30%' : 'R 17.3% : A 29.7% : P 53.0%'})
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1rem' }}>
              {cognitive.map(cog => {
                const isNear = Math.abs(cog.diff_pct) <= 5.0;
                const cogColor = cog.level === 'P' ? 'var(--primary-light)' : cog.level === 'A' ? 'var(--ink-sky)' : 'var(--ink-emerald)';
                const cogFill = cog.level === 'P' ? 'var(--primary)' : cog.level === 'A' ? 'var(--accent)' : 'var(--success)';
                return (
                  <div key={cog.level} style={{ background: 'var(--surface-subtle)', padding: '1.2rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <div>
                        <span className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 800, color: cogColor }}>
                          {cog.level}
                        </span>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>{cog.name}</div>
                      </div>
                      <span className="tabular-nums" style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-pill)', background: isNear ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.14)', color: isNear ? 'var(--ink-emerald)' : 'var(--ink-amber)', fontWeight: 600 }}>
                        {cog.diff_pct >= 0 ? `+${cog.diff_pct}%` : `${cog.diff_pct}%`}
                      </span>
                    </div>

                    <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-sub)', margin: '0.75rem 0 0.35rem' }}>
                      <span>ในคลัง: <b>{cog.actual_count.toLocaleString()} ข้อ ({cog.actual_pct}%)</b></span>
                      <span>เกณฑ์ TOS: <b>{cog.target_pct}%</b></span>
                    </div>

                    {/* Comparison bar */}
                    <div style={{ height: '7px', width: '100%', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                      <div style={{ height: '100%', width: `${Math.min(100, cog.actual_pct)}%`, background: cogFill, borderRadius: '4px' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 10 Clinical Categories vs TOS Table */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Layers size={18} color="var(--primary-light)" /> {isNL1 ? '10 สาขาวิชาวิทยาศาสตร์พื้นฐาน (NL1): เป้าหมาย TOS vs ข้อสอบจริงในคลัง' : 'ภาควิทยาคลินิก 10 สาขาวิชา: เป้าหมาย TOS vs ข้อสอบจริงในคลัง'}
            </h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              เปรียบเทียบโควตา 300 ข้อ (1 รอบสอบ) กับจำนวนข้อสอบจริงในฐานข้อมูล {(summary.clinical_questions || 0).toLocaleString()} ข้อ
            </p>

            <div style={{ overflowX: 'auto' }}>
              <table className="tabular-nums" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-hover)', textAlign: 'left', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>สาขาวิชา</th>
                    <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>เป้าหมาย TOS (300 ข้อ)</th>
                    <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>ในคลังข้อสอบจริง</th>
                    <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>สัดส่วนจริง</th>
                    <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>ส่วนต่าง</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>สถานะ</th>
                  </tr>
                </thead>
                <tbody>
                  {clinicalCategories.map(cat => {
                    const isBalanced = cat.status === 'Balanced';
                    const isHigh = cat.status === 'High';
                    return (
                      <tr key={cat.category} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{cat.category}</td>
                        <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--text-sub)' }}>
                          {cat.target_count} ข้อ ({cat.target_pct}%)
                        </td>
                        <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', fontWeight: 700 }}>
                          {cat.actual_count} ข้อ
                        </td>
                        <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                            <span>{cat.actual_pct}%</span>
                            <div style={{ width: '50px', height: '6px', background: 'var(--surface-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
                              <div style={{ width: `${Math.min(100, (cat.actual_pct / 20) * 100)}%`, height: '100%', background: 'var(--primary)' }} />
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', fontWeight: 600, color: cat.diff_pct > 0 ? 'var(--ink-emerald)' : (cat.diff_pct < -2 ? 'var(--ink-amber)' : 'var(--text-sub)') }}>
                          {cat.diff_pct > 0 ? `+${cat.diff_pct}%` : `${cat.diff_pct}%`}
                        </td>
                        <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            padding: '0.24rem 0.62rem',
                            borderRadius: 'var(--radius-pill)',
                            background: isBalanced ? 'rgba(16, 185, 129, 0.14)' : (isHigh ? 'var(--primary-surface)' : 'rgba(245, 158, 11, 0.14)'),
                            color: isBalanced ? 'var(--ink-emerald)' : (isHigh ? 'var(--primary-light)' : 'var(--ink-amber)'),
                            display: 'inline-block',
                            whiteSpace: 'nowrap',
                          }}>
                            {isBalanced ? 'สมดุลตรงเกณฑ์' : (isHigh ? 'คลังหนาแน่น' : 'พอดีเกณฑ์')}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {/* Law Row */}
                  {lawCategory && (
                    <tr style={{ background: 'rgba(245, 158, 11, 0.06)', borderTop: '2px solid rgba(245, 158, 11, 0.25)' }}>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'var(--ink-amber)' }}>{lawCategory.category} (สอบแยก)</td>
                      <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--text-sub)' }}>
                        30 ข้อ / รอบ
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', fontWeight: 700, color: 'var(--ink-amber)' }}>
                        {lawCategory.actual_count} ข้อ
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center' }}>
                        ครอบคลุม 9.5 รอบสอบ
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--ink-emerald)', fontWeight: 700 }}>
                        พร้อม 100%
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '0.24rem 0.62rem', borderRadius: 'var(--radius-pill)', background: 'rgba(245, 158, 11, 0.16)', color: 'var(--ink-amber)', whiteSpace: 'nowrap' }}>
                          กฎหมายครบวงจร
                        </span>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 5 Tasks vs TOS Table */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} color="var(--primary-light)" /> {isNL1 ? '4 Section ตามเกณฑ์ ศ.ป.ท. NL1' : '5 สมรรถนะทางคลินิก (Clinical Tasks)'}
            </h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              สัดส่วนข้อสอบจริงเทียบกับเกณฑ์สมรรถนะ ศ.ป.ท.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
              {tasks.map(t => (
                <div key={t.task} style={{ background: 'var(--surface-subtle)', padding: '1.1rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.4rem', minHeight: '2.5rem' }}>{t.task}</div>
                  <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text)' }}>{t.actual_count} ข้อ</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>เป้าหมาย {t.target_pct}%</span>
                  </div>
                  <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    <span>สัดส่วนจริง: <b>{t.actual_pct}%</b></span>
                    <span style={{ color: t.diff_pct >= 0 ? 'var(--ink-emerald)' : 'var(--ink-amber)', fontWeight: 600 }}>
                      {t.diff_pct >= 0 ? `+${t.diff_pct}%` : `${t.diff_pct}%`}
                    </span>
                  </div>
                  <div style={{ height: '6px', width: '100%', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, (t.actual_pct / 35) * 100)}%`, background: 'var(--primary)', borderRadius: '3px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ════════════════════════════════════════════════
         VIEW 2: COVERAGE HEATMAP (MATRIX)
      ════════════════════════════════════════════════ */}
      {activeSubTab === 'heatmap' && (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 0.3rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Layers size={18} color="var(--primary-light)" /> 2D Coverage Heatmap: 10 สาขาวิชา × {taskHeaders.length} {isNL1 ? 'Section' : 'สมรรถนะ'}
              </h3>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', margin: 0 }}>
                ความหนาแน่นของข้อสอบจริงในแต่ละช่องพิกัด ยิ่งสีเข้มแสดงว่ามีข้อสอบสะสมมาก
              </p>
            </div>

            {/* Heatmap Legend */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.75rem', color: 'var(--text-sub)' }}>
              <span>น้อย</span>
              <span style={{ width: 14, height: 14, background: 'rgba(37, 99, 235, 0.12)', border: '1px solid rgba(37, 99, 235, 0.22)', borderRadius: 3, display: 'inline-block' }} />
              <span style={{ width: 14, height: 14, background: 'rgba(37, 99, 235, 0.24)', borderRadius: 3, display: 'inline-block' }} />
              <span style={{ width: 14, height: 14, background: 'rgba(37, 99, 235, 0.42)', borderRadius: 3, display: 'inline-block' }} />
              <span style={{ width: 14, height: 14, background: 'rgba(37, 99, 235, 0.68)', borderRadius: 3, display: 'inline-block' }} />
              <span style={{ width: 14, height: 14, background: 'var(--primary)', borderRadius: 3, display: 'inline-block' }} />
              <span>มาก (&gt;100)</span>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="tabular-nums" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'center' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-hover)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'left', minWidth: '180px' }}>สาขาวิชา \ {isNL1 ? 'Section' : 'สมรรถนะ'}</th>
                  {taskHeaders.map((th, idx) => (
                    <th key={th} style={{ padding: '0.75rem 0.5rem', width: `${Math.floor(65 / Math.max(1, taskHeaders.length))}%` }}>
                      {isNL1 ? `Section ${idx + 1}` : th.replace('การสร้างเสริมสุขภาพและการป้องกัน', 'Task 1: ป้องกัน').replace('การเกิดและการดำเนินโรค', 'Task 2: กลไกโรค').replace('การวินิจฉัยโรค', 'Task 3: วินิจฉัย').replace('การจัดการและการรักษาผู้ป่วย', 'Task 4: วางแผนรักษา').replace('ขั้นตอนและวิธีการรักษา', 'Task 5: หัตถการ')}
                    </th>
                  ))}
                  <th style={{ padding: '0.75rem 0.75rem', width: '12%', fontWeight: 700, color: 'var(--text)' }}>รวมสาขา</th>
                </tr>
              </thead>
              <tbody>
                {clinicalCategories.map(cat => {
                  const catMatrix = heatmap_matrix[cat.category] || {};
                  const rowTotal = taskHeaders.reduce((sum, th) => sum + (catMatrix[th] || 0), 0);
                  return (
                    <tr key={cat.category} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600 }}>{cat.category}</td>
                      {taskHeaders.map(th => {
                        const cnt = catMatrix[th] || 0;
                        const cellStyle = getCellStyle(cnt);
                        return (
                          <td key={th} style={{ padding: '0.45rem' }}>
                            <div style={{
                              background: cellStyle.bg,
                              padding: '0.6rem 0.3rem',
                              borderRadius: '6px',
                              fontWeight: cnt > 0 ? 700 : 400,
                              color: cellStyle.fg,
                              border: cellStyle.border,
                            }}>
                              {cnt}
                            </div>
                          </td>
                        );
                      })}
                      <td style={{ padding: '0.5rem 0.75rem', fontWeight: 800, color: 'var(--primary-light)' }}>
                        {rowTotal}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════
         VIEW 3: MUST-KNOW TOPICS EXPLORER
      ════════════════════════════════════════════════ */}
      {activeSubTab === 'topics' && (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 0.3rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={18} color="var(--accent)" /> คลังหัวข้อย่อย Must-Know ตามคู่มือ ศ.ป.ท. ({filteredTopics.length} หัวข้อ)
            </h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', margin: 0 }}>
              สำรวจข้อสอบที่จัดกลุ่มตามหัวข้อโรค กลไก และหัตถการตามพิมพ์เขียวอย่างเจาะจง
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="theme-input"
                value={searchTopic}
                onChange={e => setSearchTopic(e.target.value)}
                placeholder="ค้นหาชื่อหัวข้อ (เช่น VPT, MRD, Ludwig, Biologic Width)..."
                style={{
                  width: '100%',
                  padding: '0.65rem 0.75rem 0.65rem 2.4rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.88rem'
                }}
              />
            </div>

            <select
              className="input-select"
              value={selectedCategoryFilter}
              onChange={e => setSelectedCategoryFilter(e.target.value)}
              style={{
                width: 'auto',
                minWidth: '220px',
                padding: '0.65rem 1rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.88rem'
              }}
            >
              <option value="ALL">ทุกสาขาวิชา ({categories.length} สาขา)</option>
              {categories.map(c => (
                <option key={c.category} value={c.category}>{c.category}</option>
              ))}
            </select>
          </div>

          {/* Topics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '0.85rem' }}>
            {filteredTopics.map((t, idx) => (
              <div
                key={idx}
                style={{
                  background: 'var(--surface-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.2s ease'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.3rem' }}>
                    {t.topic}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {t.category}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span className="tabular-nums" style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    padding: '0.28rem 0.62rem',
                    borderRadius: 'var(--radius-pill)',
                    background: 'var(--primary-surface)',
                    color: 'var(--primary-light)',
                    display: 'inline-block'
                  }}>
                    {t.count} ข้อ
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════
         VIEW 4: PERSONAL TOS READINESS & HIGH-ROI REMEDIATION
      ════════════════════════════════════════════════ */}
      {activeSubTab === 'readiness' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {!user ? (
            <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <Target size={36} color="var(--accent)" style={{ marginBottom: '0.75rem' }} />
              <h3 style={{ margin: '0 0 0.5rem 0' }}>เข้าสู่ระบบเพื่อดูแผนที่ความพร้อมรายบุคคล (My Readiness)</h3>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.92rem', maxWidth: '520px', margin: '0 auto' }}>
                ระบบจะนำคะแนนจริงจากการทำข้อสอบทุกครั้งมาซ้อนทับกับพิมพ์เขียว ศ.ป.ท. เพื่อคาดการณ์คะแนนสอบและจัดชุดซ่อมเฉพาะหัวข้อที่คุ้มคะแนนที่สุดให้คุณ
              </p>
            </div>
          ) : loadingReadiness && !readiness ? (
            <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-sub)' }}>
              กำลังวิเคราะห์ความพร้อมเทียบพิมพ์เขียว ศ.ป.ท. ...
            </div>
          ) : readiness ? (
            <>
              {/* Readiness KPI Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '1rem' }}>
                <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: `3px solid ${readiness.summary.weighted_accuracy_pct >= 60 ? 'var(--success)' : 'var(--danger)'}` }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>ความแม่นยำถ่วงน้ำหนัก TOS</div>
                  <div className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 800, color: readiness.summary.weighted_accuracy_pct >= 60 ? 'var(--ink-emerald)' : 'var(--ink-rose)' }}>
                    {readiness.summary.weighted_accuracy_pct}%
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-sub)' }}>
                    เกณฑ์ผ่าน ศ.ป.ท.: 60.0% ({readiness.summary.practiced_categories_count}/{categories.length} หมวดที่ฝึกแล้ว)
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '3px solid var(--accent)' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>ดัชนีความพร้อมรวม (คิดความครอบคลุม)</div>
                  <div className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--ink-sky)' }}>
                    {readiness.summary.projected_nl_score}%
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-sub)' }}>
                    ทำแล้ว {readiness.summary.unique_answered.toLocaleString()} / {readiness.summary.total_in_bank.toLocaleString()} ข้อ ({readiness.summary.coverage_pct}%)
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '3px solid var(--primary)' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>ความแม่นยำรวมล่าสุด</div>
                  <div className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary-light)' }}>
                    {readiness.summary.overall_accuracy}%
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-sub)' }}>
                    ถูก {readiness.summary.unique_correct.toLocaleString()} ข้อ • ทั้งหมด {readiness.summary.total_attempts.toLocaleString()} ครั้ง
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '3px solid var(--warning)' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>หมวดที่ต้องเร่งซ่อม</div>
                  <div className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--ink-amber)' }}>
                    {readiness.summary.critical_categories_count} หมวด
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-sub)' }}>
                    ยังไม่เคยฝึก {readiness.summary.unpracticed_categories_count} หมวด
                  </div>
                </div>
              </div>

              {/* Cognitive & Task Readiness Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.25rem' }}>
                <div className="glass-panel" style={{ padding: '1.4rem' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Award size={18} color="var(--primary-light)" /> ความพร้อมตามระดับ R / A / P
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {readiness.cognitive_readiness.map(cog => {
                      const meta = READINESS_STATUS_META[cog.status] || READINESS_STATUS_META.unpracticed;
                      return (
                        <div key={cog.level} style={{ background: 'var(--surface-subtle)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border)' }}>
                          <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.86rem' }}>
                            <span><strong>{cog.level}</strong> — {cog.name} <span style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>(TOS {cog.target_pct}%)</span></span>
                            <strong style={{ color: meta.color }}>{cog.accuracy !== null ? `${cog.accuracy}%` : 'ยังไม่ทำ'}</strong>
                          </div>
                          <div style={{ height: '7px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ width: `${cog.accuracy || 0}%`, height: '100%', background: meta.color, transition: 'width 0.3s ease' }} />
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                            ทำแล้ว {cog.unique_answered}/{cog.total_in_bank} ข้อ (ถูก {cog.correct} ข้อ)
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1.4rem' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Activity size={18} color="var(--ink-sky)" /> ความพร้อมตาม {isNL1 ? '4 Section (NL1)' : '5 สมรรถนะ (Tasks)'}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                    {readiness.task_readiness.map(task => {
                      const meta = READINESS_STATUS_META[task.status] || READINESS_STATUS_META.unpracticed;
                      return (
                        <div key={task.task}>
                          <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.25rem' }}>
                            <span style={{ color: 'var(--text)' }}>{task.task} <span style={{ color: 'var(--text-muted)' }}>({task.target_pct}%)</span></span>
                            <span style={{ fontWeight: 700, color: meta.color }}>
                              {task.accuracy !== null ? `${task.accuracy}% (${task.unique_answered} ข้อ)` : 'ยังไม่ทำ'}
                            </span>
                          </div>
                          <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${task.accuracy || 0}%`, height: '100%', background: meta.color }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Top High-ROI Weak Topics Remediation */}
              <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '3px solid var(--warning)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.25rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <AlertTriangle size={18} color="var(--ink-amber)" /> Top High-ROI จุดอ่อนต้องซ่อมด่วน (คำนวณจากน้ำหนัก TOS × ความแม่นยำ)
                    </h3>
                    <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', margin: 0 }}>
                      หัวข้อที่ลงทุนอ่าน/ฝึกทำแล้วดันคะแนนสอบรวมขึ้นได้เร็วที่สุด กดจัดชุดซ่อมเฉพาะจุดได้ใน 1 คลิก
                    </p>
                  </div>
                </div>

                {readiness.top_weak_topics.length === 0 ? (
                  <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--ink-emerald)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={18} /> ยอดเยี่ยม! คุณผ่านเกณฑ์ความแม่นยำสูงในทุกหัวข้อที่ฝึกมาแล้ว
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: '0.9rem' }}>
                    {readiness.top_weak_topics.map((wt, idx) => (
                      <div key={wt.topic_id} style={{
                        background: 'var(--surface-subtle)',
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                        padding: '1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '0.75rem'
                      }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.35rem' }}>
                            <span className="tabular-nums" style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '10px', background: 'rgba(245,158,11,0.16)', color: 'var(--ink-amber)' }}>
                              #{idx + 1} ROI {wt.roi_score}
                            </span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{wt.category}</span>
                          </div>
                          <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.3rem' }}>
                            {wt.title_th}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-sub)' }}>
                            {wt.reason_th}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {onStartPractice && wt.question_ids?.length > 0 && (
                            <button
                              type="button"
                              disabled={launchingIds === wt.topic_id}
                              onClick={() => handleStartRemediation(wt.topic_id, wt.question_ids)}
                              className="btn btn-primary btn-sm"
                              style={{ flex: 1, fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                            >
                              <Zap size={14} /> {launchingIds === wt.topic_id ? 'กำลังโหลด...' : `ติวชุดซ่อม (${wt.question_ids.length} ข้อ)`}
                            </button>
                          )}
                          {onOpenTopic && (
                            <button
                              type="button"
                              onClick={() => onOpenTopic(wt.topic_id)}
                              className="btn btn-secondary btn-sm"
                              style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            >
                              <BookOpen size={14} /> เปิดบทเรียน
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 11 Categories Readiness Breakdown */}
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <TrendingUp size={18} color="var(--ink-emerald)" /> ความพร้อมรายสาขาวิชา ({categories.length} หมวดเทียบน้ำหนัก TOS)
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: '0.85rem' }}>
                  {readiness.category_readiness.map(cat => {
                    const meta = READINESS_STATUS_META[cat.status] || READINESS_STATUS_META.unpracticed;
                    return (
                      <div key={cat.category} style={{ background: 'var(--surface-subtle)', border: `1px solid ${meta.border}`, borderRadius: '10px', padding: '0.95rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.45rem' }}>
                          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text)' }}>{cat.category}</div>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '10px', background: meta.bg, color: meta.color, whiteSpace: 'nowrap' }}>
                            {meta.label}
                          </span>
                        </div>
                        <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-sub)', marginBottom: '0.35rem' }}>
                          <span>น้ำหนักสอบ: {cat.target_pct}% • ทำแล้ว {cat.unique_answered}/{cat.total_in_bank} ({cat.coverage_pct}%)</span>
                          <strong style={{ color: meta.color }}>{cat.accuracy !== null ? `${cat.accuracy}%` : '-'}</strong>
                        </div>
                        <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden', marginBottom: '0.5rem' }}>
                          <div style={{ width: `${cat.accuracy || 0}%`, height: '100%', background: meta.color }} />
                        </div>
                        {onOpenTopic && cat.recommended_topic_ids?.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onOpenTopic(cat.recommended_topic_ids[0])}
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.74rem', padding: '0.28rem 0.65rem' }}
                          >
                            <BookOpen size={13} /> ทบทวนหัวข้อหลักของหมวดนี้
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}
        </div>
      )}

    </div>
  );
}
