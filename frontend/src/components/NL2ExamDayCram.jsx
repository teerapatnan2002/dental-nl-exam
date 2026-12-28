import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Zap,
  Flame,
  Eye,
  EyeOff,
  Search,
  ShieldAlert,
  Clock,
  RotateCcw,
  GitBranch,
  CheckCircle2,
  AlertTriangle,
  Trophy,
} from 'lucide-react';
import {
  EXAM_DAY_CHECKLIST,
  EXAM_DAY_GOLDEN_GROUPS,
  EXAM_DAY_RADAR_ITEMS,
  EXAM_DAY_DUELS,
  EXAM_DAY_ANALGESIC_LADDER,
  EXAM_DAY_CUES,
  EXAM_DAY_IMAGE_DECODER,
  EXAM_DAY_TRAPS_10,
  EXAM_DAY_QUIZ,
} from '../data/nl2ExamDayCramData';
import '../styles/mindmap.css';

const CHECKLIST_STORAGE_KEY = 'nl2_exam_day_checklist_v1';

function readSavedChecklist() {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function parseRecallTokens(text) {
  const parts = [];
  const regex = /\{\{([^}]+)\}\}/g;
  let lastIndex = 0;
  let match;
  let tokenIdx = 0;
  const s = String(text);
  while ((match = regex.exec(s)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', value: s.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'token', value: match[1], tokenIdx: tokenIdx++ });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < s.length) {
    parts.push({ type: 'text', value: s.slice(lastIndex) });
  }
  return parts;
}

const SUB_TABS = [
  { id: 'checklist', label: 'แผน 60 นาที + 50 ตัวเลข', Icon: Clock },
  { id: 'radar', label: '24 โคลนนิ่ง & 13 ค้าง 2570', Icon: Flame },
  { id: 'traps', label: 'กฎสายฟ้า & กับดัก', Icon: ShieldAlert },
  { id: 'quiz', label: 'วอร์มสมอง 16 ข้อ', Icon: Trophy },
];

export default function NL2ExamDayCram({ embedded = false, onOpenMindMap = null }) {
  const [subTab, setSubTab] = useState('checklist');
  const [maskActive, setMaskActive] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState(() => new Set());
  const [checkedIds, setCheckedIds] = useState(readSavedChecklist);
  const [radarFilter, setRadarFilter] = useState('all'); // 'all' | 'clone' | 'overdue'
  const [radarSearch, setRadarSearch] = useState('');
  const [quizAnswers, setQuizAnswers] = useState({});

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify([...checkedIds]));
    } catch {}
  }, [checkedIds]);

  const toggleCheck = (id) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleReveal = useCallback(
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
      if (!next) setRevealedKeys(new Set());
      return next;
    });
  };

  const renderRecall = (text, keyPrefix) => {
    return parseRecallTokens(text).map((p, i) => {
      if (p.type === 'text') return <React.Fragment key={i}>{p.value}</React.Fragment>;
      const k = `${keyPrefix}-${p.tokenIdx}`;
      const isRev = revealedKeys.has(k);
      return (
        <button
          key={i}
          type="button"
          className={`mm-recall-key ${isRev ? 'is-revealed' : ''}`}
          aria-label={maskActive && !isRev ? 'คลิกเพื่อเฉลยคำสำคัญ' : p.value}
          onClick={() => toggleReveal(k)}
        >
          {p.value}
        </button>
      );
    });
  };

  const filteredRadar = useMemo(() => {
    const q = radarSearch.trim().toLowerCase();
    return EXAM_DAY_RADAR_ITEMS.filter((it) => {
      if (radarFilter !== 'all' && it.kind !== radarFilter) return false;
      if (!q) return true;
      return `${it.spec} ${it.tag} ${it.q} ${it.ans} ${it.note}`.toLowerCase().includes(q);
    });
  }, [radarFilter, radarSearch]);

  const quizStats = useMemo(() => {
    const answered = Object.keys(quizAnswers).length;
    let correct = 0;
    EXAM_DAY_QUIZ.forEach((item, idx) => {
      if (quizAnswers[idx] === item.a) correct += 1;
    });
    return { answered, correct, total: EXAM_DAY_QUIZ.length };
  }, [quizAnswers]);

  const checkDone = checkedIds.size;
  const checkTotal = EXAM_DAY_CHECKLIST.length;
  const checkPct = Math.round((checkDone / checkTotal) * 100);

  return (
    <div className="mm-root cram-root" style={embedded ? { padding: '0.25rem 0' } : undefined}>
      {/* Header Card */}
      <header className="mm-header-card">
        <div className="mm-header-top">
          <div className="mm-title-block">
            <div className="mm-title-row">
              <Zap size={18} style={{ color: 'var(--oa-track-ink)', flexShrink: 0 }} aria-hidden="true" />
              <h2 className="mm-title">คัมภีร์หน้าห้องสอบ NL 2 (60 นาทีสุดท้ายเพื่อสอบผ่าน ≥ 60%)</h2>
            </div>
            <p className="mm-subtitle">
              อ้างอิงสถิติจริง 7 ปี (2563–2569 · 2,083 ข้อ) · 17 หัวข้อ = 50% · 42 หัวข้อ = 80% · ข้อสอบภาพ 38.2% · เคสข้ามสาขา 56.2%
            </p>
          </div>

          <div className="mm-controls-row">
            {onOpenMindMap && (
              <button type="button" className="mm-chip-btn" onClick={onOpenMindMap}>
                <GitBranch size={14} aria-hidden="true" />
                <span>เปิด Mind Map 11 สาขา</span>
              </button>
            )}
            <button
              type="button"
              id="cramToggleMaskBtn"
              aria-pressed={maskActive}
              className={`mm-chip-btn ${maskActive ? 'is-primary-active' : ''}`}
              onClick={handleToggleMask}
            >
              {maskActive ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
              <span>{maskActive ? 'เฉลยคำสำคัญทั้งหมด' : 'ปิดคำสำคัญทบทวนจำ'}</span>
            </button>
          </div>
        </div>

        {/* 4 Swipeable Sub-Tabs */}
        <div className="cram-tabs-strip" role="tablist" aria-label="หัวข้อคัมภีร์หน้าห้องสอบ">
          {SUB_TABS.map(({ id, label, Icon }) => {
            const isActive = subTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                data-cram-tab={id}
                aria-selected={isActive}
                className={`mm-tab-pill ${isActive ? 'is-active' : ''}`}
                onClick={() => setSubTab(id)}
              >
                <Icon size={13} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Content */}
      <div className={`mm-root ${maskActive ? 'mm-mask-active' : ''}`} id="cramContent">
        {/* TAB 1: 60-Min Checklist + 50 Golden Numbers */}
        {subTab === 'checklist' && (
          <>
            <section className="cram-card">
              <div className="cram-card-head">
                <h3 className="mm-table-title">เช็กลิสต์ทวน 60 นาทีสุดท้ายก่อนเข้าห้องสอบ</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span id="cramReadinessLabel" className="cram-progress-label oa-tabular">
                    พร้อมแล้ว {checkDone}/{checkTotal} ({checkPct}%)
                  </span>
                  {checkDone > 0 && (
                    <button
                      type="button"
                      className="mm-recall-reset-btn"
                      onClick={() => setCheckedIds(new Set())}
                    >
                      <RotateCcw size={12} aria-hidden="true" /> รีเซ็ต
                    </button>
                  )}
                </div>
              </div>
              <div className="cram-progress-track">
                <div className="cram-progress-fill" style={{ width: `${checkPct}%` }} />
              </div>
              <div className="cram-checklist-grid">
                {EXAM_DAY_CHECKLIST.map((it) => {
                  const isOn = checkedIds.has(it.id);
                  return (
                    <label key={it.id} className={`cram-check-item ${isOn ? 'is-checked' : ''}`}>
                      <input
                        type="checkbox"
                        data-cram-chk={it.id}
                        checked={isOn}
                        onChange={() => toggleCheck(it.id)}
                      />
                      <span className="cram-check-text">
                        <strong className="cram-check-min oa-tabular">{it.min}</strong>
                        <span>{it.title}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            <div className="cram-golden-grid">
              {EXAM_DAY_GOLDEN_GROUPS.map((g, gi) => (
                <section key={gi} className="mm-table-card">
                  <div className="mm-table-head">
                    <h3 className="mm-table-title">{g.group}</h3>
                    <span className="mm-row-count">{g.items.length} ข้อ</span>
                  </div>
                  <div className="mm-table-scroll">
                    <table className="mm-table cram-table-compact">
                      <tbody>
                        {g.items.map(([k, v], ri) => (
                          <tr key={ri}>
                            <td style={{ width: '40%' }}>{k}</td>
                            <td>{renderRecall(v, `g-${gi}-${ri}`)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>
          </>
        )}

        {/* TAB 2: 24 Clones & 13 Overdue 2570 */}
        {subTab === 'radar' && (
          <section className="cram-card">
            <div className="mm-nav-search-row">
              <div className="cram-filter-row">
                {[
                  { id: 'all', label: 'ทั้งหมด (37)' },
                  { id: 'clone', label: '24 โคลนนิ่งออกซ้ำ' },
                  { id: 'overdue', label: '13 ค้างออก 2570' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    data-cram-rf={f.id}
                    className={`mm-tab-pill ${radarFilter === f.id ? 'is-active' : ''}`}
                    onClick={() => setRadarFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="mm-search-wrap">
                <Search size={14} className="mm-search-icon" aria-hidden="true" />
                <input
                  id="cramRadarSearch"
                  type="search"
                  value={radarSearch}
                  onChange={(e) => setRadarSearch(e.target.value)}
                  placeholder="ค้นหา (เช่น Biopsy, RMGIC, CDE, HLA)…"
                  className="mm-search-input"
                />
              </div>
            </div>

            <div className="mm-table-card">
              <div className="mm-table-scroll">
                <table className="mm-table" id="cramRadarTable">
                  <thead>
                    <tr>
                      <th>สาขา / สถานะ</th>
                      <th>เจอโจทย์แบบนี้</th>
                      <th>กาคำตอบนี้!</th>
                      <th>จุดระวัง</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRadar.length > 0 ? (
                      filteredRadar.map((it, idx) => (
                        <tr key={idx}>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div>{it.spec}</div>
                            <span
                              className={it.kind === 'overdue' ? 'mm-overdue-pill' : 'cram-clone-pill'}
                              style={{ marginTop: '4px' }}
                            >
                              {it.tag}
                            </span>
                          </td>
                          <td style={{ fontWeight: 600, color: 'var(--oa-text)' }}>{it.q}</td>
                          <td style={{ color: 'var(--oa-text)' }}>{renderRecall(it.ans, `r-${idx}`)}</td>
                          <td>{it.note}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: '24px' }}>
                          ไม่พบรายการที่ตรงกับคำค้นหา
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: Duels, High-Lift Cues, Top 10 Traps, 10s Image Decoder */}
        {subTab === 'traps' && (
          <>
            <div className="cram-duels-grid">
              {EXAM_DAY_DUELS.map((d, i) => (
                <article key={i} className="cram-duel-card">
                  <div className="cram-duel-kicker">{d.title}</div>
                  <div className="cram-duel-winner">{d.winner}</div>
                  <div className="cram-duel-note">{d.note}</div>
                </article>
              ))}
            </div>

            <section className="mm-table-card" id="cramAnalgesicLadder">
              <div className="mm-table-head">
                <h3 className="mm-table-title">{EXAM_DAY_ANALGESIC_LADDER.title}</h3>
                <span className="mm-row-count">AAPD 2026</span>
              </div>
              <div className="cram-decoder-list">
                {EXAM_DAY_ANALGESIC_LADDER.mechanism.map((m, idx) => (
                  <div key={idx} className="cram-decoder-item">
                    <strong>{m.label}</strong>
                    <span>{renderRecall(m.text, `an-mech-${idx}`)}</span>
                  </div>
                ))}
              </div>
              <div className="mm-table-scroll">
                <table className="mm-table">
                  <thead>
                    <tr>
                      <th>กลุ่มผู้ป่วย / ยา</th>
                      <th>ขนาดยา & ขีดจำกัดสูงสุด</th>
                      <th>ความเข้มข้นไทย & จุดระวัง</th>
                    </tr>
                  </thead>
                  <tbody>
                    {EXAM_DAY_ANALGESIC_LADDER.dosingRows.map(([who, dose, note], idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 600, color: 'var(--oa-text)' }}>{who}</td>
                        <td>{renderRecall(dose, `an-dose-${idx}`)}</td>
                        <td>{renderRecall(note, `an-note-${idx}`)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mm-table-head" style={{ borderTop: '1px solid var(--oa-border)' }}>
                <h4 className="mm-table-title">กฎ 4 ขั้น "รู้ชัวร์ว่าจะตอบอะไรในห้องสอบ NL 2"</h4>
              </div>
              <div className="cram-decoder-list">
                {EXAM_DAY_ANALGESIC_LADDER.exam4Steps.map(([step, rule], idx) => (
                  <div key={idx} className="cram-decoder-item">
                    <strong>{step}</strong>
                    <span>{renderRecall(rule, `an-step-${idx}`)}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mm-table-card">
              <div className="mm-table-head">
                <h3 className="mm-table-title">กฎสายฟ้า Cue → Answer (เรียงตามค่า Lift จริงจากคลัง 2,083 ข้อ)</h3>
              </div>
              <div className="mm-table-scroll">
                <table className="mm-table">
                  <thead>
                    <tr>
                      <th>เห็นคำนี้ในโจทย์</th>
                      <th>Lift</th>
                      <th>ชี้เป้าคำตอบที่ถูก!</th>
                    </tr>
                  </thead>
                  <tbody>
                    {EXAM_DAY_CUES.map(([cue, lift, ans], idx) => (
                      <tr key={idx}>
                        <td>{cue}</td>
                        <td style={{ fontWeight: 700, color: 'var(--oa-track-ink)', fontVariantNumeric: 'tabular-nums' }}>
                          {lift}
                        </td>
                        <td>{renderRecall(`{{${ans}}}`, `cue-${idx}`)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="cram-golden-grid">
              <section className="mm-traps-card">
                <h3 className="mm-traps-title">
                  <AlertTriangle size={15} aria-hidden="true" />
                  <span>Top 12 ตัวลวงที่ต้องขีดฆ่าทิ้งทันที</span>
                </h3>
                <ol className="cram-traps-ol">
                  {EXAM_DAY_TRAPS_10.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ol>
              </section>

              <section className="mm-table-card">
                <div className="mm-table-head">
                  <h3 className="mm-table-title">สูตรอ่านภาพ 38% ใน 10 วินาที</h3>
                </div>
                <div className="cram-decoder-list">
                  {EXAM_DAY_IMAGE_DECODER.map(([k, v], i) => (
                    <div key={i} className="cram-decoder-item">
                      <strong>{k}</strong>
                      <span>{v}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}

        {/* TAB 4: 15-Q Rapid-Fire Exam-Hall Warm-up Quiz */}
        {subTab === 'quiz' && (
          <>
            <section className="mm-banner">
              <div className="mm-banner-left">
                <Trophy size={18} style={{ color: 'var(--oa-track-ink)', flexShrink: 0 }} aria-hidden="true" />
                <span className="mm-banner-text oa-tabular" id="cramQuizScore">
                  คะแนนวอร์มสมอง: {quizStats.correct} / {quizStats.total} (ตอบแล้ว {quizStats.answered}/{quizStats.total} · เป้าผ่าน ≥ 13/16)
                </span>
              </div>
              <button type="button" className="mm-chip-btn" onClick={() => setQuizAnswers({})}>
                <RotateCcw size={14} aria-hidden="true" />
                <span>เริ่มทำใหม่</span>
              </button>
            </section>

            <div className="cram-quiz-list">
              {EXAM_DAY_QUIZ.map((item, qIdx) => {
                const picked = quizAnswers[qIdx];
                const hasPicked = picked !== undefined;
                const isCorrect = picked === item.a;
                return (
                  <article
                    key={qIdx}
                    className={`cram-quiz-card ${hasPicked ? (isCorrect ? 'is-correct' : 'is-wrong') : ''}`}
                  >
                    <h3 className="cram-quiz-q">{item.q}</h3>
                    <div className="cram-quiz-opts">
                      {item.opts.map((opt, oIdx) => {
                        let st = '';
                        if (hasPicked) {
                          if (oIdx === item.a) st = 'is-opt-correct';
                          else if (oIdx === picked) st = 'is-opt-wrong';
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            data-cq={qIdx}
                            data-co={oIdx}
                            className={`cram-quiz-opt ${st}`}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {hasPicked && (
                      <div className="cram-quiz-exp">
                        <strong className={isCorrect ? 'cram-txt-pass' : 'cram-txt-danger'}>
                          {isCorrect ? (
                            <>
                              <CheckCircle2 size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }} />
                              ถูกต้อง!
                            </>
                          ) : (
                            'ยังไม่ตรง:'
                          )}
                        </strong>{' '}
                        {item.exp}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
