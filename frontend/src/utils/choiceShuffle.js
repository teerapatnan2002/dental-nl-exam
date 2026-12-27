export const SHUFFLE_PREF_KEY = 'nl_shuffle_choices_v1';

const POSITIONAL_REF_REGEX =
  /(ถูกทุกข้อ|ผิดทุกข้อ|ถูกทั้ง|ผิดทั้ง|ถูกมากกว่า\s*1|ข้อ\s*[1-5ก-จ]\s*และ|^[ก-จ]\s*และ\s*[ก-จ]|ทั้งข้อ\s*[1-5ก-จ]|ทั้ง\s*[1-5ก-จ]\s*และ|all of the above|none of the above|both\s+[a-e1-5]\s+and\s+[a-e1-5]|ไม่มีข้อใดถูก)/i;

const THAI_LABELS = ['ก', 'ข', 'ค', 'ง', 'จ'];
const ALPHA_LABELS = ['A', 'B', 'C', 'D', 'E'];
const NUM_LABELS = ['1', '2', '3', '4', '5'];

export function getShufflePreference() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    return window.localStorage.getItem(SHUFFLE_PREF_KEY) !== '0';
  } catch {
    return true;
  }
}

export function setShufflePreference(enabled) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(SHUFFLE_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function shouldSkipShuffle(choices) {
  if (!Array.isArray(choices) || choices.length < 2) return true;
  return choices.some((c) => POSITIONAL_REF_REGEX.test(String(c?.text || '').trim()));
}

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function detectLabelFamily(firstLabel) {
  const lbl = String(firstLabel || '').trim();
  if (THAI_LABELS.includes(lbl)) return THAI_LABELS;
  if (ALPHA_LABELS.includes(lbl.toUpperCase())) return ALPHA_LABELS;
  return NUM_LABELS;
}

/**
 * Deterministic per-session, per-question Fisher-Yates choice shuffle.
 * Preserves canonical `choice.label` intact for grading/DB/API explain calls,
 * while attaching `_displayLabel` for UI display aligned with visual order.
 */
export function getOrderedChoices(question, sessionSeed, enabled = true) {
  const rawChoices = Array.isArray(question?.choices) ? question.choices : [];
  if (rawChoices.length < 2 || !enabled) {
    return {
      choices: rawChoices.map((c) => ({ ...c, _displayLabel: c.label })),
      isShuffled: false,
      skippedPositional: false,
      displayLabelByOrig: null,
      origLabelByDisplay: null,
    };
  }

  if (shouldSkipShuffle(rawChoices)) {
    return {
      choices: rawChoices.map((c) => ({ ...c, _displayLabel: c.label })),
      isShuffled: false,
      skippedPositional: true,
      displayLabelByOrig: null,
      origLabelByDisplay: null,
    };
  }

  const family = detectLabelFamily(rawChoices[0]?.label);
  const rand = mulberry32(hashString(`${sessionSeed ?? 1}:${question?.id ?? 0}`));
  const arr = rawChoices.slice();
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }

  const displayLabelByOrig = {};
  const origLabelByDisplay = {};
  const mapped = arr.map((c, idx) => {
    const disp = family[idx] || String(idx + 1);
    const orig = String(c.label);
    displayLabelByOrig[orig] = disp;
    displayLabelByOrig[orig.toUpperCase()] = disp;
    displayLabelByOrig[orig.toLowerCase()] = disp;
    origLabelByDisplay[disp] = orig;
    return { ...c, _displayLabel: disp };
  });

  return {
    choices: mapped,
    isShuffled: true,
    skippedPositional: false,
    displayLabelByOrig,
    origLabelByDisplay,
  };
}
