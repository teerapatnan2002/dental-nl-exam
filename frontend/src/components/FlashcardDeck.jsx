import React, { useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
} from 'lucide-react';

/**
 * Reusable 3D-flip Flashcard stage with horizontal touch-swipe navigation,
 * CSS Grid equal-height overlay faces, and mastery toggle.
 */
export default function FlashcardDeck({
  card,
  currentIndex,
  totalCards,
  isFlipped,
  onToggleFlip,
  onPrev,
  onNext,
  onShuffle,
  isMastered,
  onToggleMastery,
  accentColor = 'var(--primary)',
  badgeText,
  badgeColor = 'var(--primary-light)',
  badgeBg = 'rgba(37, 99, 235, 0.12)',
  badgeBorder = 'rgba(37, 99, 235, 0.35)',
  backBadgeText = '✅ เฉลย & จุดเน้นสอบ',
  backHeaderRight = null,
  referenceLabel = 'อ้างอิง:',
  referenceText = '',
  frontHint = 'แตะการ์ด / Space เพื่อพลิก · ปัดซ้าย-ขวาเปลี่ยนใบ',
  backHint = 'แตะการ์ดเพื่อพลิกกลับ · ปัดซ้าย-ขวาเปลี่ยนใบ',
  maxWidth = '820px',
  masteredLabel = 'จำได้แล้ว (Mastered)',
  unmasteredLabel = 'ทำเครื่องหมายว่าจำได้',
}) {
  const touchStartRef = useRef({ x: 0, y: 0, active: false, isHorizontal: false });
  const swipedRef = useRef(false);
  const [dragX, setDragX] = useState(0);

  if (!card) return null;

  const handleTouchStart = (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, active: true, isHorizontal: false };
    swipedRef.current = false;
  };

  const handleTouchMove = (e) => {
    if (!touchStartRef.current.active || !e.touches || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    if (!touchStartRef.current.isHorizontal) {
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
        if (Math.abs(dx) > Math.abs(dy) * 1.3) {
          touchStartRef.current.isHorizontal = true;
        } else {
          touchStartRef.current.active = false;
          setDragX(0);
          return;
        }
      } else {
        return;
      }
    }
    const clamped = Math.max(-48, Math.min(48, dx));
    setDragX(clamped);
  };

  const handleTouchEnd = (e) => {
    const state = touchStartRef.current;
    touchStartRef.current = { x: 0, y: 0, active: false, isHorizontal: false };
    setDragX(0);
    if (!state.active || !state.isHorizontal || totalCards <= 1) return;
    const changed = e.changedTouches && e.changedTouches[0];
    const endX = changed ? changed.clientX : state.x;
    const dx = endX - state.x;
    if (Math.abs(dx) >= 52) {
      swipedRef.current = true;
      if (dx < 0) {
        onNext();
      } else {
        onPrev();
      }
      window.setTimeout(() => {
        swipedRef.current = false;
      }, 60);
    }
  };

  const handleCardClick = () => {
    if (swipedRef.current) return;
    onToggleFlip();
  };

  return (
    <div style={{ maxWidth, margin: '0 auto' }}>
      <div
        role="button"
        tabIndex={0}
        className="flashcard-deck-stage"
        aria-label={isFlipped ? 'พลิกการ์ดกลับไปดูโจทย์' : 'พลิกการ์ดเพื่อดูเฉลยและหลุมพราง'}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleFlip();
          }
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartRef.current = { x: 0, y: 0, active: false, isHorizontal: false };
          setDragX(0);
        }}
        style={{
          perspective: '1200px',
          cursor: 'pointer',
          marginBottom: '1rem',
          userSelect: 'none',
          transform: dragX !== 0 ? `translateX(${dragX}px)` : undefined,
          transition: dragX !== 0 ? 'none' : 'transform 0.18s ease-out',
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
              borderTop: `4px solid ${accentColor}`,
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
                  color: badgeColor,
                  background: badgeBg,
                  padding: '0.28rem 0.72rem',
                  borderRadius: '999px',
                  border: `1px solid ${badgeBorder}`,
                }}
              >
                {badgeText}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {isMastered && (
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
                <span className="tabular-nums" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  ใบที่ {currentIndex + 1} / {totalCards}
                </span>
              </div>
            </div>

            <div
              style={{
                fontSize: 'clamp(1.06rem, 2.2vw, 1.24rem)',
                fontWeight: 700,
                color: 'var(--text)',
                lineHeight: 1.55,
                textAlign: 'center',
                padding: '1.5rem 0.75rem',
              }}
            >
              {card.question}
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
              <RotateCw size={14} /> {frontHint}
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
                  {backBadgeText}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  {backHeaderRight}
                  <span className="tabular-nums" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    ใบที่ {currentIndex + 1} / {totalCards}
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
                {card.answer}
              </div>

              {referenceText && (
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
                  <strong>{referenceLabel}</strong> {referenceText}
                </div>
              )}

              {card.trap && (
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
                  <strong>⚠️ หลุมพรางข้อสอบ:</strong> {card.trap}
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
              <RotateCw size={14} /> {backHint}
            </div>
          </div>
        </div>
      </div>

      {/* Card Navigation & Mastery Controls */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onPrev}
            disabled={totalCards <= 1}
            style={{ padding: '0.55rem 0.95rem' }}
          >
            <ChevronLeft size={16} /> ก่อนหน้า
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onShuffle}
            disabled={totalCards <= 1}
            title="สุ่มใบถัดไป"
            style={{ padding: '0.55rem 0.9rem' }}
          >
            <Shuffle size={16} /> สุ่มการ์ด
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onNext}
            disabled={totalCards <= 1}
            style={{ padding: '0.55rem 0.95rem' }}
          >
            ถัดไป <ChevronRight size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleMastery(card.id)}
          aria-pressed={isMastered}
          className="btn"
          style={{
            background: isMastered ? 'rgba(16, 185, 129, 0.18)' : 'var(--bg-panel)',
            color: isMastered ? 'var(--ink-emerald)' : 'var(--text)',
            border: '1px solid',
            borderColor: isMastered ? 'var(--ink-emerald)' : 'var(--border)',
            padding: '0.55rem 1.1rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
          }}
        >
          {isMastered ? (
            <>
              <CheckCircle2 size={16} color="var(--ink-emerald)" />
              <span>{masteredLabel}</span>
            </>
          ) : (
            <>
              <Check size={16} />
              <span>{unmasteredLabel}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
