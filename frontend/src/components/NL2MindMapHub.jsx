import React, { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import {
  GitBranch,
  Search,
  Eye,
  EyeOff,
  Flame,
  AlertTriangle,
  PlayCircle,
  RotateCcw,
  Layers,
  Network,
  ArrowRight,
  Sparkles,
  Zap,
  Compass,
} from 'lucide-react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import {
  MINDMAP_TAB_ORDER,
  MINDMAP_DOMAINS,
  CROSS_SPECIALTY_BRIDGES,
  TOTAL_OVERDUE_2570,
} from '../data/nl2MindMapData';
import '../styles/mindmap.css';

const NL2ExamDayCram = lazyWithRetry(() => import('./NL2ExamDayCram'));

function parseRecallTokens(text) {
  const parts = [];
  const regex = /\{\{([^}]+)\}\}/g;
  let lastIndex = 0;
  let match;
  let tokenIdx = 0;
  while ((match = regex.exec(String(text))) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', value: String(text).slice(lastIndex, match.index) });
    }
    parts.push({ type: 'token', value: match[1], tokenIdx: tokenIdx++ });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < String(text).length) {
    parts.push({ type: 'text', value: String(text).slice(lastIndex) });
  }
  return parts;
}

function countDomainMatches(domain, queryLower, overdueOnly) {
  if (!domain) return 0;
  let hits = 0;
  domain.chains.forEach((c) => {
    if (overdueOnly && !c.overdue) return;
    const txt = `${c.title} ${c.steps.join(' ')}`.toLowerCase();
    if (!queryLower || txt.includes(queryLower)) hits += 1;
  });
  domain.tables.forEach((tb) => {
    if (overdueOnly && !tb.overdue) return;
    tb.rows.forEach((r) => {
      const txt = `${tb.title} ${r.join(' ')}`.toLowerCase();
      if (!queryLower || txt.includes(queryLower)) hits += 1;
    });
  });
  if (!overdueOnly) {
    domain.traps.forEach((t) => {
      if (!queryLower || t.toLowerCase().includes(queryLower)) hits += 1;
    });
  }
  return hits;
}

