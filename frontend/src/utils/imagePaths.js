/**
 * Parse a single filename, comma-separated list ("a.jpeg,b.jpeg"),
 * JSON array string, or array into a deduplicated list of relative image filenames.
 */
export function parseImagePaths(raw) {
  if (!raw) return [];
  let items = [];
  if (Array.isArray(raw)) {
    items = raw;
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) items = parsed;
      } catch {
        items = trimmed.split(',');
      }
    } else {
      items = trimmed.split(',');
    }
  } else {
    return [];
  }

  const seen = new Set();
  const out = [];
  for (const item of items) {
    const clean = String(item || '')
      .trim()
      .replace(/^\/?images\//, '')
      .replace(/^\/+/, '');
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

/**
 * Collect unique image paths across a STEM question group, preserving order.
 */
export function collectGroupImagePaths(questions) {
  if (!Array.isArray(questions) || questions.length === 0) return [];
  const seen = new Set();
  const out = [];
  for (const q of questions) {
    for (const p of parseImagePaths(q?.image_path)) {
      if (seen.has(p)) continue;
      seen.add(p);
      out.push(p);
    }
  }
  return out;
}
