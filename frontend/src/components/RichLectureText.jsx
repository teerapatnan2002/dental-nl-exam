import React, { useState, useEffect, useMemo } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

const CLINICAL_NUM_REGEX =
  /((?:มาตรา|ม\.)\s*\d+(?:\s*\/\s*\d+)?(?:\(\d+\))?|\b(?:pKa|pH|HbA1c|INR|eGFR|ASA)\s*[<>≤≥=]?\s*-?\d+(?:\.\d+)?%?|(?:[<>≤≥≈~]\s*)?-?\d+(?:,\d{3})*(?:\.\d+)?(?:\s*[–\-~]\s*-?\d+(?:,\d{3})*(?:\.\d+)?)?\s*(?:%|mmHg|mm|มม\.|cm|ซม\.|µm|mcg|µg|mg\/kg|mg\/dL|mg\/L|mg|mL|ml|cc|m\/s|°C|°|IU|unit|ppm|สัปดาห์|อาทิตย์|วัน|เดือน|ปี|ขวบ|นาที|ชั่วโมง|ชม\.|บาท|ซี่|คู่สบ|เท่า))/gi;

function highlightNumbersInPlainSegment(text, keyPrefix, enabled) {
  if (!enabled || !text) return text;
  const parts = [];
  let lastIndex = 0;
  let match;
  CLINICAL_NUM_REGEX.lastIndex = 0;
  let idx = 0;
  while ((match = CLINICAL_NUM_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(
      <span key={`${keyPrefix}-num-${idx++}`} className="lecture-num-badge">
        {match[0]}
      </span>
    );
    lastIndex = match.index + match[0].length;
    if (match[0].length === 0) break;
  }
  if (parts.length === 0) return text;
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

// Inline token patterns matched left-to-right:
// 1. **bold**
// 2. `code`
// 3. *italic* (allows nested **bold** / `code`, requires non-space inside, avoids adjacent *)
const INLINE_TOKEN_REGEX =
  /(\*\*[^\n]+?\*\*|`[^`\n]+?`|(?<!\*)\*(?!\s|\*)((?:[^*\n]|`[^`\n]+?`|\*\*[^\n]+?\*\*)+?)(?<!\s)\*(?!\*))/g;

export function renderInlineMarkdown(text, options = {}) {
  const { highlightNumbers = false, _keyPrefix = 'inl' } = options;
  if (text === null || text === undefined) return null;
  const str = String(text);
  if (!str) return '';

  const nodes = [];
  let lastIndex = 0;
  let match;
  let tokenIdx = 0;

  const re = new RegExp(INLINE_TOKEN_REGEX.source, 'g');
  while ((match = re.exec(str)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        highlightNumbersInPlainSegment(
          str.slice(lastIndex, match.index),
          `${_keyPrefix}-${tokenIdx++}`,
          highlightNumbers
        )
      );
    }

    const token = match[0];
    const k = `${_keyPrefix}-tok-${tokenIdx++}`;
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      const inner = token.slice(2, -2);
      nodes.push(
        <strong key={k} className="lecture-md-bold">
          {renderInlineMarkdown(inner, {
            highlightNumbers,
            _keyPrefix: `${k}-b`,
          })}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      nodes.push(
        <code key={k} className="lecture-md-chip">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      const inner = token.slice(1, -1);
      nodes.push(
        <em key={k} className="lecture-md-em">
          {renderInlineMarkdown(inner, {
            highlightNumbers,
            _keyPrefix: `${k}-i`,
          })}
        </em>
      );
    } else {
      nodes.push(highlightNumbersInPlainSegment(token, k, highlightNumbers));
    }

    lastIndex = match.index + token.length;
    if (token.length === 0) break;
  }

  if (lastIndex < str.length) {
    nodes.push(
      highlightNumbersInPlainSegment(
        str.slice(lastIndex),
        `${_keyPrefix}-tail`,
        highlightNumbers
      )
    );
  }

  if (nodes.length === 0) return str;
  if (nodes.length === 1) return nodes[0];
  return nodes;
}

