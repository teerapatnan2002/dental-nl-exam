import React, { useState, useEffect, useMemo } from 'react';
import {
  Brain,
  Target,
  AlertTriangle,
  ShieldCheck,
  Repeat,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Shuffle,
  CheckCircle2,
  TrendingUp,
  Activity,
  Zap,
} from 'lucide-react';
import { API_BASE } from '../config';
import { useAuth } from '../contexts/AuthContext';

let _intelCache = null;
let _intelPromise = null;

function loadExamMLIntel() {
  if (_intelCache) return Promise.resolve(_intelCache);
  if (!_intelPromise) {
    _intelPromise = fetch('/data/exam_ml_intel.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        _intelCache = data;
        return data;
      })
      .catch((err) => {
        console.error('Failed to load exam_ml_intel.json:', err);
        _intelPromise = null;
        return null;
      });
  }
  return _intelPromise;
}

const CONF_META = {
  confident: { label: 'มั่นใจ', target: '85%', tone: 'pass' },
  unsure: { label: 'ไม่มั่นใจ', target: '50%', tone: 'warn' },
  hard: { label: 'เดา / ทำไม่ได้', target: '25%', tone: 'danger' },
  unrated: { label: 'ไม่ระบุ', target: '—', tone: 'muted' },
};

export default function MLIntelligencePanel({
  activeTrack = 'nl2',
  apiLevel = 'nl2',
  onLaunchIds = null,
  launchingIds = null,
  onOpenTopic = null,
}) {
  const { user, token, authFetch } = useAuth() || {};
  const isLaw = activeTrack === 'law';
  const isNL1 = activeTrack === 'nl1';

  const [intel, setIntel] = useState(_intelCache);
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [expandedClusterId, setExpandedClusterId] = useState(null);
  const [expandedRuleId, setExpandedRuleId] = useState(null);
  const [showAllOverdue, setShowAllOverdue] = useState(false);

  // Lazy load static CDN ML intelligence bundle once (0 Lambda bytes)
  useEffect(() => {
    if (intel) return undefined;
    let alive = true;
    loadExamMLIntel().then((res) => {
      if (alive && res) setIntel(res);
    });
    return () => { alive = false; };
  }, [intel]);

  // Fetch live Personal Learner ML profile keyed ONLY on [token, authFetch, apiLevel]
  // so NL 2 <-> กฎหมาย triggers 0 network requests!
  useEffect(() => {
    if (!token || !authFetch) {
      setProfile(null);
      return undefined;
    }
    let alive = true;
    setLoadingProfile(true);
    authFetch(`${API_BASE}/api/tracking/ml-profile?exam_level=${encodeURIComponent(apiLevel)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (alive && data) setProfile(data);
      })
      .catch((err) => {
        console.error('Failed to load ML profile:', err);
      })
      .finally(() => {
        if (alive) setLoadingProfile(false);
      });
    return () => { alive = false; };
  }, [token, authFetch, apiLevel]);

  // Track-scoped slices (zero refetch on NL2 <-> Law)
  const scoped = useMemo(() => {
    const cloneKey = isNL1 ? 'nl1' : isLaw ? 'nl2_law' : 'nl2_clinical';
    const overdueKey = isNL1 ? 'nl1' : 'nl2_clinical';

    const cloneData = intel?.clones?.[cloneKey] || null;
    const overdueList = isLaw ? [] : (intel?.overdue_topics?.[overdueKey] || []);
    const auditRules = intel?.self_audit || [];

    const cats = (profile?.category_mastery || []).filter((c) => (isLaw ? c.is_law : !c.is_law));
    const blindspots = (profile?.calibration?.blindspots || []).filter((b) => (isLaw ? b.is_law : !b.is_law));
    const blindspotIds = blindspots.map((b) => b.question_id);
    const confusion = (profile?.confusion_cells || []).filter((c) => (isLaw ? c.is_law : !c.is_law));
    const traps = (profile?.trap_patterns || []).filter((t) => (isLaw ? t.is_law : !t.is_law));
    const weakTopics = (profile?.weak_topics || []).filter((t) => (isLaw ? t.is_law : !t.is_law));
    const recommendedIds = isLaw
      ? (profile?.law_recommended_question_ids || [])
      : (profile?.recommended_question_ids || []);

    return {
      cloneData,
      overdueList,
      auditRules,
      cats,
      blindspots,
      blindspotIds,
      confusion,
      traps,
      weakTopics,
      recommendedIds,
    };
  }, [intel, profile, isNL1, isLaw]);

  const meta = intel?.meta || null;
  const dq = profile?.data_quality || null;
  const summ = profile?.summary || null;
  const calBuckets = profile?.calibration?.buckets || null;
  const posStats = profile?.choice_position_stats || null;
  const dwell = profile?.dwell_time || null;
  const cog = profile?.cognitive_profile || null;
  const isColdStart = profile?.status === 'cold_start';

  const visibleOverdue = showAllOverdue ? scoped.overdueList : scoped.overdueList.slice(0, 8);
  const topClusters = scoped.cloneData?.top_clusters?.slice(0, 8) || [];

  const handleLaunch = (key, qids) => {
    if (onLaunchIds && Array.isArray(qids) && qids.length > 0) {
      onLaunchIds(key, qids);
    }
  };

  return (
    <div className="ml-stack">
      {/* ══════════════════════════════════════════════════
          CARD 1: Personal Learner ML & Adaptive Next-10
          ══════════════════════════════════════════════════ */}
      <section className="oa-card ml-card" aria-label="Personal Learner ML Coach">
        <div className="ml-card-head">
          <div>
            <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
              <Brain size={18} style={{ color: 'var(--oa-track-ink)' }} />
              Personal Learner ML Coach ({isLaw ? 'NL กฎหมาย' : isNL1 ? 'NL 1 พื้นฐาน' : 'NL 2 คลินิก'})
            </h3>
            <p className="oa-section-sub" style={{ margin: 0 }}>
              คำนวณความแม่นยำแบบ Bayesian Beta-Binomial (ถ่วงน้ำหนักความล่าสุด 30 วัน), อัตราการจำ SM-2 และจุดบอดความมั่นใจสูง
            </p>
          </div>
          <span className="ml-shuffle-badge">
            <Shuffle size={12} /> สลับช้อยส์ ON (แก้ Bias ข้อ 1)
          </span>
        </div>

        {!user || !token ? (
          <div className="ml-empty-box">
            <strong>เข้าสู่ระบบเพื่อปลดล็อก Personal Learner ML</strong>
            <p>
              ระบบจะสร้างกราฟความแม่นยำ Bayesian, จุดบอดความมั่นใจสูง และคิวข้อสอบ ROI สูงสุด 10 ข้อเฉพาะตัวคุณทันที
              (ด้านล่างยังสามารถดูเทรนด์ข้อสอบรีไซเคิล หัวข้อค้างออก 2570 และผลตรวจกฎคลินิก 10 ข้อได้ตามปกติ)
            </p>
          </div>
        ) : loadingProfile && !profile ? (
          <div className="ml-empty-box">กำลังวิเคราะห์ประวัติการทำข้อสอบด้วยโมเดล Bayesian &amp; SM-2…</div>
        ) : (
          <>
            <div className="ml-kpi-grid">
              <div className="ml-kpi">
                <span className="ml-kpi-label">Bayesian Mastery</span>
                <strong className="ml-kpi-val oa-tabular">
                  {summ?.bayesian_overall_pct != null ? `${summ.bayesian_overall_pct}%` : '—'}
                </strong>
                <span className="ml-kpi-sub oa-tabular">
                  {summ?.overall_ci_low != null ? `95% CI: ${summ.overall_ci_low}–${summ.overall_ci_high}%` : 'ยังไม่มีข้อมูล'}
                </span>
              </div>

              <div className="ml-kpi">
                <span className="ml-kpi-label">SM-2 Retention R(t)</span>
                <strong className="ml-kpi-val oa-tabular">
                  {summ?.overall_retention_pct != null ? `${summ.overall_retention_pct}%` : '—'}
                </strong>
                <span className="ml-kpi-sub oa-tabular">
                  {summ ? `เสี่ยงลืม ${summ.due_or_decaying_count} ข้อ` : 'ยังไม่มีประวัติ'}
                </span>
              </div>

              <div className="ml-kpi">
                <span className="ml-kpi-label">จุดบอดความมั่นใจสูง</span>
                <strong
                  className="ml-kpi-val oa-tabular"
                  style={{ color: scoped.blindspots.length > 0 ? 'var(--oa-status-danger)' : 'var(--oa-status-pass)' }}
                >
                  {scoped.blindspots.length}
                </strong>
                <span className="ml-kpi-sub oa-tabular">
                  มั่นใจแต่ตอบผิด{summ?.lucky_guess_count ? ` · เดาถูก ${summ.lucky_guess_count}` : ''}
                </span>
              </div>

              <div className="ml-kpi">
                <span className="ml-kpi-label">Calibration (ECE)</span>
                <strong className="ml-kpi-val oa-tabular">
                  {summ?.ece_pct != null ? `${summ.ece_pct}%` : 'รอข้อมูล'}
                </strong>
                <span className="ml-kpi-sub">
                  {summ?.ece_pct != null ? 'ยิ่งต่ำยิ่งแม่น (ประเมินตนเองตรง)' : 'กดระดับความมั่นใจ ≥ 5 ข้อ'}
                </span>
              </div>
            </div>

            {isColdStart && (
              <div className="ml-callout-note">
                <Sparkles size={15} style={{ color: 'var(--oa-track-ink)', flexShrink: 0 }} />
                <span>
                  คุณยังไม่มีประวัติทำข้อสอบในสนามนี้ — เริ่มทำชุดวินิจฉัย 10 ข้อแรกเพื่อให้โมเดล Bayesian เริ่มเรียนรู้จุดแข็ง/จุดอ่อนของคุณทันที
                </span>
              </div>
            )}

            <div className="ml-action-row">
              {scoped.recommendedIds.length > 0 && (
                <button
                  type="button"
                  className="oa-btn-primary ml-action-btn"
                  disabled={launchingIds === 'ml_next10'}
                  onClick={() => handleLaunch('ml_next10', scoped.recommendedIds.slice(0, 10))}
                >
                  <Zap size={15} />
                  {launchingIds === 'ml_next10'
                    ? 'กำลังเตรียมชุด…'
                    : `ฝึก ${Math.min(10, scoped.recommendedIds.length)} ข้อ ROI สูงสุด`}
                </button>
              )}

              {scoped.blindspotIds.length > 0 && (
                <button
                  type="button"
                  className="oa-btn-secondary ml-action-btn"
                  disabled={launchingIds === 'ml_blindspots'}
                  onClick={() => handleLaunch('ml_blindspots', scoped.blindspotIds.slice(0, 12))}
                >
                  <AlertTriangle size={15} style={{ color: 'var(--oa-status-danger)' }} />
                  {launchingIds === 'ml_blindspots'
                    ? 'กำลังเปิด…'
                    : `ซ่อมจุดบอดความมั่นใจสูง (${scoped.blindspotIds.length})`}
                </button>
              )}

              {!isLaw && profile?.decaying_question_ids?.length > 0 && (
                <button
                  type="button"
                  className="oa-btn-secondary ml-action-btn"
                  disabled={launchingIds === 'ml_decay'}
                  onClick={() => handleLaunch('ml_decay', profile.decaying_question_ids.slice(0, 10))}
                >
                  <Clock size={15} style={{ color: 'var(--oa-status-warn)' }} />
                  {launchingIds === 'ml_decay'
                    ? 'กำลังเปิด…'
                    : `ทวนข้อเสี่ยงลืม (${profile.decaying_question_ids.length})`}
                </button>
              )}
            </div>

            {/* Calibration mini-row + Data Quality Transparency */}
            {calBuckets && (
              <div className="ml-cal-strip">
                {(['confident', 'unsure', 'hard', 'unrated']).map((k) => {
                  const b = calBuckets[k];
                  const m = CONF_META[k];
                  return (
                    <div key={k} className={`ml-cal-pill tone-${m.tone}`}>
                      <span className="ml-cal-name">{m.label}</span>
                      <strong className="oa-tabular">
                        {b?.accuracy_pct != null ? `${b.accuracy_pct}%` : '—'}
                      </strong>
                      <span className="ml-cal-cnt oa-tabular">n={b?.count ?? 0}</span>
                    </div>
                  );
                })}
                {cog && (
                  <div className="ml-cal-pill tone-muted">
                    <span className="ml-cal-name">R / A / P</span>
                    <strong className="oa-tabular">
                      {cog.R?.accuracy_pct ?? '—'} / {cog.A?.accuracy_pct ?? '—'} / {cog.P?.accuracy_pct ?? '—'}%
                    </strong>
                  </div>
                )}
              </div>
            )}

            {dq && (
              <div className="ml-data-quality oa-tabular">
                <Activity size={13} style={{ flexShrink: 0 }} />
                <span>
                  ข้อมูลที่ใช้ฝึก: {dq.total_answers} คำตอบ ({dq.unique_answered} ข้อไม่ซ้ำ) · ระบุความมั่นใจ {dq.rated_confidence_count} ·
                  จับเวลาจริง {dq.valid_timed_count}
                  {dwell?.rushed_wrong_count > 0 ? ` · ตอบเร็วเกินไปผิด ${dwell.rushed_wrong_count} ข้อ` : ''}
                  {dwell?.overthought_wrong_count > 0 ? ` · คิดนานเกิน 90วิ ผิด ${dwell.overthought_wrong_count} ข้อ` : ''}
                </span>
              </div>
            )}
          </>
        )}
      </section>

      {/* ══════════════════════════════════════════════════
          CARD 2: Bayesian ROI Table, Confusion Matrix & Traps
          ══════════════════════════════════════════════════ */}
      {user && token && profile && !isColdStart && (
        <section className="oa-card ml-card" aria-label="Bayesian ROI และกับดักส่วนตัว">
          <div className="ml-card-head">
            <div>
              <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
                <TrendingUp size={18} style={{ color: 'var(--oa-track-ink)' }} />
                ลำดับความคุ้มค่า (Expected Score Gain) &amp; จุดพลาดซ้ำ
              </h3>
              <p className="oa-section-sub" style={{ margin: 0 }}>
                เรียงตามคะแนนที่คาดว่าจะเพิ่มได้สูงสุดจากน้ำหนักพิมพ์เขียว ศ.ป.ท. คูณกับช่องว่างความเชี่ยวชาญของคุณ
              </p>
            </div>
          </div>

          {scoped.cats.length > 0 && (
            <div className="ml-table-wrap">
              <table className="ml-table">
                <thead>
                  <tr>
                    <th>สาขา</th>
                    <th>น้ำหนัก TOS</th>
                    <th>ทำแล้ว</th>
                    <th>Bayesian % (95% CI)</th>
                    <th>จำได้ R(t)</th>
                    <th>Gain (+คะแนน)</th>
                    <th>ฝึก</th>
                  </tr>
                </thead>
                <tbody>
                  {scoped.cats.map((row) => (
                    <tr key={row.category}>
                      <td className="ml-td-main">{row.category}</td>
                      <td className="oa-tabular">{row.tos_weight_pct ? `${row.tos_weight_pct}%` : '—'}</td>
                      <td className="oa-tabular">{row.attempts} ข้อ</td>
                      <td className="oa-tabular">
                        <strong
                          style={{
                            color:
                              row.bayesian_mastery_pct >= 75
                                ? 'var(--oa-status-pass)'
                                : row.bayesian_mastery_pct >= 60
                                ? 'var(--oa-status-warn)'
                                : 'var(--oa-status-danger)',
                          }}
                        >
                          {row.bayesian_mastery_pct}%
                        </strong>{' '}
                        <span className="ml-ci-text">({row.ci_95_low}–{row.ci_95_high})</span>
                      </td>
                      <td className="oa-tabular">{row.avg_retention_pct != null ? `${row.avg_retention_pct}%` : '—'}</td>
                      <td className="oa-tabular">
                        <span className="ml-gain-pill">+{row.expected_gain_pts}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="ml-mini-btn"
                          disabled={!row.question_ids?.length || launchingIds === `roi_${row.category}`}
                          onClick={() => handleLaunch(`roi_${row.category}`, row.question_ids)}
                        >
                          <Target size={13} /> ฝึก
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Blindspots + Distractor Traps + Confusion Matrix */}
          <div className="ml-two-col">
            <div className="ml-sub-panel">
              <div className="ml-sub-title">Personal Confusion Matrix (สาขา × Task ที่พลาดบ่อย)</div>
              {scoped.confusion.length === 0 ? (
                <p className="ml-muted-p">ยังไม่พบจุดพลาดซ้ำในสนามนี้</p>
              ) : (
                <div className="ml-chip-list">
                  {scoped.confusion.slice(0, 8).map((cell) => (
                    <button
                      key={`${cell.category}_${cell.task}`}
                      type="button"
                      className="ml-confusion-chip"
                      onClick={() => handleLaunch(`conf_${cell.category}_${cell.task}`, cell.question_ids)}
                    >
                      <span className="ml-conf-label">{cell.category} · {cell.task}</span>
                      <span className="ml-conf-stat oa-tabular">พลาด {cell.wrong}/{cell.attempts} ({cell.accuracy_pct}%)</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="ml-sub-panel">
              <div className="ml-sub-title">Personal Distractor Trap Fingerprint</div>
              {scoped.traps.length === 0 ? (
                <p className="ml-muted-p">ยังไม่พบรูปแบบตัวลวงซ้ำ — ทำโจทย์เพิ่มเพื่อให้ ML จับคู่กับดัก</p>
              ) : (
                <div className="ml-trap-list">
                  {scoped.traps.slice(0, 5).map((tp) => (
                    <button
                      key={`${tp.picked_concept}_${tp.correct_concept}`}
                      type="button"
                      className="ml-trap-item"
                      onClick={() => handleLaunch(`trap_${tp.picked_concept}`, tp.question_ids)}
                    >
                      <span className="ml-trap-flow">
                        <b className="is-wrong">{tp.picked_concept}</b> → <b className="is-right">{tp.correct_concept}</b>
                      </span>
                      <span className="ml-trap-cnt oa-tabular">{tp.count} ครั้ง</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {scoped.blindspots.length > 0 && (
            <div className="ml-sub-panel">
              <div className="ml-sub-title">ตัวอย่างจุดบอดความมั่นใจสูง (ตอบมั่นใจแต่พลาด)</div>
              <div className="ml-blindspot-list">
                {scoped.blindspots.slice(0, 4).map((bs) => (
                  <div key={bs.question_id} className="ml-blindspot-item">
                    <div className="ml-bs-meta oa-tabular">
                      Q#{bs.question_id} · {bs.category}{bs.must_know_topic ? ` · ${bs.must_know_topic}` : ''}
                    </div>
                    <div className="ml-bs-q">{bs.snippet}</div>
                    <div className="ml-bs-diff">
                      <span className="is-wrong">คุณเลือก: {bs.selected_text}</span>
                      <span className="is-right">เฉลย: {bs.correct_text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {posStats && posStats.total_labeled >= 10 && (
            <div className="ml-callout-note">
              <Shuffle size={15} style={{ color: 'var(--oa-track-ink)', flexShrink: 0 }} />
              <span className="oa-tabular">
                สถิติตำแหน่งตัวเลือกของคุณ: เลือกข้อ 1 คิดเป็น <b>{posStats.choice_1_pick_pct}%</b> (ถูก {posStats.choice_1_accuracy_pct ?? '—'}% vs ข้ออื่น {posStats.other_accuracy_pct ?? '—'}%) —
                ระบบเปิด <b>สลับช้อยส์เป็นค่าเริ่มต้น</b> เพื่อตัดอคติจำตำแหน่งข้อ 1 (37.8% ในคลังจริง)
              </span>
            </div>
          )}
        </section>
      )}

      {/* ══════════════════════════════════════════════════
          CARD 3: Repeat-Clone & 2570 Overdue Topic Radar
          ══════════════════════════════════════════════════ */}
      <section className="oa-card ml-card" aria-label="เรดาร์หัวข้อค้างออก 2570 และข้อสอบรีไซเคิลข้ามปี">
        <div className="ml-card-head">
          <div>
            <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
              <Repeat size={18} style={{ color: 'var(--oa-track-ink)' }} />
              เรดาร์ข้อสอบรีไซเคิลข้ามปี &amp; หัวข้อค้างออก 2570
            </h3>
            <p className="oa-section-sub" style={{ margin: 0 }}>
              ตรวจจับด้วย TF-IDF หลังตัดอายุ/เพศ/เลขซี่ฟัน เพื่อให้เห็นข้อสอบที่วนออกซ้ำและหัวข้อประจำที่หายไปในปี 2569
            </p>
          </div>
          {scoped.cloneData?.drill_qids?.length > 0 && (
            <button
              type="button"
              className="oa-btn-primary ml-action-btn"
              disabled={launchingIds === 'ml_clones'}
              onClick={() => handleLaunch('ml_clones', scoped.cloneData.drill_qids.slice(0, 15))}
            >
              <Repeat size={14} />
              {launchingIds === 'ml_clones' ? 'กำลังเปิด…' : 'ฝึกชุดข้อรีไซเคิล'}
            </button>
          )}
        </div>

        <div className="ml-two-col">
          {/* Overdue Topics Column */}
          <div className="ml-sub-panel">
            <div className="ml-sub-title">
              หัวข้อค้างออก 2570 {isLaw ? '(ไม่แยกหมวดกฎหมาย)' : `(${scoped.overdueList.length} หัวข้อ)`}
            </div>
            {isLaw ? (
              <p className="ml-muted-p">
                หมวดกฎหมายออกครอบคลุมทั้ง 4 พระราชบัญญัติหลักทุกปี — แนะนำใช้ปุ่ม <b>ฝึกชุดข้อรีไซเคิล</b> ด้านขวาเพื่อเก็บจุดที่วนออกซ้ำครับ
              </p>
            ) : scoped.overdueList.length === 0 ? (
              <p className="ml-muted-p">กำลังโหลดข้อมูลหัวข้อค้างออก…</p>
            ) : (
              <>
                <div className="ml-overdue-list">
                  {visibleOverdue.map((ov) => (
                    <div key={`${ov.category}_${ov.topic}`} className="ml-overdue-item">
                      <div className="ml-ov-top">
                        <div className="ml-ov-info">
                          <div className="ml-ov-topic">{ov.topic}</div>
                          <div className="ml-ov-meta oa-tabular">
                            {ov.category} · ออก {ov.years_appeared}/{ov.total_years} ปี ({ov.total_qs} ข้อ) ·
                            {ov.signal_type === 'absent_2569'
                              ? ` หายในปี 2569 (ล่าสุด ${ov.last_year})`
                              : ` ปี 2569 ออกลดลง (${ov.n_2569} vs เฉลี่ย ${ov.avg_per_yr}/ปี)`}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="ml-mini-btn"
                          onClick={() => {
                            if (ov.question_ids?.length) {
                              handleLaunch(`ov_${ov.topic}`, ov.question_ids.slice(0, 10));
                            } else if (onOpenTopic) {
                              onOpenTopic(ov.topic);
                            }
                          }}
                        >
                          ฝึก
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {scoped.overdueList.length > 8 && (
                  <button
                    type="button"
                    className="ml-link-more"
                    onClick={() => setShowAllOverdue((v) => !v)}
                  >
                    {showAllOverdue ? 'ซ่อนลง' : `ดูเพิ่มอีก ${scoped.overdueList.length - 8} หัวข้อ`}
                  </button>
                )}
              </>
            )}
          </div>

          {/* Repeat-Clone Clusters Column */}
          <div className="ml-sub-panel">
            <div className="ml-sub-title oa-tabular">
              กลุ่มข้อสอบรีไซเคิลข้ามปี ({scoped.cloneData ? `${scoped.cloneData.total_clusters} กลุ่ม · ${scoped.cloneData.total_pairs} คู่` : '…'})
            </div>
            {topClusters.length === 0 ? (
              <p className="ml-muted-p">กำลังโหลดกลุ่มข้อสอบรีไซเคิล…</p>
            ) : (
              <div className="ml-cluster-list">
                {topClusters.map((cl) => {
                  const open = expandedClusterId === `${activeTrack}_${cl.cluster_id}`;
                  return (
                    <div key={cl.cluster_id} className="ml-cluster-card">
                      <button
                        type="button"
                        className="ml-cluster-head"
                        aria-expanded={open}
                        onClick={() =>
                          setExpandedClusterId(open ? null : `${activeTrack}_${cl.cluster_id}`)
                        }
                      >
                        <div className="ml-cluster-meta">
                          <span className="ml-cluster-cat">{cl.category}</span>
                          <span className="ml-cluster-years oa-tabular">
                            ออก {cl.years.length} ปี ({cl.years.join(' · ')}) · คล้าย {cl.max_sim_pct}%
                          </span>
                          <span className="ml-cluster-preview">{cl.items[0]?.q}</span>
                        </div>
                        {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>
                      {open && (
                        <div className="ml-cluster-body">
                          {cl.items.map((it) => (
                            <div key={it.id} className="ml-cluster-item">
                              <div className="ml-ci-head oa-tabular">Q#{it.id} · ปี {it.yr}</div>
                              <div className="ml-ci-q">{it.q}</div>
                              {it.ans && <div className="ml-ci-ans">เฉลย: {it.ans}</div>}
                            </div>
                          ))}
                          <button
                            type="button"
                            className="ml-mini-btn"
                            onClick={() => handleLaunch(`cl_${cl.cluster_id}`, cl.items.map((x) => x.id))}
                          >
                            <Target size={13} /> ฝึกทั้งกลุ่มนี้ ({cl.items.length} ข้อ)
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          CARD 4: Self-Auditing Verified Clinical Rules
          ══════════════════════════════════════════════════ */}
      <section className="oa-card ml-card" aria-label="ระบบตรวจสอบกฎคลินิกอัตโนมัติ">
        <div className="ml-card-head">
          <div>
            <h3 className="oa-section-title" style={{ marginBottom: '4px' }}>
              <ShieldCheck size={18} style={{ color: 'var(--oa-status-pass)' }} />
              Self-Audit: กฎคลินิกที่ตรวจสอบแล้ว ({meta ? `${meta.rules_clean}/${meta.rules_count} ผ่าน` : '10 กฎ'})
            </h3>
            <p className="oa-section-sub" style={{ margin: 0 }}>
              สแกนความขัดแย้งข้ามข้อสอบทั้งคลังอัตโนมัติ ({meta ? `${meta.total_active_qs.toLocaleString()} ข้อใช้งานจริง` : '4,843 ข้อ'})
            </p>
          </div>
          {meta && (
            <span className={`oa-badge ${meta.total_flagged === 0 ? 'oa-badge-pass' : 'oa-badge-warn'}`}>
              {meta.total_flagged === 0 ? 'ไม่พบความขัดแย้ง' : `รอตรวจ ${meta.total_flagged} ข้อ`}
            </span>
          )}
        </div>

        <div className="ml-rule-list">
          {scoped.auditRules.map((rule) => {
            const open = expandedRuleId === rule.id;
            return (
              <div key={rule.id} className="ml-rule-item">
                <button
                  type="button"
                  className="ml-rule-head"
                  aria-expanded={open}
                  onClick={() => setExpandedRuleId(open ? null : rule.id)}
                >
                  <div className="ml-rule-left">
                    <CheckCircle2
                      size={15}
                      style={{
                        flexShrink: 0,
                        color: rule.status === 'clean' ? 'var(--oa-status-pass)' : 'var(--oa-status-warn)',
                      }}
                    />
                    <div className="ml-rule-titles">
                      <span className="ml-rule-name">{rule.title}</span>
                      <span className="ml-rule-meta oa-tabular">
                        {rule.specialty} · ตรวจ {rule.matched_count} ข้อ · ขัดแย้ง {rule.flagged_count}
                      </span>
                    </div>
                  </div>
                  <div className="ml-rule-right">
                    <span className={`oa-badge ${rule.status === 'clean' ? 'oa-badge-pass' : 'oa-badge-warn'}`}>
                      {rule.status === 'clean' ? 'ผ่าน' : 'ทบทวน'}
                    </span>
                    {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </div>
                </button>
                {open && (
                  <div className="ml-rule-body">
                    <p className="ml-rule-desc">{rule.verified_rule}</p>
                    {rule.flagged_items?.length > 0 && (
                      <div className="ml-flagged-list">
                        {rule.flagged_items.map((fi) => (
                          <div key={fi.id} className="ml-flagged-item">
                            <b className="oa-tabular">Q#{fi.id} ({fi.yr})</b> — {fi.reason}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
