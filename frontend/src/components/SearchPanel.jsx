import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, Loader2, PlayCircle, XCircle, Lightbulb, FileText } from 'lucide-react';
import { API_BASE } from '../config';

const LAW_CATEGORY = 'กฎหมายและจรรยาบรรณ';

const TRACK_LABELS = {
  nl1: 'NL 1 พื้นฐาน',
  nl2: 'NL 2 คลินิก',
  law: 'NL กฎหมาย',
};

/**
 * Full-text question search panel (uses /api/search with Thai substring support).
 * Supports track-scoped search (NL 1 / NL 2 Clinical / Law) or cross-track search.
 */
export default function SearchPanel({
  categories = [],
  onStartPractice,
  activeTrack,
  examLevel = 'nl2',
}) {
  const resolvedTrack = activeTrack || (examLevel === 'nl1' ? 'nl1' : 'nl2');
  const [scope, setScope] = useState('track'); // 'track' | 'all'
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const debounceRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setCategory('');
    setResults(null);
  }, [resolvedTrack, scope]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const availableCategories = useMemo(() => {
    const raw = Array.isArray(categories) ? categories : [];
    if (scope === 'track' && resolvedTrack === 'nl2') {
      return raw.filter((c) => c !== LAW_CATEGORY);
    }
    if (scope === 'track' && resolvedTrack === 'law') {
      return [LAW_CATEGORY];
    }
    return raw;
  }, [categories, scope, resolvedTrack]);

  const doSearch = async (q = query, cat = category, currentScope = scope) => {
    const trimmed = (q || '').trim();
    if (trimmed.length < 2) {
      setResults(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (currentScope === 'all') {
        const [resNl1, resNl2] = await Promise.all([
          fetch(`${API_BASE}/api/search?q=${encodeURIComponent(trimmed)}&limit=25&exam_level=nl1`),
          fetch(`${API_BASE}/api/search?q=${encodeURIComponent(trimmed)}&limit=25&exam_level=nl2`),
        ]);
        const [dataNl1, dataNl2] = await Promise.all([
          resNl1.ok ? resNl1.json() : [],
          resNl2.ok ? resNl2.json() : [],
        ]);
        const merged = [
          ...(Array.isArray(dataNl1) ? dataNl1.map((item) => ({ ...item, _trackTag: 'nl1' })) : []),
          ...(Array.isArray(dataNl2)
            ? dataNl2.map((item) => ({
                ...item,
                _trackTag: item.category === LAW_CATEGORY ? 'law' : 'nl2',
              }))
            : []),
        ];
        const filtered = cat ? merged.filter((item) => item.category === cat) : merged;
        setResults(filtered.slice(0, 40));
        return;
      }

      if (resolvedTrack === 'nl1') {
        let url = `${API_BASE}/api/search?q=${encodeURIComponent(trimmed)}&limit=30&exam_level=nl1`;
        if (cat) url += `&category=${encodeURIComponent(cat)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setResults(Array.isArray(data) ? data.map((item) => ({ ...item, _trackTag: 'nl1' })) : []);
        return;
      }

      if (resolvedTrack === 'law') {
        const url = `${API_BASE}/api/search?q=${encodeURIComponent(trimmed)}&limit=30&exam_level=nl2&category=${encodeURIComponent(LAW_CATEGORY)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setResults(Array.isArray(data) ? data.map((item) => ({ ...item, _trackTag: 'law' })) : []);
        return;
      }

      // NL 2 Clinical: query exam_level=nl2 and filter OUT Law client-side
      let url = `${API_BASE}/api/search?q=${encodeURIComponent(trimmed)}&limit=45&exam_level=nl2`;
      if (cat && cat !== LAW_CATEGORY) url += `&category=${encodeURIComponent(cat)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const clinicalOnly = Array.isArray(data)
        ? data
            .filter((item) => item.category !== LAW_CATEGORY)
            .slice(0, 30)
            .map((item) => ({ ...item, _trackTag: 'nl2' }))
        : [];
      setResults(clinicalOnly);
    } catch {
      setError('ค้นหาไม่สำเร็จ กรุณาลองใหม่');
    } finally {
      setLoading(false);
    }
  };

  // Debounced live search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (query.trim().length >= 2) doSearch(query, category, scope);
      else setResults(null);
    }, 350);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, category, resolvedTrack, scope]);

  const highlight = (text) => {
    if (!text || !query.trim()) return text;
    const idx = text.toLowerCase().indexOf(query.trim().toLowerCase());
    if (idx === -1) return text.length > 220 ? `${text.slice(0, 220)}…` : text;
    const start = Math.max(0, idx - 60);
    const end = Math.min(text.length, idx + query.trim().length + 160);
    return (
      <>
        {start > 0 && '…'}
        {text.slice(start, idx)}
        <mark
          style={{
            background: 'var(--oa-track-tint)',
            color: 'var(--oa-track-ink)',
            fontWeight: 600,
            borderRadius: '4px',
            padding: '0 3px',
          }}
        >
          {text.slice(idx, idx + query.trim().length)}
        </mark>
        {text.slice(idx + query.trim().length, end)}
        {end < text.length && '…'}
      </>
    );
  };

  const trackLabel = TRACK_LABELS[resolvedTrack] || 'NL 2 คลินิก';
  const showCategorySelect = scope === 'track' && resolvedTrack !== 'law' && availableCategories.length > 0;

  return (
    <div className="oa-card" style={{ padding: '20px' }}>
      <div className="oa-mode-bar" style={{ marginBottom: '14px' }}>
        <div>
          <h3 className="oa-section-title" style={{ marginBottom: '2px' }}>
            <Search size={18} style={{ color: 'var(--oa-track-ink)' }} />
            <span>ค้นหาข้อสอบ</span>
          </h3>
          <p className="oa-section-sub">
            {scope === 'track'
              ? `กำลังค้นหาในสนาม ${trackLabel}`
              : 'กำลังค้นหาครอบคลุมทุกสนามสอบ (NL 1 · NL 2 คลินิก · กฎหมาย)'}
          </p>
        </div>

        <div className="oa-seg-control" role="tablist" aria-label="ขอบเขตการค้นหา">
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'track'}
            className={`oa-seg-btn ${scope === 'track' ? 'active' : ''}`}
            onClick={() => setScope('track')}
          >
            ในสนามนี้ ({trackLabel})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'all'}
            className={`oa-seg-btn ${scope === 'all' ? 'active' : ''}`}
            onClick={() => setScope('all')}
          >
            ทุกสนาม
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <input
            ref={inputRef}
            type="text"
            className="oa-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              resolvedTrack === 'law' && scope === 'track'
                ? 'พิมพ์คำค้นกฎหมาย เช่น ใบอนุญาต, พักใช้, โฆษณา, ส.พ.7...'
                : resolvedTrack === 'nl1' && scope === 'track'
                  ? 'พิมพ์คำค้น NL 1 เช่น Ameloblastoma, Lidocaine, Streptococcus...'
                  : 'พิมพ์คำค้น เช่น ปวดฟัน, ถอนฟัน, เบาหวาน, Warfarin...'
            }
            style={{ width: '100%', paddingRight: '46px' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults(null);
              }}
              aria-label="ล้างคำค้นหา"
              style={{
                position: 'absolute',
                right: '2px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--oa-text-muted)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '44px',
                minHeight: '44px',
              }}
            >
              <XCircle size={16} />
            </button>
          )}
        </div>

        {showCategorySelect && (
          <select
            className="oa-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="กรองตามหมวดวิชา"
            style={{ minWidth: '200px', flex: '0 1 260px' }}
          >
            <option value="">ทุกหมวดวิชาใน {trackLabel}</option>
            {availableCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--oa-text-muted)' }}>
          <Loader2 size={22} className="spin" />
        </div>
      )}

      {error && (
        <div style={{ color: 'var(--oa-status-danger)', padding: '12px', fontSize: '13.5px' }}>
          {error}
        </div>
      )}

      {results && !loading && (
        <>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
              marginBottom: '12px',
            }}
          >
            <span className="oa-tabular" style={{ color: 'var(--oa-text-muted)', fontSize: '13px' }}>
              พบ <strong>{results.length}</strong> ข้อ
            </span>
            {results.length > 0 && onStartPractice && (
              <button
                type="button"
                className="oa-btn-primary oa-tabular"
                onClick={() => onStartPractice(results)}
              >
                <PlayCircle size={15} /> ฝึกทำชุดนี้ ({results.length} ข้อ)
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {results.map((q) => {
              const tagTrack = q._trackTag || resolvedTrack;
              return (
                <div
                  key={`${tagTrack}-${q.id}`}
                  style={{
                    padding: '14px 16px',
                    background: 'var(--oa-well)',
                    borderRadius: '12px',
                    border: '1px solid var(--oa-border)',
                  }}
                >
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    <span className="oa-badge oa-badge-track oa-tabular">
                      <span className={`oa-dot oa-dot-${tagTrack}`} />
                      {TRACK_LABELS[tagTrack] || tagTrack.toUpperCase()} · Q{q.id}
                    </span>
                    <span className="oa-badge">{q.category}</span>
                    {q.source_exam && (
                      <span className="oa-badge">
                        <FileText size={11} /> {q.source_exam}
                      </span>
                    )}
                  </div>
                  <div style={{ lineHeight: 1.65, fontSize: '14px', color: 'var(--oa-text)' }}>
                    {highlight(q.question_text)}
                  </div>
                </div>
              );
            })}
            {results.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--oa-text-muted)', padding: '2rem', fontSize: '14px' }}>
                ไม่พบข้อสอบที่ตรงกับ &ldquo;{query}&rdquo;
              </div>
            )}
          </div>
        </>
      )}

      {!results && !loading && (
        <div
          style={{
            textAlign: 'center',
            color: 'var(--oa-text-muted)',
            padding: '28px 12px',
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <Lightbulb size={16} style={{ color: 'var(--oa-track-ink)', flexShrink: 0 }} />
          <span>ค้นหาจากเนื้อคำถาม โจทย์ หรือหมวดวิชา — รองรับภาษาไทย (ค้นจากบางส่วนของคำได้)</span>
        </div>
      )}
    </div>
  );
}
