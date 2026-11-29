import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Image as ImageIcon, ZoomIn, ZoomOut, X, BookOpen, ExternalLink } from 'lucide-react';
import LectureSvgDiagram from './LectureSvgDiagrams';

function FigureVisualStage({ figure, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (figure.type === 'svg') {
    return (
      <div className={`lecture-figure-svg-stage ${className}`}>
        <LectureSvgDiagram diagramKey={figure.diagramKey} title={figure.title} />
      </div>
    );
  }

  if (figure.type === 'photo' && figure.imageUrl && !imgFailed) {
    return (
      <div className={`lecture-figure-photo-stage ${className}`}>
        <img
          src={figure.imageUrl}
          alt={figure.title}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="lecture-figure-photo"
        />
      </div>
    );
  }

  return (
    <div className={`lecture-figure-fallback ${className}`}>
      ไม่สามารถโหลดภาพตัวอย่างชั่วคราว (ดูคำอธิบายและแหล่งอ้างอิงด้านล่างได้)
    </div>
  );
}

function FigureCitationBox({ citation }) {
  if (!citation) return null;
  return (
    <div className="lecture-figure-citation">
      <BookOpen size={13} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--primary-light)' }} />
      <div style={{ minWidth: 0 }}>
        <div>
          <strong>อ้างอิง / ดัดแปลงจาก:</strong> {citation.adaptedFrom}
        </div>
        <div className="lecture-figure-license">
          {citation.license}
          {citation.sourceUrl && (
            <>
              {' • '}
              <a
                href={citation.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lecture-figure-source-link"
              >
                แหล่งอ้างอิง <ExternalLink size={11} />
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LectureFigureGallery({ figures = [], anchorId, compact = false }) {
  const [activeFigure, setActiveFigure] = useState(null);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setActiveFigure(null);
    setZoomed(false);
  }, [anchorId]);

  useEffect(() => {
    if (!activeFigure) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveFigure(null);
        setZoomed(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeFigure]);

  if (!Array.isArray(figures) || figures.length === 0) return null;

  const isSingle = figures.length === 1 || compact;

  return (
    <section id={anchorId} className="lecture-figures-section lecture-anchor-target">
      <div className="lecture-figures-header">
        <h3 className="lecture-figures-heading">
          <ImageIcon size={17} style={{ color: 'var(--primary-light)' }} />
          <span>ภาพประกอบและแผนภาพสรุปประจำบท (Textbook Figures)</span>
          <span className="lecture-figures-count">{figures.length} ภาพ</span>
        </h3>
        <span className="lecture-figures-hint">แตะที่ภาพเพื่อขยายดูรายละเอียดเต็มจอ</span>
      </div>

      <div className={`lecture-figures-grid ${isSingle ? 'is-single' : ''}`}>
        {figures.map((fig, idx) => (
          <figure key={fig.id} className="lecture-figure-card">
            <div className="lecture-figure-topbar">
              <div className="lecture-figure-badges">
                <span className="lecture-figure-code">Figure {idx + 1}</span>
                {fig.specialtyBadge && (
                  <span className="lecture-figure-spec">{fig.specialtyBadge}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setActiveFigure({ fig, num: idx + 1 });
                }}
                className="lecture-figure-zoom-btn"
                title="ขยายภาพเต็มจอ"
              >
                <ZoomIn size={13} /> ขยายเต็มจอ
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setZoomed(false);
                setActiveFigure({ fig, num: idx + 1 });
              }}
              className="lecture-figure-canvas-btn"
              aria-label={`ขยายดู ${fig.title}`}
            >
              <FigureVisualStage figure={fig} />
            </button>

            <figcaption className="lecture-figure-caption">
              <div className="lecture-figure-title">{fig.title}</div>
              <p className="lecture-figure-desc">{fig.caption}</p>

              {Array.isArray(fig.keyPoints) && fig.keyPoints.length > 0 && (
                <div className="lecture-figure-keypoints">
                  <div className="lecture-figure-keypoints-label">🎯 จุดสังเกตออกสอบ:</div>
                  <ul>
                    {fig.keyPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}

              <FigureCitationBox citation={fig.citation} />
            </figcaption>
          </figure>
        ))}
      </div>

      {activeFigure &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="lecture-figure-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={activeFigure.fig.title}
            onClick={() => {
              setActiveFigure(null);
              setZoomed(false);
            }}
          >
            <div
              className="lecture-figure-lightbox-dialog"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="lecture-figure-lightbox-bar">
                <div className="lecture-figure-badges" style={{ minWidth: 0 }}>
                  <span className="lecture-figure-code">Figure {activeFigure.num}</span>
                  <strong className="lecture-figure-lightbox-title">
                    {activeFigure.fig.title}
                  </strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}
                  >
                    {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
                    {zoomed ? '100%' : '135%'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFigure(null);
                      setZoomed(false);
                    }}
                    className="btn btn-secondary btn-sm"
                    aria-label="ปิดหน้าต่างขยายภาพ"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}
                  >
                    <X size={15} /> ปิด
                  </button>
                </div>
              </div>

              <div className="lecture-figure-lightbox-body">
                <div className={`lecture-figure-lightbox-stage ${zoomed ? 'is-zoomed' : ''}`}>
                  <FigureVisualStage figure={activeFigure.fig} className="is-lightbox" />
                </div>

                <div className="lecture-figure-lightbox-meta">
                  <p className="lecture-figure-desc">{activeFigure.fig.caption}</p>
                  {Array.isArray(activeFigure.fig.keyPoints) && activeFigure.fig.keyPoints.length > 0 && (
                    <div className="lecture-figure-keypoints">
                      <div className="lecture-figure-keypoints-label">🎯 จุดสังเกตออกสอบ:</div>
                      <ul>
                        {activeFigure.fig.keyPoints.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <FigureCitationBox citation={activeFigure.fig.citation} />
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
