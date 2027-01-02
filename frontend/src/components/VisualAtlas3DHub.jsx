import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Compass,
  Search,
  Flame,
  PlayCircle,
  GitBranch,
  Zap,
  Maximize2,
  Minimize2,
  ExternalLink,
  X,
  Box,
  ZoomIn,
  ZoomOut,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  VISUAL_ATLAS_SUITES,
  VISUAL_ATLAS_TOTALS,
  VISUAL_ATLAS_VERSION,
} from '../data/visualAtlasIndex';
import '../styles/visual-atlas-hub.css';

function getCurrentTheme() {
  try {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getDefaultSuiteForTrack(track) {
  if (track === 'law') return 'law';
  try {
    const saved = window.sessionStorage.getItem(`nl_atlas_suite_${track}`);
    if (saved && VISUAL_ATLAS_SUITES.some((s) => s.id === saved)) return saved;
  } catch {}
  return 'radio_histo';
}

export default function VisualAtlas3DHub({
  activeTrack = 'nl2',
  initialSuite = null,
  onStartExam = null,
  onOpenMindMap = null,
  onOpenCram = null,
}) {
  const [selectedId, setSelectedId] = useState(() =>
    initialSuite && VISUAL_ATLAS_SUITES.some((s) => s.id === initialSuite)
      ? initialSuite
      : getDefaultSuiteForTrack(activeTrack)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [theme, setTheme] = useState(getCurrentTheme);
  const [iframeHeight, setIframeHeight] = useState(920);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [lbArrowsOn, setLbArrowsOn] = useState(true);
  const [lbZoom, setLbZoom] = useState(1);
  const iframeRef = useRef(null);

  useEffect(() => {
    if (initialSuite && VISUAL_ATLAS_SUITES.some((s) => s.id === initialSuite)) {
      setSelectedId(initialSuite);
    } else if (activeTrack === 'law') {
      setSelectedId('law');
    } else if (activeTrack === 'nl1') {
      setSelectedId('radio_histo');
    }
  }, [activeTrack, initialSuite]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(`nl_atlas_suite_${activeTrack}`, selectedId);
    } catch {}
  }, [activeTrack, selectedId]);

  // Observe main app Light/Dark theme attribute and sync into iframe live
  useEffect(() => {
    const syncToIframe = (nextTheme) => {
      try {
        iframeRef.current?.contentWindow?.postMessage(
          { type: 'oa-set-theme', theme: nextTheme },
          '*'
        );
      } catch {}
    };
    const obs = new MutationObserver(() => {
      const t = getCurrentTheme();
      setTheme(t);
      syncToIframe(t);
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  // Listen to auto-height and viewport lightbox messages from active iframe
  useEffect(() => {
    const onMsg = (e) => {
      const d = e.data;
      if (!d || typeof d !== 'object') return;
      if (d.type === 'oa-atlas-height' && typeof d.height === 'number') {
        setIframeHeight(Math.max(760, Math.min(24000, Math.ceil(d.height) + 12)));
      } else if (d.type === 'oa-atlas-lightbox' && d.payload?.src) {
        if (e.origin !== window.location.origin) return;
        setLightbox(d.payload);
        setLbArrowsOn(d.payload.arrowsOn !== false);
        setLbZoom(1);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // Lock page scroll while viewport lightbox modal is open
  useEffect(() => {
    if (!lightbox) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [lightbox]);

  // Escape closes lightbox first, then fullscreen modal
  useEffect(() => {
    if (!isFullscreen && !lightbox) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(null);
        else setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen, lightbox]);

  const queryLower = searchQuery.trim().toLowerCase();

  const visibleSuites = useMemo(() => {
    return VISUAL_ATLAS_SUITES.filter((s) => {
      if (overdueOnly && s.overdue.length === 0) return false;
      if (!queryLower) return true;
      return `${s.short} ${s.title} ${s.category} ${s.keywords}`.toLowerCase().includes(queryLower);
    });
  }, [overdueOnly, queryLower]);

  const activeSuite = useMemo(() => {
    return (
      VISUAL_ATLAS_SUITES.find((s) => s.id === selectedId) ||
      visibleSuites[0] ||
      VISUAL_ATLAS_SUITES[0]
    );
  }, [selectedId, visibleSuites]);

  const sendSearchToIframe = useCallback((q) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'oa-atlas-search', query: q },
        '*'
      );
    } catch {}
  }, []);

  const handleSelectSuite = (suiteId) => {
    setSelectedId(suiteId);
    setLightbox(null);
    setIframeHeight(920);
  };

  const handlePracticeSuite = () => {
    if (!onStartExam || !activeSuite) return;
    const isLawSuite = activeSuite.id === 'law';
    onStartExam({
      category: activeSuite.category,
      count: 15,
      mode: 'practice',
      exam_level: activeTrack === 'nl1' && !isLawSuite ? 'nl1' : 'nl2',
    });
  };

  const iframeSrc = `/atlas/${activeSuite.htmlFile}?theme=${theme}&v=${VISUAL_ATLAS_VERSION}`;

  const handleIframeLoad = () => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'oa-set-theme', theme: getCurrentTheme() },
        '*'
      );
      iframeRef.current?.contentWindow?.postMessage({ type: 'oa-ping-height' }, '*');
      if (searchQuery.trim()) {
        sendSearchToIframe(searchQuery.trim());
      }
    } catch {}
  };

  return (
    <div className="va-hub-root">
      {/* ── Top Control Card ── */}
      <section className="va-hub-header" aria-label="Visual Atlas และห้องทดลอง 3D ครบ 11 ชุด">
        <div className="va-hub-title-row">
          <div className="va-hub-title-block">
            <div className="va-hub-kicker">
              <Compass size={15} aria-hidden="true" />
              <span>Visual Atlas &amp; 3D Motion Lab</span>
              <span className="va-hub-pill-ok">
                {VISUAL_ATLAS_TOTALS.suites} ชุดครบ · {VISUAL_ATLAS_TOTALS.overdueTopics}/13 ค้างออก 2570
              </span>
            </div>
            <h1 className="va-hub-title">
              ตารางภาพเทียบโรค + ห้องทดลอง 3D (ครบทุกสาขา NL 2 &amp; Radio/Histo NL 1)
            </h1>
            <p className="va-hub-sub">
              รวม <strong>{VISUAL_ATLAS_TOTALS.rows} คู่ภาพเทียบ</strong> พร้อมลูกศรชี้จุดเปิด-ปิดได้ ·{' '}
              <strong>{VISUAL_ATLAS_TOTALS.labs} ห้องทดลอง 3D/คำนวณ</strong> · Active Recall · Spotter Quiz ทุกสาขา
            </p>
          </div>
        </div>

        {/* Cross-Suite Search + Overdue 2570 Filter */}
        <div className="va-hub-search-row">
          <div className="va-hub-search-wrap">
            <Search size={15} className="va-hub-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาข้ามทั้ง 11 ชุด เช่น Ameloblastoma, Posselt, MTA, RMGIC, Gustafson, CPI, CDE 200..."
              aria-label="ค้นหาข้ามทั้ง 11 ชุด Atlas"
              className="va-hub-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="va-hub-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="ล้างคำค้นหา"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="button"
            aria-pressed={overdueOnly}
            onClick={() => setOverdueOnly((prev) => !prev)}
            className={`va-hub-filter-btn ${overdueOnly ? 'is-active' : ''}`}
          >
            <Flame size={14} aria-hidden="true" />
            <span>เฉพาะค้างออก 2570 (6 ชุด / 13 หัวข้อ)</span>
          </button>
          {searchQuery.trim() && (
            <button
              type="button"
              className="va-hub-filter-btn"
              onClick={() => sendSearchToIframe(searchQuery.trim())}
            >
              <span>กรองคำนี้ในชุดที่เปิด</span>
            </button>
          )}
        </div>

        {/* 11-Suite Horizontal Scrollable Pill Strip */}
        <div className="va-suite-strip" role="tablist" aria-label="เลือกชุด Visual Atlas ทั้ง 11 ชุด">
          {(visibleSuites.length > 0 ? visibleSuites : VISUAL_ATLAS_SUITES).map((s) => {
            const isSel = s.id === activeSuite.id;
            const hasOverdue = s.overdue.length > 0;
            const isMatch = Boolean(
              queryLower &&
                `${s.short} ${s.title} ${s.category} ${s.keywords}`.toLowerCase().includes(queryLower)
            );
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={isSel}
                data-suite={s.id}
                onClick={() => handleSelectSuite(s.id)}
                className={`va-suite-pill ${isSel ? 'is-active' : ''} ${hasOverdue ? 'has-overdue' : ''} ${isMatch ? 'is-match' : ''}`}
                title={s.title}
              >
                <span className="va-suite-num">{s.num}</span>
                <span className="va-suite-name">{s.short}</span>
                {isMatch && <span className="va-suite-hit">ตรง</span>}
              </button>
            );
          })}
        </div>

        {/* Active Suite Quick Actions */}
        <div className="va-suite-meta-bar">
          <div className="va-suite-meta-info">
            <span className="va-suite-badge">
              <Box size={13} aria-hidden="true" />
              {activeSuite.badge}
            </span>
            <span className="va-suite-active-title">{activeSuite.title}</span>
          </div>
          <div className="va-suite-actions">
            {onStartExam && (
              <button type="button" className="va-action-btn is-primary" onClick={handlePracticeSuite}>
                <PlayCircle size={14} aria-hidden="true" />
                <span>ฝึกข้อสอบสาขานี้ (15 ข้อ)</span>
              </button>
            )}
            {onOpenMindMap && activeTrack !== 'nl1' && (
              <button
                type="button"
                className="va-action-btn"
                onClick={() => onOpenMindMap(activeSuite.id === 'radio_histo' ? 'oralmed' : activeSuite.id)}
              >
                <GitBranch size={14} aria-hidden="true" />
                <span>Mind Map</span>
              </button>
            )}
            {onOpenCram && activeTrack === 'nl2' && (
              <button type="button" className="va-action-btn" onClick={onOpenCram}>
                <Zap size={14} aria-hidden="true" />
                <span>หน้าห้องสอบ 60 นาที</span>
              </button>
            )}
            <button
              type="button"
              className="va-action-btn"
              onClick={() => setIsFullscreen((prev) => !prev)}
            >
              {isFullscreen ? <Minimize2 size={14} aria-hidden="true" /> : <Maximize2 size={14} aria-hidden="true" />}
              <span>{isFullscreen ? 'ย่อจอ' : 'เต็มจอ'}</span>
            </button>
            <a
              href={iframeSrc}
              target="_blank"
              rel="noopener noreferrer"
              className="va-action-btn"
              title="เปิดชุดนี้ในแท็บใหม่แบบเต็มหน้าจอ"
            >
              <ExternalLink size={14} aria-hidden="true" />
              <span>แท็บใหม่</span>
            </a>
          </div>
        </div>
      </section>

      {/* ── Seamless Auto-Resizing Iframe Container (or Fullscreen Overlay) ── */}
      <div className={isFullscreen ? 'va-iframe-fullscreen' : 'va-iframe-card'}>
        {isFullscreen && (
          <div className="va-fs-topbar">
            <span className="va-fs-title">{activeSuite.title}</span>
            <button
              type="button"
              className="va-action-btn is-primary"
              onClick={() => setIsFullscreen(false)}
            >
              <Minimize2 size={14} /> ปิดเต็มจอ (Esc)
            </button>
          </div>
        )}
        <iframe
          ref={iframeRef}
          key={activeSuite.id}
          src={iframeSrc}
          title={activeSuite.title}
          onLoad={handleIframeLoad}
          className={isFullscreen ? 'va-atlas-iframe is-fs' : 'va-atlas-iframe'}
          style={isFullscreen ? undefined : { height: `${iframeHeight}px` }}
          allow="fullscreen"
        />
      </div>

      {/* ── Viewport-Centered Lightbox Portal (fixes off-screen iframe position:fixed) ── */}
      {lightbox && typeof document !== 'undefined' && createPortal(
        <div
          className="va-lb-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title || 'ดูภาพขยาย'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightbox(null);
          }}
        >
          <div className="va-lb-dialog">
            <div className="va-lb-header">
              <div className="va-lb-title-wrap">
                <div className="va-lb-title">{lightbox.title || 'ภาพขยาย'}</div>
                {lightbox.sub && <div className="va-lb-sub">{lightbox.sub}</div>}
              </div>
              <div className="va-lb-controls">
                <button
                  type="button"
                  className="va-lb-btn"
                  onClick={() => setLbZoom((z) => (z === 1 ? 1.5 : z === 1.5 ? 2 : 1))}
                  title="ซูมเข้า/ออก"
                >
                  {lbZoom > 1 ? <ZoomOut size={14} aria-hidden="true" /> : <ZoomIn size={14} aria-hidden="true" />}
                  <span>{lbZoom}×</span>
                </button>
                {lightbox.hasArrows && (
                  <button
                    type="button"
                    className={`va-lb-btn ${lbArrowsOn ? 'is-primary' : ''}`}
                    onClick={() => setLbArrowsOn((prev) => !prev)}
                  >
                    {lbArrowsOn ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                    <span>{lbArrowsOn ? 'ซ่อนลูกศร' : 'แสดงลูกศร'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="va-lb-btn va-lb-close"
                  onClick={() => setLightbox(null)}
                >
                  <X size={14} aria-hidden="true" />
                  <span>ปิด (Esc)</span>
                </button>
              </div>
            </div>

            <div className="va-lb-body">
              <div
                className="va-lb-stage"
                style={lbZoom > 1 ? { width: `${lbZoom * 100}%`, maxWidth: 'none' } : undefined}
              >
                <img
                  src={lightbox.src}
                  alt={lightbox.alt || lightbox.title || 'Atlas plate'}
                  className="va-lb-img"
                  style={lbZoom > 1 ? { maxHeight: 'none', width: '100%' } : undefined}
                />
                {lightbox.hasArrows && lbArrowsOn && (
                  <svg
                    viewBox={lightbox.svgViewBox || '0 0 640 440'}
                    className="va-lb-svg"
                    dangerouslySetInnerHTML={{ __html: lightbox.svgHtml }}
                  />
                )}
              </div>
            </div>

            {Array.isArray(lightbox.legend) && lightbox.legend.length > 0 && (
              <div className="va-lb-legend">
                {lightbox.legend.map((item, idx) => (
                  <span
                    key={`${idx}-${item.label}`}
                    className="va-lb-chip"
                    style={item.num ? undefined : { borderColor: item.color }}
                  >
                    {item.num && (
                      <span
                        className="va-lb-chip-dot"
                        style={{ background: item.color, color: item.fg || '#ffffff' }}
                      >
                        {item.num}
                      </span>
                    )}
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
