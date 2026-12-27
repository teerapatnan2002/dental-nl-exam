/**
 * Lazy, CDN-cached loader & decoder for Phase 1 Obsidian + TF-IDF Knowledge Graph.
 * Bundles live in frontend/public/data/ (0 bytes in Vercel Python Lambda).
 */

let kgPromise = null;
let kgCache = null;

export function getCachedKnowledgeGraph() {
  return kgCache;
}

export function loadKnowledgeGraph() {
  if (kgCache) return Promise.resolve(kgCache);
  if (kgPromise) return kgPromise;
  kgPromise = Promise.all([
    fetch('/data/kb_nodes.json').then((r) => (r.ok ? r.json() : null)),
    fetch('/data/question_links.json').then((r) => (r.ok ? r.json() : null)),
  ])
    .then(([nodesData, linksData]) => {
      if (!nodesData || !linksData) {
        kgPromise = null;
        return null;
      }
      kgCache = {
        nodes: nodesData.nodes || {},
        topicProfiles: nodesData.topic_profiles || {},
        nl1Profiles: nodesData.nl1_profiles || {},
        cats: linksData.cats || [],
        tasks: linksData.tasks || [],
        q: linksData.q || {},
      };
      return kgCache;
    })
    .catch(() => {
      kgPromise = null;
      return null;
    });
  return kgPromise;
}

export const KB_GROUP_META = {
  differential: { label: 'Obsidian · Differential Table', tone: 'teal' },
  algorithm: { label: 'Obsidian · Clinical Algorithm', tone: 'amber' },
  complications: { label: 'Obsidian · Complications', tone: 'rose' },
  pharm: { label: 'Obsidian · Pharm & Materials', tone: 'blue' },
  pathway: { label: 'Obsidian · Clinical Pathway', tone: 'blue' },
  ebd: { label: 'Obsidian · Evidence Summary', tone: 'slate' },
  nl1_kb: { label: 'NL 1 Foundation', tone: 'teal' },
};

export function resolveQuestionKG(kg, questionId, category, topicId, examLevel = 'nl2') {
  if (!kg) return null;
  const entry = questionId != null ? kg.q[String(questionId)] : null;
  const profile =
    (topicId && kg.topicProfiles[topicId]) ||
    (examLevel === 'nl1' && category && kg.nl1Profiles[category]) ||
    null;

  const kbCards = (entry?.kb || [])
    .map((id) => (kg.nodes[id] ? { id, ...kg.nodes[id] } : null))
    .filter(Boolean);

  const stemSiblings = (entry?.st || []).map(([id, catIdx, taskIdx, q, x]) => ({
    id,
    cat: kg.cats[catIdx] || '',
    task: kg.tasks[taskIdx] || '',
    q,
    cross: x === 1,
  }));

  const bridgeLinks = (entry?.br || []).map(([id, lvl, catIdx, yr, sim, q]) => ({
    id,
    lvl,
    cat: kg.cats[catIdx] || '',
    yr,
    sim,
    q,
  }));

  const similarLinks = (entry?.sm || []).map(([id, catIdx, yr, sim, q]) => ({
    id,
    cat: kg.cats[catIdx] || '',
    yr,
    sim,
    q,
  }));

  if (!profile && !kbCards.length && !stemSiblings.length && !bridgeLinks.length && !similarLinks.length) {
    return null;
  }

  return {
    profile,
    kbCards,
    stemSiblings,
    bridgeLinks,
    similarLinks,
    hasCrossSpecStem: stemSiblings.some((s) => s.cross),
    hasDiffOrAlgo: kbCards.some((c) => c.tb?.length || c.a?.length),
  };
}
