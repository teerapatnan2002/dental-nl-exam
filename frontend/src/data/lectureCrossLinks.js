/**
 * Zero-cost rule-based cross-links between lecture chapters and interactive labs
 * (CalcSimulator, VisualAtlas, ClozePitfallArena).
 */

export function getLectureCrossLinks(guideId = '', category = '', title = '') {
  const links = [];
  const hay = `${guideId} ${title}`;
  const cat = String(category || '').trim();

  // 1. Matching Clinical Calculation Simulator domain
  if (
    /(Local-Anesthesia|Anesthesia-Techniques|Medically-Compromised-CVD|ยาชา|MRD|Epinephrine)/i.test(hay)
  ) {
    links.push({
      id: 'calc-anesthesia',
      type: 'calc_lab',
      domain: 'anesthesia',
      label: '🧮 ฝึกคำนวณยาชา MRD & Epi Cap',
      tone: 'emerald',
    });
  } else if (
    /(Fluoride|Pedia-.*(?:Pharma|Toxic)|Pedo-.*Pharma|ฟลูออไรด์|เภสัชเด็ก)/i.test(hay)
  ) {
    links.push({
      id: 'calc-pediatric',
      type: 'calc_lab',
      domain: 'pediatric_pharma',
      label: '🧮 ฝึกคำนวณฟลูออไรด์ PTD & ยาเด็ก',
      tone: 'emerald',
    });
  } else if (
    cat === 'ทันตกรรมชุมชน' ||
    /(Biostat|Epidemiolog|Diagnostic-Tests|Study-Designs|สถิติ|ระบาด)/i.test(hay)
  ) {
    links.push({
      id: 'calc-biostat',
      type: 'calc_lab',
      domain: 'biostat',
      label: '🧮 ฝึกคำนวณ 2×2 Sensitivity / OR / NNT',
      tone: 'emerald',
    });
  } else if (
    /(Perio-Classification|Perio-Examination|Biologic-Width|Crown-Length|Ortho-Space|Tanaka|Bolton|Ferrule|Post-Core)/i.test(hay)
  ) {
    links.push({
      id: 'calc-perio-ortho',
      type: 'calc_lab',
      domain: 'perio_ortho',
      label: '🧮 ฝึกคำนวณ CAL / Biologic Width / จัดฟัน',
      tone: 'emerald',
    });
  }

  // 2. Visual Atlas link for clinical disciplines (excluding non-visual Law & Community)
  if (cat && cat !== 'กฎหมายและจรรยาบรรณ' && cat !== 'ทันตกรรมชุมชน') {
    links.push({
      id: 'atlas-specialty',
      type: 'visual_atlas',
      specialty: cat,
      label: '🖼️ เปิดคลังภาพวินิจฉัยสาขานี้',
      tone: 'sky',
    });
  }

  // 3. Cloze & Pitfalls Arena link
  if (cat) {
    links.push({
      id: 'cloze-specialty',
      type: 'cloze_arena',
      specialty: cat,
      label: '⚡ ฝึกเติมคำ & กับดักสาขานี้',
      tone: 'primary',
    });
  }

  return links;
}
