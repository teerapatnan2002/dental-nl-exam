import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  X,
  BookOpen,
  ExternalLink,
  SlidersHorizontal,
  Contrast,
} from 'lucide-react';
import LectureSvgDiagram from './LectureSvgDiagrams';

const MEDIA_KIND_META = {
  diagram: { label: '📐 แผนภาพแนวคิด', className: 'is-diagram' },
  clinical: { label: '📸 ภาพคลินิก', className: 'is-clinical' },
  radiograph: { label: '🩻 ภาพรังสี', className: 'is-radiograph' },
  histopath: { label: '🔬 จุลพยาธิวิทยา', className: 'is-histopath' },
};

function FigureVisualStage({
  figure,
  className = '',
  xrayContrast = false,
  xrayInvert = false,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (figure.type === 'svg') {
    return (
      <div className={`lecture-figure-svg-stage ${className}`}>
        <LectureSvgDiagram diagramKey={figure.diagramKey} title={figure.title} />
      </div>
    );
  }

  if (figure.type === 'photo' && figure.imageUrl && !imgFailed) {
    const isDiagramLight = Boolean(figure.isTextbookDiagram || figure.mediaKind === 'diagram');
    const photoClasses = [
      'lecture-figure-photo',
      xrayContrast ? 'is-xray-contrast' : '',
      xrayInvert ? 'is-xray-invert' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        className={`lecture-figure-photo-stage ${figure.isRadiograph ? 'is-radiograph' : isDiagramLight ? 'is-diagram-light' : ''} ${className}`}
      >
        <img
          src={figure.imageUrl}
          alt={figure.title}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={photoClasses}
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

function FigureCitationBox({ figure }) {
  const citation = figure?.citation;
  if (!citation) return null;
  const isClinicalPhotoAttribution =
    figure.type === 'photo' && !figure.isTextbookDiagram && figure.mediaKind !== 'diagram';

  return (
    <div className="lecture-figure-citation">
      <BookOpen size={13} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--primary-light)' }} />
      <div style={{ minWidth: 0 }}>
        {isClinicalPhotoAttribution ? (
          <>
            <div>
              <strong>ภาพโดย:</strong> {citation.author || 'Open License Contributor'}{' '}
              <span className="lecture-figure-license-inline">({citation.license})</span>
              {citation.sourceUrl && (
                <>
                  {' • '}
                  <a
                    href={citation.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lecture-figure-source-link"
                  >
                    {citation.sourceName || 'แหล่งต้นฉบับ'} <ExternalLink size={11} />
                  </a>
                </>
              )}
            </div>
            {citation.adaptedFrom && (
              <div className="lecture-figure-license">
                <strong>อ้างอิงเนื้อหาคลินิก:</strong> {citation.adaptedFrom}
              </div>
            )}
          </>
        ) : (
          <>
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
          </>
        )}
      </div>
    </div>
  );
}

export default function LectureFigureGallery({ figures = [], anchorId, compact = false }) {
  const [activeFigure, setActiveFigure] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const [xrayContrast, setXrayContrast] = useState(false);
  const [xrayInvert, setXrayInvert] = useState(false);

  const closeLightbox = () => {
    setActiveFigure(null);
    setZoomed(false);
    setXrayContrast(false);
    setXrayInvert(false);
  };

  const openFigureLightbox = (fig, num) => {
    const isNarrowMobile = typeof window !== 'undefined' && window.innerWidth <= 640;
    setZoomed(fig.type === 'svg' && isNarrowMobile);
    setXrayContrast(false);
    setXrayInvert(false);
    setActiveFigure({ fig, num });
  };

  useEffect(() => {
    closeLightbox();
  }, [anchorId]);

  useEffect(() => {
    if (!activeFigure) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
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
        {figures.map((fig, idx) => {
          const kindKey = fig.mediaKind || (fig.type === 'svg' ? 'diagram' : 'clinical');
          const kindMeta = MEDIA_KIND_META[kindKey] || MEDIA_KIND_META.diagram;
          return (
            <figure key={fig.id} className="lecture-figure-card">
              <div className="lecture-figure-topbar">
                <div className="lecture-figure-badges">
                  <span className="lecture-figure-code">Figure {idx + 1}</span>
                  <span className={`lecture-figure-kind-pill ${kindMeta.className}`}>
                    {kindMeta.label}
                  </span>
                  {fig.specialtyBadge && (
                    <span className="lecture-figure-spec">{fig.specialtyBadge}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openFigureLightbox(fig, idx + 1)}
                  className="lecture-figure-zoom-btn"
                  title="ขยายภาพเต็มจอ"
                >
                  <ZoomIn size={13} /> ขยายเต็มจอ
                </button>
              </div>

              <button
                type="button"
                onClick={() => openFigureLightbox(fig, idx + 1)}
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

                <FigureCitationBox figure={fig} />
              </figcaption>
            </figure>
          );
        })}
      </div>

      {activeFigure &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="lecture-figure-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={activeFigure.fig.title}
            onClick={closeLightbox}
          >
            <div
              className="lecture-figure-lightbox-dialog"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="lecture-figure-lightbox-bar">
                <div className="lecture-figure-lightbox-bar-top">
                  <div className="lecture-figure-badges" style={{ minWidth: 0 }}>
                    <span className="lecture-figure-code">Figure {activeFigure.num}</span>
                    <strong className="lecture-figure-lightbox-title">
                      {activeFigure.fig.title}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={closeLightbox}
                    className="btn btn-secondary btn-sm lecture-figure-lightbox-close"
                    aria-label="ปิดหน้าต่างขยายภาพ"
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontWeight: 700 }}
                  >
                    <X size={16} /> ปิด
                  </button>
                </div>
                <div className="lecture-figure-lightbox-actions">
                  {activeFigure.fig.isRadiograph && (
                    <>
                      <button
                        type="button"
                        onClick={() => setXrayContrast((c) => !c)}
                        aria-pressed={xrayContrast}
                        className={`btn btn-sm ${xrayContrast ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}
                      >
                        <SlidersHorizontal size={13} /> ปรับคอนทราสต์
                      </button>
                      <button
                        type="button"
                        onClick={() => setXrayInvert((v) => !v)}
                        aria-pressed={xrayInvert}
                        className={`btn btn-sm ${xrayInvert ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}
                      >
                        <Contrast size={13} /> กลับสีฟิล์ม
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}
                  >
                    {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
                    {zoomed ? '100%' : '135%'}
                  </button>
                </div>
              </div>

              <div className="lecture-figure-lightbox-body">
                <div className={`lecture-figure-lightbox-stage ${zoomed ? 'is-zoomed' : ''}`}>
                  <FigureVisualStage
                    figure={activeFigure.fig}
                    className="is-lightbox"
                    xrayContrast={xrayContrast}
                    xrayInvert={xrayInvert}
                  />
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
                  <FigureCitationBox figure={activeFigure.fig} />
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