export default function NL2MindMapHub({
  initialTab = 'endo',
  initialViewMode = 'deep',
  onStartExam = null,
  onOpenVisualAtlas = null,
  embedded = false,
}) {
  const validInitial = MINDMAP_DOMAINS[initialTab] ? initialTab : 'endo';
  const [viewMode, setViewMode] = useState(
    ['deep', 'overview', 'cram'].includes(initialViewMode) ? initialViewMode : 'deep'
  );
  const [activeTab, setActiveTab] = useState(validInitial);
  const [searchQuery, setSearchQuery] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [maskActive, setMaskActive] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState(() => new Set());
  const [activeBridgeId, setActiveBridgeId] = useState(null);

  useEffect(() => {
    if (initialTab && MINDMAP_DOMAINS[initialTab]) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const queryLower = searchQuery.trim().toLowerCase();
  const activeDomain = MINDMAP_DOMAINS[activeTab] || MINDMAP_DOMAINS.endo;

  const tabHitCounts = useMemo(() => {
    const map = {};
    MINDMAP_TAB_ORDER.forEach((t) => {
      map[t.id] = countDomainMatches(MINDMAP_DOMAINS[t.id], queryLower, overdueOnly);
    });
    return map;
  }, [queryLower, overdueOnly]);

  const visibleChains = useMemo(() => {
    return activeDomain.chains.filter((c) => {
      if (overdueOnly && !c.overdue) return false;
      if (!queryLower) return true;
      return `${c.title} ${c.steps.join(' ')}`.toLowerCase().includes(queryLower);
    });
  }, [activeDomain, overdueOnly, queryLower]);

  const visibleTables = useMemo(() => {
    return activeDomain.tables
      .map((tb, origIdx) => {
        if (overdueOnly && !tb.overdue) return null;
        const rows = queryLower
          ? tb.rows
              .map((r, rIdx) => ({ cells: r, origRowIdx: rIdx }))
              .filter(({ cells }) => `${tb.title} ${cells.join(' ')}`.toLowerCase().includes(queryLower))
          : tb.rows.map((r, rIdx) => ({ cells: r, origRowIdx: rIdx }));
        if (!rows.length) return null;
        return { ...tb, origIdx, rows };
      })
      .filter(Boolean);
  }, [activeDomain, overdueOnly, queryLower]);

  const visibleTraps = useMemo(() => {
    if (overdueOnly) return [];
    if (!queryLower) return activeDomain.traps;
    return activeDomain.traps.filter((t) => t.toLowerCase().includes(queryLower));
  }, [activeDomain, overdueOnly, queryLower]);

  // Total & revealed recall keys in currently visible tables
  const recallCounts = useMemo(() => {
    let total = 0;
    let revealed = 0;
    visibleTables.forEach((tb) => {
      tb.rows.forEach(({ cells, origRowIdx }) => {
        cells.forEach((cell, cellIdx) => {
          const parts = parseRecallTokens(cell);
          parts.forEach((p) => {
            if (p.type === 'token') {
              total += 1;
              const k = `${activeTab}-${tb.origIdx}-${origRowIdx}-${cellIdx}-${p.tokenIdx}`;
              if (revealedKeys.has(k)) revealed += 1;
            }
          });
        });
      });
    });
    return { total, revealed };
  }, [visibleTables, activeTab, revealedKeys]);

  const toggleRevealKey = useCallback(
    (key) => {
      if (!maskActive) return;
      setRevealedKeys((prev) => {
        const next = new Set(prev);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      });
    },
    [maskActive]
  );

  const handleToggleMask = () => {
    setMaskActive((prev) => {
      const next = !prev;
      if (!next) {
        setRevealedKeys(new Set());
      }
      return next;
    });
  };

  const handleResetReveals = () => {
    setRevealedKeys(new Set());
  };

  const handleStartSpecialtyPractice = (domain) => {
    if (!onStartExam || !domain) return;
    onStartExam({
      category: domain.category,
      count: 15,
      mode: 'practice',
      clinical_only: domain.id !== 'law',
      exam_level: 'nl2',
      ...(domain.id === 'law' ? { part: 'law' } : {}),
    });
  };

  const activeBridge = useMemo(
    () => CROSS_SPECIALTY_BRIDGES.find((b) => b.id === activeBridgeId) || null,
    [activeBridgeId]
  );

  const overviewSpecs = useMemo(() => {
    return MINDMAP_TAB_ORDER.map((meta) => MINDMAP_DOMAINS[meta.id]).filter((d) => {
      if (overdueOnly && d.overdueCount === 0) return false;
      if (!queryLower) return true;
      const hay = `${d.name} ${d.badge} ${d.golden.join(' ')} ${d.ifThen}`.toLowerCase();
      return hay.includes(queryLower) || tabHitCounts[d.id] > 0;
    });
  }, [overdueOnly, queryLower, tabHitCounts]);

  const hasSearchOrOverdue = Boolean(queryLower) || overdueOnly;

  return (
    <div className="mm-root" style={embedded ? { padding: '1rem' } : undefined}>
      {/* Header & Controls */}
      <header className="mm-header-card">
        <div className="mm-header-top">
          <div className="mm-title-block">
            <div className="mm-title-row">
              <GitBranch size={18} style={{ color: 'var(--oa-track-ink)', flexShrink: 0 }} aria-hidden="true" />
              <h2 className="mm-title">Mind Map เจาะลึก NL 2 ครบทั้ง 11 สาขา</h2>
              <span className="oa-badge oa-badge-track oa-tabular">
                Active Recall · {TOTAL_OVERDUE_2570} หัวข้อค้าง 2570
              </span>
            </div>
            <p className="mm-subtitle">
              รวมผังเชื่อมโยงกลไก ตารางแยกโรค กับดักข้อสอบจริง 2563–2569 และ Obsidian Vault · คลิกคำที่เบลอเพื่อเฉลยทีละจุด
            </p>
          </div>

          <div className="mm-controls-row">
            <div className="mm-mode-seg" role="tablist" aria-label="สลับมุมมอง Mind Map">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'deep'}
                className={`mm-mode-btn ${viewMode === 'deep' ? 'is-active' : ''}`}
                onClick={() => setViewMode('deep')}
              >
                <Layers size={14} aria-hidden="true" />
                <span>เจาะลึก &amp; Active Recall</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'overview'}
                className={`mm-mode-btn ${viewMode === 'overview' ? 'is-active' : ''}`}
                onClick={() => setViewMode('overview')}
              >
                <Network size={14} aria-hidden="true" />
                <span>ผังเชื่อมโยง 11 สาขา</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'cram'}
                className={`mm-mode-btn ${viewMode === 'cram' ? 'is-active' : ''}`}
                onClick={() => setViewMode('cram')}
              >
                <Zap size={14} aria-hidden="true" />
                <span>หน้าห้องสอบ 60 นาที</span>
              </button>
              {onOpenVisualAtlas && (
                <button
                  type="button"
                  className="mm-mode-btn"
                  onClick={() => onOpenVisualAtlas(activeTab === 'oralmed' ? 'radio_histo' : (activeTab === 'tmd' ? 'tmd_occlusion' : activeTab))}
                  title="เปิด Visual Atlas & ห้องทดลอง 3D ของสาขานี้"
                >
                  <Compass size={14} aria-hidden="true" />
                  <span>3D Atlas</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {viewMode !== 'cram' && (
        <div className="mm-controls-row">
          <button
            type="button"
            aria-pressed={overdueOnly}
            className={`mm-chip-btn ${overdueOnly ? 'is-warn-active' : ''}`}
            onClick={() => setOverdueOnly((v) => !v)}
          >
            <Flame size={14} aria-hidden="true" />
            <span>เฉพาะค้างออก 2570 ({TOTAL_OVERDUE_2570})</span>
          </button>

          {viewMode === 'deep' && (
            <>
              <button
                type="button"
                id="mmToggleMaskBtn"
                aria-pressed={maskActive}
                className={`mm-chip-btn ${maskActive ? 'is-primary-active' : ''}`}
                onClick={handleToggleMask}
              >
                {maskActive ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
                <span>{maskActive ? 'เฉลยคำสำคัญทั้งหมด' : 'ปิดคำสำคัญทบทวนจำ (Active Recall)'}</span>
              </button>

              {maskActive && recallCounts.total > 0 && (
                <div className="mm-recall-stats oa-tabular" role="status">
                  <span>
                    เฉลยแล้ว {recallCounts.revealed} / {recallCounts.total} จุด
                  </span>
                  {recallCounts.revealed > 0 && (
                    <button
                      type="button"
                      className="mm-recall-reset-btn"
                      onClick={handleResetReveals}
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      รีเซ็ตเบลอ
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
        )}

        {viewMode !== 'cram' && (
        <div className="mm-nav-search-row">
          {viewMode === 'deep' ? (
            <div className="mm-tabs-strip" role="tablist" aria-label="เลือกสาขาวิชา Mind Map">
              {MINDMAP_TAB_ORDER.map((t) => {
                const isActive = t.id === activeTab;
                const hits = tabHitCounts[t.id];
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    data-mm-tab={t.id}
                    aria-selected={isActive}
                    className={`mm-tab-pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveTab(t.id)}
                  >
                    <span>{t.label}</span>
                    {hasSearchOrOverdue && (
                      <span className={`mm-hit-badge ${hits > 0 ? 'has-hits' : ''}`}>{hits}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ flex: '1 1 auto', fontSize: '0.78rem', color: 'var(--oa-text-muted)' }}>
              แสดง {overviewSpecs.length} / {MINDMAP_TAB_ORDER.length} สาขา · คลิกเส้นเชื่อมข้ามสาขาเพื่อไฮไลต์กลุ่มโรคที่เกี่ยวข้อง
            </div>
          )}

          <div className="mm-search-wrap">
            <Search size={14} className="mm-search-icon" aria-hidden="true" />
            <input
              id="mmSearchInput"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาข้ามทั้ง 11 สาขา (เช่น E. faecalis, HLA-B, RMGIC, CDE)…"
              className="mm-search-input"
              aria-label="ค้นหาเนื้อหา Mind Map ข้ามทั้ง 11 สาขา"
            />
          </div>
        </div>
        )}
      </header>

      {/* Deep-Dive & Active Recall View */}
      {viewMode === 'cram' ? (
        <Suspense
          fallback={
            <div className="oa-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
              กำลังโหลดคัมภีร์หน้าห้องสอบ 60 นาที...
            </div>
          }
        >
          <NL2ExamDayCram embedded={true} />
        </Suspense>
      ) : viewMode === 'deep' ? (
        <div className={`mm-root ${maskActive ? 'mm-mask-active' : ''}`} id="mmMainContent">
          {/* Active Specialty Banner */}
          <div className="mm-banner">
            <div className="mm-banner-left">
              <span
                className="mm-dot"
                style={{ backgroundColor: activeDomain.accentColor }}
                aria-hidden="true"
              />
              <span className="mm-banner-text">{activeDomain.badge}</span>
            </div>
            {onStartExam && (
              <button
                type="button"
                className="mm-practice-btn"
                onClick={() => handleStartSpecialtyPractice(activeDomain)}
              >
                <PlayCircle size={15} aria-hidden="true" />
                <span>ฝึกข้อสอบจริงสาขานี้ (15 ข้อ)</span>
              </button>
            )}
          </div>

          {/* Golden Numbers & IF-THEN Rule */}
          {!hasSearchOrOverdue && (
            <section className="mm-golden-card" aria-label="ตัวเลขสำคัญและกฎตัดสินใจ IF-THEN">
              <div className="mm-golden-chips">
                {activeDomain.golden.map((g, i) => (
                  <span key={i} className="mm-golden-chip">
                    {g}
                  </span>
                ))}
              </div>
              <div className="mm-ifthen">
                <strong style={{ color: 'var(--oa-track-ink)', marginRight: '6px' }}>
                  <Sparkles size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }} aria-hidden="true" />
                  IF–THEN:
                </strong>
                {activeDomain.ifThen}
              </div>
            </section>
          )}

          {/* Mechanism Flow Chains */}
          {visibleChains.length > 0 && (
            <section className="mm-chains-grid" aria-label="ลำดับกลไกทางคลินิก">
              {visibleChains.map((c, idx) => (
                <article
                  key={idx}
                  className={`mm-chain-card ${c.overdue ? 'is-overdue' : ''}`}
                >
                  <div className="mm-chain-head">
                    <h3 className="mm-chain-title">{c.title}</h3>
                    {c.overdue && (
                      <span className="mm-overdue-pill">
                        <Flame size={11} aria-hidden="true" />
                        ค้าง 2570
                      </span>
                    )}
                  </div>
                  <div className="mm-steps-wrap">
                    {c.steps.map((step, sIdx) => (
                      <React.Fragment key={sIdx}>
                        <span className="mm-step-pill">{step}</span>
                        {sIdx < c.steps.length - 1 && (
                          <span className="mm-step-arrow" aria-hidden="true">→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </article>
              ))}
            </section>
          )}

          {/* Differential Tables with Interactive Active Recall */}
          {visibleTables.map((tb) => (
            <section
              key={tb.origIdx}
              className={`mm-table-card ${tb.overdue ? 'is-overdue' : ''}`}
            >
              <div className="mm-table-head">
                <div className="mm-table-head-left">
                  <h3 className="mm-table-title">{tb.title}</h3>
                  {tb.overdue && (
                    <span className="mm-overdue-pill">
                      <Flame size={11} aria-hidden="true" />
                      ค้าง 2570
                    </span>
                  )}
                </div>
                <span className="mm-row-count">{tb.rows.length} แถว</span>
              </div>
              <div className="mm-table-scroll">
                <table className="mm-table">
                  <thead>
                    <tr>
                      {tb.headers.map((h, hIdx) => (
                        <th key={hIdx}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tb.rows.map(({ cells, origRowIdx }) => (
                      <tr key={origRowIdx}>
                        {cells.map((cell, cellIdx) => {
                          const parts = parseRecallTokens(cell);
                          return (
                            <td key={cellIdx}>
                              {parts.map((p, pIdx) => {
                                if (p.type === 'text') {
                                  return <React.Fragment key={pIdx}>{p.value}</React.Fragment>;
                                }
                                const k = `${activeTab}-${tb.origIdx}-${origRowIdx}-${cellIdx}-${p.tokenIdx}`;
                                const isRevealed = revealedKeys.has(k);
                                return (
                                  <button
                                    key={pIdx}
                                    type="button"
                                    className={`mm-recall-key ${isRevealed ? 'is-revealed' : ''}`}
                                    aria-label={
                                      maskActive && !isRevealed
                                        ? 'คลิกเพื่อเฉลยคำสำคัญ'
                                        : p.value
                                    }
                                    onClick={() => toggleRevealKey(k)}
                                  >
                                    {p.value}
                                  </button>
                                );
                              })}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          {/* Exam Traps Card */}
          {visibleTraps.length > 0 && (
            <section className="mm-traps-card" aria-label="กับดักข้อสอบที่พลาดบ่อย">
              <h3 className="mm-traps-title">
                <AlertTriangle size={15} aria-hidden="true" />
                <span>กับดักข้อสอบที่พลาดบ่อยที่สุด</span>
              </h3>
              <ul className="mm-traps-list">
                {visibleTraps.map((trap, i) => (
                  <li key={i}>{trap}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Empty Filter State */}
          {visibleChains.length === 0 && visibleTables.length === 0 && visibleTraps.length === 0 && (
            <div className="mm-empty">
              <div>
                ไม่พบรายการที่ตรงเงื่อนไขในสาขา <strong>{activeDomain.short}</strong>
                {overdueOnly ? ' (สาขานี้ไม่มีหัวข้อค้างออก 2570)' : ''}
              </div>
              <div>
                ลองกดสลับไปแท็บที่มีตัวเลขขึ้นบนปุ่ม เช่น <strong>Endo</strong>, <strong>OMFS</strong>,{' '}
                <strong>Perio</strong>, <strong>Operative</strong>, <strong>Ortho</strong>, หรือ{' '}
                <strong>Community</strong>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Overview Mode: Cross-Specialty Bridges + 11-Specialty Grid */
        <div className="mm-root">
          <section className="mm-bridges-card" aria-label="สะพานเชื่อมโยงเคสข้ามสาขา">
            <div className="mm-chain-head">
              <h3 className="mm-chain-title">
                สะพานเชื่อมโยงเคสข้ามสาขา (Cross-Specialty Clinical Bridges)
              </h3>
              {activeBridge && (
                <button
                  type="button"
                  className="mm-recall-reset-btn"
                  onClick={() => setActiveBridgeId(null)}
                >
                  ล้างไฮไลต์
                </button>
              )}
            </div>
            <div className="mm-bridges-grid">
              {CROSS_SPECIALTY_BRIDGES.map((br) => {
                const isActive = activeBridgeId === br.id;
                return (
                  <button
                    key={br.id}
                    type="button"
                    data-bridge-id={br.id}
                    className={`mm-bridge-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveBridgeId((prev) => (prev === br.id ? null : br.id))}
                  >
                    <span className="mm-bridge-title">{br.title}</span>
                    <span className="mm-bridge-summary">{br.summary}</span>
                  </button>
                );
              })}
            </div>
            {activeBridge && (
              <div className="mm-bridge-detail" role="status">
                <span>
                  <strong>{activeBridge.title}:</strong> {activeBridge.examCue}
                </span>
                <button
                  type="button"
                  className="mm-practice-btn"
                  onClick={() => {
                    setActiveTab(activeBridge.specs[0]);
                    setViewMode('deep');
                  }}
                >
                  <span>เปิดสาขา {MINDMAP_DOMAINS[activeBridge.specs[0]].short}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            )}
          </section>

          <section className="mm-overview-grid" aria-label="การ์ดสรุปทั้ง 11 สาขา">
            {overviewSpecs.map((d) => {
              const isHighlighted = activeBridge ? activeBridge.specs.includes(d.id) : false;
              const isDimmed = activeBridge ? !isHighlighted : false;
              return (
                <article
                  key={d.id}
                  data-overview-spec={d.id}
                  className={`mm-spec-card ${isHighlighted ? 'is-highlighted' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="mm-spec-card-head">
                      <div style={{ minWidth: 0 }}>
                        <h3 className="mm-spec-name">
                          <span
                            className="mm-dot"
                            style={{ backgroundColor: d.accentColor }}
                            aria-hidden="true"
                          />
                          <span>{d.name}</span>
                        </h3>
                        <div className="mm-spec-meta">
                          {d.count} ข้อจริง · TOS {d.tos} · P-level {d.pPct}%
                          {d.imgPct > 0 ? ` · ภาพ ${d.imgPct}%` : ''}
                        </div>
                      </div>
                      {d.overdueCount > 0 && (
                        <span className="mm-overdue-pill">
                          <Flame size={11} aria-hidden="true" />
                          {d.overdueCount} ค้าง
                        </span>
                      )}
                    </div>

                    <div className="mm-golden-chips">
                      {d.golden.slice(0, 3).map((g, i) => (
                        <span key={i} className="mm-golden-chip">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="mm-open-spec-btn"
                    onClick={() => {
                      setActiveTab(d.id);
                      setViewMode('deep');
                    }}
                  >
                    <span>เจาะลึกสาขานี้</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </section>
        </div>
      )}
    </div>
  );
}