function stripInlineSyntax(text) {
  return String(text || '')
    .replace(/\*\*([^\n]+?)\*\*/g, '$1')
    .replace(/`([^`\n]+?)`/g, '$1')
    .replace(/\*([^\n*]+?)\*/g, '$1')
    .replace(/[:：]\s*$/, '')
    .trim();
}

function parseLectureBlocks(rawText, anchorPrefix = 'lec-sec') {
  const lines = String(rawText || '').split(/\r?\n/);
  const blocks = [];
  let bulletItems = [];
  let paraLines = [];
  let headingCount = 0;

  const flushPara = () => {
    if (paraLines.length === 0) return;
    blocks.push({ type: 'para', lines: paraLines });
    paraLines = [];
  };

  const flushBullets = () => {
    if (bulletItems.length === 0) return;
    blocks.push({ type: 'bullets', items: bulletItems });
    bulletItems = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flushPara();
      flushBullets();
      continue;
    }

    const subBulletMatch = line.match(/^(\s{2,})[-*•]\s+(.+)$/);
    if (subBulletMatch) {
      flushPara();
      if (bulletItems.length > 0) {
        bulletItems.push({ isSub: true, text: subBulletMatch[2] });
      } else {
        blocks.push({ type: 'subitem', text: subBulletMatch[2] });
      }
      continue;
    }

    const bulletMatch = line.match(/^\s{0,1}[-*•]\s+(.+)$/);
    if (bulletMatch) {
      flushPara();
      bulletItems.push({ isSub: false, text: bulletMatch[1] });
      continue;
    }

    const indentedSubMatch = line.match(/^\s{2,}(.+)$/);
    if (indentedSubMatch && (bulletItems.length > 0 || blocks.length > 0)) {
      flushPara();
      if (bulletItems.length > 0) {
        bulletItems.push({ isSub: true, text: indentedSubMatch[1] });
      } else {
        blocks.push({ type: 'subitem', text: indentedSubMatch[1] });
      }
      continue;
    }

    const numHeadingMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (numHeadingMatch) {
      const prevEmpty = i === 0 || !lines[i - 1].trim();
      let nextNonEmptyLine = '';
      for (let j = i + 1; j < lines.length; j++) {
        if (lines[j].trim()) {
          nextNonEmptyLine = lines[j];
          break;
        }
      }
      const nextIsBulletOrIndent =
        /^\s*[-*•]\s+/.test(nextNonEmptyLine) || /^\s{2,}\S/.test(nextNonEmptyLine);
      const endsWithColon = /[:：]$/.test(trimmed);

      if (
        endsWithColon ||
        (trimmed.length < 110 && (nextIsBulletOrIndent || prevEmpty))
      ) {
        flushPara();
        flushBullets();
        headingCount += 1;
        const num = numHeadingMatch[1];
        blocks.push({
          type: 'heading',
          num,
          rawTitle: numHeadingMatch[2],
          cleanTitle: stripInlineSyntax(numHeadingMatch[2]),
          anchorId: `${anchorPrefix}-${num}-${headingCount}`,
        });
        continue;
      }
    }

    flushBullets();
    paraLines.push(trimmed);
  }

  flushPara();
  flushBullets();
  return blocks;
}

export function extractLectureSections(text, anchorPrefix = 'lec-sec') {
  if (!text) return [];
  return parseLectureBlocks(String(text), anchorPrefix)
    .filter((b) => b.type === 'heading')
    .map(({ num, rawTitle, cleanTitle, anchorId }) => ({
      num,
      rawTitle,
      cleanTitle,
      anchorId,
    }));
}

export function estimateReadingMinutes(guide) {
  if (!guide || typeof guide !== 'object') return 1;
  let totalChars = 0;
  if (guide.overview) totalChars += String(guide.overview).length;
  if (guide.core_mechanism) totalChars += String(guide.core_mechanism).length;
  if (Array.isArray(guide.matrix_rows)) {
    for (const row of guide.matrix_rows) {
      if (Array.isArray(row)) {
        for (const cell of row) {
          totalChars += String(cell ?? '').length;
        }
      }
    }
  }
  if (Array.isArray(guide.pitfalls)) {
    for (const p of guide.pitfalls) {
      totalChars += String(p ?? '').length;
    }
  }
  const pearlText = guide.pearl || guide.high_yield_pearl;
  if (pearlText) totalChars += String(pearlText).length;
  return Math.max(1, Math.round(totalChars / 650));
}

function renderContentBlock(blk, bIdx, highlightNumbers) {
  if (blk.type === 'bullets') {
    return (
      <ul key={`blk-${bIdx}`} className="lecture-bullet-list">
        {blk.items.map((item, itIdx) =>
          item.isSub ? (
            <li key={`it-${itIdx}`} className="lecture-sub-item-li">
              <div className="lecture-sub-item">
                {renderInlineMarkdown(item.text, {
                  highlightNumbers,
                  _keyPrefix: `sb-${bIdx}-${itIdx}`,
                })}
              </div>
            </li>
          ) : (
            <li key={`it-${itIdx}`} className="lecture-bullet-item">
              {renderInlineMarkdown(item.text, {
                highlightNumbers,
                _keyPrefix: `li-${bIdx}-${itIdx}`,
              })}
            </li>
          )
        )}
      </ul>
    );
  }

  if (blk.type === 'subitem') {
    return (
      <div key={`blk-${bIdx}`} className="lecture-sub-item">
        {renderInlineMarkdown(blk.text, {
          highlightNumbers,
          _keyPrefix: `si-${bIdx}`,
        })}
      </div>
    );
  }

  return (
    <p key={`blk-${bIdx}`} className="lecture-paragraph">
      {blk.lines.map((ln, lIdx) => (
        <React.Fragment key={`pl-${lIdx}`}>
          {lIdx > 0 && <br />}
          {renderInlineMarkdown(ln, {
            highlightNumbers,
            _keyPrefix: `p-${bIdx}-${lIdx}`,
          })}
        </React.Fragment>
      ))}
    </p>
  );
}

export default function RichLectureText({
  text,
  inline = false,
  highlightNumbers = false,
  collapsible = false,
  anchorPrefix = 'lec-sec',
  forceExpandAnchor = null,
  className = '',
}) {
  const [collapsedMap, setCollapsedMap] = useState({});

  useEffect(() => {
    setCollapsedMap({});
  }, [text, anchorPrefix]);

  useEffect(() => {
    const targetId =
      typeof forceExpandAnchor === 'string'
        ? forceExpandAnchor
        : forceExpandAnchor?.id;
    if (!targetId) return;
    setCollapsedMap((prev) => {
      if (!prev[targetId]) return prev;
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
  }, [forceExpandAnchor]);

  const blocks = useMemo(() => {
    if (inline || !text) return [];
    return parseLectureBlocks(String(text), anchorPrefix);
  }, [inline, text, anchorPrefix]);

  const { introBlocks, sectionGroups } = useMemo(() => {
    const intro = [];
    const groups = [];
    let current = null;
    blocks.forEach((blk) => {
      if (blk.type === 'heading') {
        if (current) groups.push(current);
        current = { heading: blk, children: [] };
      } else if (current) {
        current.children.push(blk);
      } else {
        intro.push(blk);
      }
    });
    if (current) groups.push(current);
    return { introBlocks: intro, sectionGroups: groups };
  }, [blocks]);

  if (text === null || text === undefined) return null;
  const raw = String(text);
  if (!raw.trim()) return null;

  if (inline) {
    const lines = raw.split(/\r?\n/);
    const content = lines.map((line, i) => (
      <React.Fragment key={`ln-${i}`}>
        {i > 0 && <br />}
        {renderInlineMarkdown(line, {
          highlightNumbers,
          _keyPrefix: `inl-${i}`,
        })}
      </React.Fragment>
    ));
    return className ? <span className={className}>{content}</span> : <>{content}</>;
  }

  const useCollapsible = collapsible && sectionGroups.length >= 2;
  const collapsedCount = useCollapsible
    ? sectionGroups.filter((g) => Boolean(collapsedMap[g.heading.anchorId])).length
    : 0;
  const allCollapsed = useCollapsible && collapsedCount === sectionGroups.length;

  const toggleAllSections = () => {
    if (allCollapsed) {
      setCollapsedMap({});
    } else {
      const next = {};
      sectionGroups.forEach((g) => {
        next[g.heading.anchorId] = true;
      });
      setCollapsedMap(next);
    }
  };

  if (useCollapsible) {
    return (
      <div className={`lecture-prose ${className}`.trim()}>
        {introBlocks.map((blk, idx) =>
          renderContentBlock(blk, `intro-${idx}`, highlightNumbers)
        )}

        <div className="lecture-collapse-toolbar">
          <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            แบ่งเป็น {sectionGroups.length} หัวข้อย่อย
          </span>
          <button
            type="button"
            onClick={toggleAllSections}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.73rem', fontWeight: 700, padding: '0.22rem 0.6rem' }}
          >
            {allCollapsed ? 'ขยายทั้งหมด' : 'พับหัวข้อย่อยทั้งหมด'}
          </button>
        </div>

        {sectionGroups.map((grp, gIdx) => {
          const isCollapsed = Boolean(collapsedMap[grp.heading.anchorId]);
          return (
            <div key={grp.heading.anchorId} className="lecture-collapsible-section">
              <button
                type="button"
                id={grp.heading.anchorId}
                aria-expanded={!isCollapsed}
                onClick={() =>
                  setCollapsedMap((prev) => ({
                    ...prev,
                    [grp.heading.anchorId]: !prev[grp.heading.anchorId],
                  }))
                }
                className={`lecture-section-heading is-collapsible lecture-anchor-target ${
                  isCollapsed ? 'is-collapsed' : ''
                }`}
              >
                <span className="lecture-section-num">{grp.heading.num}</span>
                <span style={{ flex: 1, textAlign: 'left' }}>
                  {renderInlineMarkdown(grp.heading.rawTitle, {
                    highlightNumbers,
                    _keyPrefix: `hd-${gIdx}`,
                  })}
                </span>
                <span className="lecture-section-chevron" aria-hidden="true">
                  {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                </span>
              </button>

              {!isCollapsed && (
                <div className="lecture-section-body">
                  {grp.children.map((blk, cIdx) =>
                    renderContentBlock(blk, `${gIdx}-${cIdx}`, highlightNumbers)
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`lecture-prose ${className}`.trim()}>
      {blocks.map((blk, bIdx) => {
        if (blk.type === 'heading') {
          return (
            <div
              key={blk.anchorId || `blk-${bIdx}`}
              id={blk.anchorId}
              className="lecture-section-heading lecture-anchor-target"
            >
              <span className="lecture-section-num">{blk.num}</span>
              <span>
                {renderInlineMarkdown(blk.rawTitle, {
                  highlightNumbers,
                  _keyPrefix: `hd-${bIdx}`,
                })}
              </span>
            </div>
          );
        }
        return renderContentBlock(blk, bIdx, highlightNumbers);
      })}
    </div>
  );
}
