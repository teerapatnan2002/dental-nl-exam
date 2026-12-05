import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  GitBranch,
  Clock,
  AlertTriangle,
  BookOpen,
  GraduationCap,
  Brain,
  Eye,
  RotateCcw,
} from 'lucide-react';
import ClinicalPathwayDiagram from './ClinicalPathwayDiagram';
import RichLectureText, {
  estimateReadingMinutes,
  extractLectureSections,
} from './RichLectureText';
import { getLectureCrossLinks } from '../data/lectureCrossLinks';
import LectureFigureGallery from './LectureFigureGallery';
import { getLectureFigures } from '../data/lectureFigures';

function sanitizeAnchorPrefix(str) {
  const cleaned = String(str || 'guide')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned ? `mc-${cleaned.slice(0, 48)}` : 'mc-guide';
}

function truncatePillTitle(str, maxLen = 28) {
  const s = String(str || '').trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, maxLen).trim()}…`;
}

export default function MasterclassLectureCard({
  guide,
  guideId = '',
  variant = 'standalone', // 'embedded' | 'guest' | 'standalone'
  masterclassPathway = null,
  showAsPathway = false,
  onTogglePathway = null,
  onOpenExamTopic = null,
  onOpenLab = null,
  quickCheckAnchorId = null,
  showFigures = true,
}) {
  const [recallMode, setRecallMode] = useState(false);
  const [revealedCells, setRevealedCells] = useState({});
  const [expandSignal, setExpandSignal] = useState(null);

  useEffect(() => {
    setRecallMode(false);
    setRevealedCells({});
    setExpandSignal(null);
  }, [guide?.title, guideId]);

  const anchorPrefix = useMemo(
    () => `${variant}-${sanitizeAnchorPrefix(guideId || guide?.title)}`,
    [variant, guideId, guide?.title]
  );

  const mechSections = useMemo(
    () => extractLectureSections(guide?.core_mechanism, `${anchorPrefix}-sec`),
    [guide?.core_mechanism, anchorPrefix]
  );

  const hasMatrix =
    Array.isArray(guide?.matrix_headers) &&
    guide.matrix_headers.length > 0 &&
    Array.isArray(guide?.matrix_rows) &&
    guide.matrix_rows.length > 0;

  const maskableCellKeys = useMemo(() => {
    if (!hasMatrix) return [];
    const keys = [];
    guide.matrix_rows.forEach((row, rIdx) => {
      if (!Array.isArray(row)) return;
      row.forEach((_, cIdx) => {
        if (cIdx > 0) keys.push(`${rIdx}-${cIdx}`);
      });
    });
    return keys;
  }, [hasMatrix, guide]);

  const revealedCount = useMemo(
    () => maskableCellKeys.filter((k) => Boolean(revealedCells[k])).length,
    [maskableCellKeys, revealedCells]
  );

  const crossLinks = useMemo(
    () =>
      onOpenLab && guide
        ? getLectureCrossLinks(guideId, guide.category || guide.specialty, guide.title)
        : [],
    [onOpenLab, guideId, guide]
  );

  const figures = useMemo(
    () => (showFigures && guideId ? getLectureFigures(guideId) : []),
    [showFigures, guideId]
  );

  if (!guide) return null;

  const badgeColor = guide.badgeColor || '#2563eb';
  const readingMinutes = estimateReadingMinutes(guide);
  const pearlText = guide.pearl || guide.high_yield_pearl;
  const pitfalls = Array.isArray(guide.pitfalls) ? guide.pitfalls : [];
  const isLongMechanism = String(guide.core_mechanism || '').length >= 1100;

  const isEmbedded = variant === 'embedded';
  const isGuest = variant === 'guest';
  const isStandalone = variant === 'standalone';

  const figuresAnchorId = `${anchorPrefix}-figures`;
  const matrixAnchorId = `${anchorPrefix}-matrix`;
  const pitfallsAnchorId = `${anchorPrefix}-pitfalls`;
  const pearlAnchorId = `${anchorPrefix}-pearl`;

  const showMiniToc =
    mechSections.length >= 2 || figures.length > 0 || hasMatrix || pitfalls.length > 0;

  const handleJumpTo = (
    elementId,
    { expandSection = false, ensureTextMode = false } = {}
  ) => {
    if (ensureTextMode && showAsPathway && onTogglePathway) {
      onTogglePathway();
    }
    if (expandSection) {
      setExpandSignal({ id: elementId, nonce: Date.now() });
    }
    setTimeout(() => {
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 45);
  };

  const cardStyle = isEmbedded
    ? {
        marginBottom: '2rem',
        padding: '1.35rem 1.45rem',
        borderRadius: '14px',
        background: 'rgba(37, 99, 235, 0.04)',
        border: `1px solid ${badgeColor}35`,
        borderTop: `4px solid ${badgeColor}`,
      }
    : isGuest
    ? {
        marginBottom: '1.5rem',
        padding: '1.35rem 1.5rem',
        borderRadius: '14px',
        background: 'var(--surface-card)',
        border: `1px solid ${badgeColor}35`,
        borderTop: `4px solid ${badgeColor}`,
      }
    : {};

  const toggleRecallCell = (cellKey) => {
    setRevealedCells((prev) => ({ ...prev, [cellKey]: !prev[cellKey] }));
  };

  const revealAllCells = () => {
    const next = {};
    maskableCellKeys.forEach((k) => {
      next[k] = true;
    });
    setRevealedCells(next);
  };

  const hideAllCells = () => {
    setRevealedCells({});
  };

  const matrixSection = hasMatrix ? (
    <div
      id={matrixAnchorId}
      className="lecture-anchor-target"
      style={{ marginBottom: isEmbedded ? '1.35rem' : '1.75rem' }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.55rem',
          marginBottom: '0.6rem',
        }}
      >
        <h3
          style={{
            color: 'var(--accent)',
            fontSize: isStandalone ? '1.05rem' : '0.96rem',
            fontWeight: 800,
            margin: 0,
          }}
        >
          {isStandalone
            ? '1. ตารางเปรียบเทียบการวินิจฉัยและการรักษา (Clinical Decision Matrix)'
            : '2. ตารางเปรียบเทียบการวินิจฉัยและการรักษา (Clinical Decision Matrix)'}
        </h3>

        <button
          type="button"
          onClick={() => setRecallMode((prev) => !prev)}
          className={`lecture-recall-toggle ${recallMode ? 'is-active' : ''}`}
        >
          {recallMode ? <Eye size={14} /> : <Brain size={14} />}
          {recallMode ? '👁️ แสดงตารางปกติ' : '🧠 โหมดทบทวน (ซ่อนคำตอบในตาราง)'}
        </button>
      </div>

      {recallMode && (
        <div className="lecture-recall-bar">
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-sub)' }}>
            เปิดเฉลยแล้ว{' '}
            <strong style={{ color: 'var(--primary-light)' }}>
              {revealedCount} / {maskableCellKeys.length}
            </strong>{' '}
            ช่อง — แตะช่องที่เบลอเพื่อเช็กความจำทีละข้อ
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <button
              type="button"
              onClick={revealAllCells}
              disabled={revealedCount === maskableCellKeys.length}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.2rem 0.55rem' }}
            >
              เปิดทั้งหมด
            </button>
            <button
              type="button"
              onClick={hideAllCells}
              disabled={revealedCount === 0}
              className="btn btn-secondary btn-sm"
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '0.2rem 0.55rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <RotateCcw size={12} /> ซ่อนใหม่ทั้งหมด
            </button>
          </div>
        </div>
      )}

      <div className="lecture-matrix-wrap">
        <table className="lecture-matrix-table">
          <thead>
            <tr>
              {guide.matrix_headers.map((h, i) => (
                <th key={i}>
                  <RichLectureText text={String(h)} inline />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {guide.matrix_rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => {
                  const cellKey = `${rIdx}-${cIdx}`;
                  const isKeyCol = cIdx === 0;
                  const isMasked = recallMode && !isKeyCol;
                  const isRevealed = Boolean(revealedCells[cellKey]);

                  if (!isMasked) {
                    return (
                      <td key={cIdx} className={isKeyCol ? 'is-key-col' : undefined}>
                        <RichLectureText text={String(cell ?? '')} inline highlightNumbers />
                      </td>
                    );
                  }

                  return (
                    <td key={cIdx} className="is-recall-td">
                      <button
                        type="button"
                        onClick={() => toggleRecallCell(cellKey)}
                        aria-expanded={isRevealed}
                        className={`lecture-recall-cell ${isRevealed ? 'is-revealed' : 'is-hidden'}`}
                        title={isRevealed ? 'แตะเพื่อซ่อนอีกครั้ง' : 'แตะเพื่อดูเฉลย'}
                      >
                        {isRevealed ? (
                          <RichLectureText text={String(cell ?? '')} inline highlightNumbers />
                        ) : (
                          <span className="lecture-recall-hint">แตะเพื่อดูเฉลย</span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  ) : null;

  const mechanismAndFiguresSection = (
    <>
      {guide.core_mechanism && (
        <div style={{ marginBottom: isEmbedded ? '1.35rem' : '1.75rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.6rem',
              marginBottom: '0.65rem',
            }}
          >
            <h3
              style={{
                color: 'var(--primary-light)',
                fontSize: isStandalone ? '1.05rem' : '0.96rem',
                fontWeight: 800,
                margin: 0,
              }}
            >
              {isStandalone
                ? '4. กลไกพยาธิสรีรวิทยาและหลักการคิดเชิงลึก (Core Mechanism)'
                : '1. กลไกพยาธิสรีรวิทยาและหลักการคิดเชิงลึก (Core Mechanism)'}
            </h3>

            {masterclassPathway && onTogglePathway && (
              <button
                type="button"
                onClick={onTogglePathway}
                style={{
                  padding: '0.32rem 0.78rem',
                  borderRadius: '20px',
                  fontSize: '0.77rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  border: showAsPathway
                    ? '1px solid rgba(56, 189, 248, 0.5)'
                    : '1px solid var(--border)',
                  background: showAsPathway
                    ? 'rgba(14, 165, 233, 0.16)'
                    : 'var(--surface-card)',
                  color: showAsPathway ? 'var(--ink-sky)' : 'var(--text-sub)',
                }}
              >
                <GitBranch size={14} />
                {showAsPathway ? '📄 อ่านแบบข้อความ' : '🔀 ดูเป็นแผนผัง Pathway'}
              </button>
            )}
          </div>

          {showAsPathway && masterclassPathway ? (
            <ClinicalPathwayDiagram pathway={masterclassPathway} compact={isEmbedded} />
          ) : (
            <div className="lecture-mechanism-box">
              <RichLectureText
                text={guide.core_mechanism}
                highlightNumbers
                collapsible={isLongMechanism}
                anchorPrefix={`${anchorPrefix}-sec`}
                forceExpandAnchor={expandSignal}
              />
            </div>
          )}
        </div>
      )}

      <LectureFigureGallery
        figures={figures}
        anchorId={figuresAnchorId}
        compact={isEmbedded}
      />
    </>
  );

  const pitfallsSection = pitfalls.length > 0 ? (
    <div
      id={pitfallsAnchorId}
      className="lecture-anchor-target"
      style={{ marginBottom: isEmbedded ? '1.25rem' : '1.65rem' }}
    >
      <h3
        style={{
          color: 'var(--warning)',
          fontSize: isStandalone ? '1.05rem' : '0.96rem',
          fontWeight: 800,
          margin: '0 0 0.65rem 0',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <AlertTriangle size={16} />{' '}
        {isStandalone ? '2. หลุมพรางข้อสอบ (Common Traps)' : '3. หลุมพรางข้อสอบ (Common Traps)'}
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {pitfalls.map((p, idx) => (
          <div key={idx} className="lecture-pitfall-box">
            <RichLectureText text={p} inline highlightNumbers />
          </div>
        ))}
      </div>
    </div>
  ) : null;

  const pearlSection = pearlText ? (
    <div
      id={pearlAnchorId}
      className="lecture-pearl-box lecture-anchor-target"
      style={{ marginBottom: isStandalone ? '1.65rem' : guide.reference || crossLinks.length > 0 ? '0.95rem' : 0 }}
    >
      <strong style={{ color: 'var(--ink-emerald)', display: 'block', marginBottom: '0.3rem' }}>
        {isStandalone ? '💎 3. High-Yield Exam Pearl:' : '💎 High-Yield Exam Pearl:'}
      </strong>
      <div className="lecture-pearl-body">
        <RichLectureText text={pearlText} inline highlightNumbers />
      </div>
    </div>
  ) : null;

  return (
    <div id={isGuest ? 'topic-overview-anchor' : undefined} style={cardStyle}>
      {/* Top Meta Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.55rem',
          marginBottom: isEmbedded ? '0.65rem' : '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {isEmbedded ? (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                color: 'var(--primary-light)',
                fontWeight: 800,
                fontSize: '0.98rem',
              }}
            >
              <Sparkles size={17} /> สรุปโครงสร้างหลัก Masterclass & ตารางเปรียบเทียบ
            </span>
          ) : (
            <span
              style={{
                fontSize: '0.77rem',
                fontWeight: 800,
                padding: '0.2rem 0.65rem',
                borderRadius: '12px',
                background: `${badgeColor}22`,
                color: badgeColor,
              }}
            >
              {guide.specialty}
            </span>
          )}

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.73rem',
              fontWeight: 700,
              padding: '0.18rem 0.55rem',
              borderRadius: '999px',
              background: 'var(--surface-subtle)',
              color: 'var(--text-muted)',
              border: '1px solid var(--border)',
            }}
          >
            <Clock size={12} /> อ่าน ~{readingMinutes} นาที
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {(isGuest || isEmbedded) && (
            <span style={{ fontSize: '0.74rem', color: 'var(--ink-emerald)', fontWeight: 700 }}>
              📖 เลกเชอร์สรุปทฤษฎีประจำบทเรียน
            </span>
          )}

          {isStandalone && onOpenExamTopic && (
            <button
              type="button"
              onClick={onOpenExamTopic}
              className="btn btn-primary btn-sm"
              style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            >
              <GraduationCap size={14} /> เปิดบทเรียนสกัดจากข้อสอบจริงในหัวข้อนี้
            </button>
          )}
        </div>
      </div>

      {/* Header & Overview */}
      <div
        style={
          isStandalone
            ? { marginBottom: '1.1rem', paddingBottom: '0.95rem', borderBottom: '1px solid var(--border)' }
            : { marginBottom: '1rem' }
        }
      >
        {isStandalone && (
          <h1
            className="lecture-title"
            style={{
              fontWeight: 800,
              color: 'var(--text)',
              margin: '0 0 0.65rem 0',
              lineHeight: 1.35,
            }}
          >
            {guide.title}
          </h1>
        )}
        {isGuest && (
          <h2
            className="lecture-title-sub"
            style={{
              fontWeight: 800,
              color: 'var(--text)',
              margin: '0 0 0.75rem 0',
              lineHeight: 1.35,
            }}
          >
            {guide.title}
          </h2>
        )}

        {guide.overview && (
          <div
            className="lecture-overview-box"
            style={{
              background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(2, 132, 199, 0.04))',
              borderLeft: `4px solid ${badgeColor}`,
              borderRadius: '10px',
              padding: '0.85rem 1.05rem',
              color: 'var(--text)',
              lineHeight: 1.65,
            }}
          >
            <strong style={{ color: 'var(--primary-light)', marginRight: '6px' }}>
              Clinical Overview:
            </strong>
            <RichLectureText text={guide.overview} inline />
          </div>
        )}
      </div>

      {/* Quick-Jump Mini-TOC Strip */}
      {showMiniToc && (
        <nav className="lecture-mini-toc" aria-label="สารบัญย่อในบทเรียนนี้">
          <span className="lecture-mini-toc-label">📑 ข้ามไปยังส่วน:</span>
          {isStandalone && hasMatrix && (
            <button
              type="button"
              onClick={() => handleJumpTo(matrixAnchorId)}
              className="lecture-mini-toc-pill"
            >
              📊 ตารางเปรียบเทียบ
            </button>
          )}
          {isStandalone && pitfalls.length > 0 && (
            <button
              type="button"
              onClick={() => handleJumpTo(pitfallsAnchorId)}
              className="lecture-mini-toc-pill"
            >
              ⚠️ หลุมพราง
            </button>
          )}
          {isStandalone && pearlText && (
            <button
              type="button"
              onClick={() => handleJumpTo(pearlAnchorId)}
              className="lecture-mini-toc-pill"
            >
              💎 Exam Pearl
            </button>
          )}
          {mechSections.map((sec) => (
            <button
              key={sec.anchorId}
              type="button"
              onClick={() =>
                handleJumpTo(sec.anchorId, {
                  expandSection: true,
                  ensureTextMode: true,
                })
              }
              className="lecture-mini-toc-pill"
              title={sec.cleanTitle}
            >
              {sec.num}. {truncatePillTitle(sec.cleanTitle)}
            </button>
          ))}
          {figures.length > 0 && (
            <button
              type="button"
              onClick={() => handleJumpTo(figuresAnchorId)}
              className="lecture-mini-toc-pill"
            >
              🖼️ ภาพประกอบ ({figures.length})
            </button>
          )}
          {!isStandalone && hasMatrix && (
            <button
              type="button"
              onClick={() => handleJumpTo(matrixAnchorId)}
              className="lecture-mini-toc-pill"
            >
              📊 ตารางเปรียบเทียบ
            </button>
          )}
          {!isStandalone && pitfalls.length > 0 && (
            <button
              type="button"
              onClick={() => handleJumpTo(pitfallsAnchorId)}
              className="lecture-mini-toc-pill"
            >
              ⚠️ หลุมพราง
            </button>
          )}
          {!isStandalone && pearlText && (
            <button
              type="button"
              onClick={() => handleJumpTo(pearlAnchorId)}
              className="lecture-mini-toc-pill"
            >
              💎 Exam Pearl
            </button>
          )}
          {quickCheckAnchorId && (
            <button
              type="button"
              onClick={() => handleJumpTo(quickCheckAnchorId)}
              className="lecture-mini-toc-pill is-accent"
            >
              ✅ Quick Check
            </button>
          )}
        </nav>
      )}

      {isStandalone ? (
        <>
          {matrixSection}
          {pitfallsSection}
          {pearlSection}
          {mechanismAndFiguresSection}
        </>
      ) : (
        <>
          {mechanismAndFiguresSection}
          {matrixSection}
          {pitfallsSection}
          {pearlSection}
        </>
      )}

      {/* Smart Cross-Links Strip */}
      {crossLinks.length > 0 && (
        <div
          className="lecture-crosslinks-bar"
          style={{ marginBottom: guide.reference ? '0.95rem' : 0 }}
        >
          <span className="lecture-crosslinks-label">ฝึกต่อยอดจากบทนี้ทันที:</span>
          <div className="lecture-crosslinks-pills">
            {crossLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onOpenLab(link)}
                className={`lecture-crosslink-btn is-${link.tone || 'primary'}`}
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Reference Footer */}
      {guide.reference && (
        <div className="lecture-ref-box">
          <BookOpen size={14} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--primary-light)' }} />
          <div>
            <strong style={{ color: 'var(--text)' }}>แหล่งอ้างอิงหลักฐานเชิงประจักษ์:</strong>{' '}
            {guide.reference}
          </div>
        </div>
      )}
    </div>
  );
}
