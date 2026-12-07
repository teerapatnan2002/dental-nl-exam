import React, { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { API_BASE } from '../config';

export default function QuestionImageGallery({
  paths = [],
  altPrefix = 'Question Figure',
  onOpenLightbox = null,
  compact = false,
}) {
  const [wideFlags, setWideFlags] = useState({});

  if (!Array.isArray(paths) || paths.length === 0) return null;

  const fullUrls = paths.map((p) => `${API_BASE}/images/${p}`);

  if (paths.length === 1) {
    const url = fullUrls[0];
    return (
      <div style={{ textAlign: 'center', margin: compact ? '0.5rem 0 0.85rem' : '0.75rem 0 1rem' }}>
        <img
          src={url}
          alt={altPrefix}
          style={{
            maxWidth: '100%',
            maxHeight: compact ? '280px' : '380px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)',
            cursor: onOpenLightbox ? 'zoom-in' : 'default',
          }}
          onClick={onOpenLightbox ? () => onOpenLightbox(fullUrls, 0) : undefined}
        />
        {onOpenLightbox && (
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.35rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <ZoomIn size={13} /> คลิกรูปภาพเพื่อซูมขยายเต็มจอ
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ margin: compact ? '0.5rem 0 0.9rem' : '0.75rem 0 1rem' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: '0.6rem',
        }}
      >
        {fullUrls.map((url, idx) => {
          const isWide = Boolean(wideFlags[url]);
          const spanFull = isWide;
          return (
            <button
              key={url}
              type="button"
              onClick={onOpenLightbox ? () => onOpenLightbox(fullUrls, idx) : undefined}
              aria-label={`${altPrefix} ภาพที่ ${idx + 1} จาก ${fullUrls.length}`}
              style={{
                position: 'relative',
                gridColumn: spanFull ? '1 / -1' : 'auto',
                padding: '0.35rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                background: 'var(--surface-subtle)',
                cursor: onOpenLightbox ? 'zoom-in' : 'default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <img
                src={url}
                alt={`${altPrefix} ${idx + 1}`}
                loading="lazy"
                onLoad={(e) => {
                  const imgEl = e.currentTarget;
                  if (imgEl.naturalWidth && imgEl.naturalHeight) {
                    const ratio = imgEl.naturalWidth / imgEl.naturalHeight;
                    if (ratio >= 1.75) {
                      setWideFlags((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
                    }
                  }
                }}
                style={{
                  width: '100%',
                  maxHeight: spanFull ? (compact ? '250px' : '290px') : (compact ? '200px' : '230px'),
                  objectFit: 'contain',
                  borderRadius: '6px',
                  display: 'block',
                }}
              />
              <span
                className="tabular-nums"
                style={{
                  position: 'absolute',
                  top: '8px',
                  left: '8px',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '0.16rem 0.48rem',
                  borderRadius: '999px',
                  background: 'rgba(15, 23, 42, 0.78)',
                  color: '#f8fafc',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  pointerEvents: 'none',
                }}
              >
                ภาพที่ {idx + 1}/{fullUrls.length}
              </span>
            </button>
          );
        })}
      </div>
      {onOpenLightbox && (
        <div style={{ textAlign: 'center', marginTop: '0.4rem' }}>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <ZoomIn size={13} /> คลิกที่ภาพใดก็ได้เพื่อซูมขยายเต็มจอ (ทั้งหมด {fullUrls.length} ภาพ)
          </span>
        </div>
      )}
    </div>
  );
}
