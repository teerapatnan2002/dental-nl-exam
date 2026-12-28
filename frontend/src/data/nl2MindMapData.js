// Unified NL 2 Deep-Dive Mind Map Dataset (All 11 Specialties)
// Consolidated from Triad 1 (Endo, Oral Med, OMFS), Set 2 (Perio, Prostho, Operative),
// Set 3 (Pedia, Ortho, TMD & Drugs, Community, Law & Ethics), and Master Mind Map Bridges.
// Grounded in Obsidian KB Vault + real NL 2 exam bank (2563–2569) + 13 Overdue 2570 topics.

export const TOTAL_OVERDUE_2570 = 13;

export const MINDMAP_TAB_ORDER = [
  { id: 'endo', label: 'Endo · 6 ค้าง', short: 'Endo', category: 'วิทยาเอ็นโดดอนต์', overdueCount: 6 },
  { id: 'oralmed', label: 'Oral Med', short: 'Oral Med', category: 'วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก', overdueCount: 0 },
  { id: 'omfs', label: 'OMFS · 2 ค้าง', short: 'OMFS', category: 'ศัลยศาสตร์ช่องปาก', overdueCount: 2 },
  { id: 'perio', label: 'Perio · ค้าง', short: 'Perio', category: 'ปริทันตวิทยา', overdueCount: 1 },
  { id: 'prostho', label: 'Prostho', short: 'Prostho', category: 'ทันตกรรมประดิษฐ์', overdueCount: 0 },
  { id: 'operative', label: 'Operative · ค้าง', short: 'Operative', category: 'ทันตกรรมบูรณะ/หัตถการ', overdueCount: 1 },
  { id: 'pedia', label: 'Pedia', short: 'Pedia', category: 'ทันตกรรมสำหรับเด็ก', overdueCount: 0 },
  { id: 'ortho', label: 'Ortho · ค้าง', short: 'Ortho', category: 'ทันตกรรมจัดฟัน', overdueCount: 1 },
  { id: 'tmd', label: 'TMD & Drugs', short: 'TMD', category: 'ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า', overdueCount: 0 },
  { id: 'community', label: 'Community · 2 ค้าง', short: 'Community', category: 'ทันตกรรมชุมชน', overdueCount: 2 },
  { id: 'law', label: 'Law & Ethics', short: 'Law', category: 'กฎหมายและจรรยาบรรณ', overdueCount: 0 },
];

export const MINDMAP_DOMAINS = {
  endo: {
    id: 'endo',
    short: 'Endo',
    name: 'วิทยาเอ็นโดดอนต์ (Endodontics)',
    category: 'วิทยาเอ็นโดดอนต์',
    count: 171,
    tos: '7.7%',
    pPct: 69,
    imgPct: 28,
    overdueCount: 6,
    accentColor: '#7C3AED',
    badge: 'Endodontics · 171 ข้อจริง · TOS 7.7% · P-level 69% · ค้างออก 2570 ยกแผง 6 หัวข้อ',
    golden: [
      'Danger Zone MB = ด้าน Distal',
      'WL = 0.5–1.0 mm สั้นกว่า Apex',
      'MAF ≥ 3 sizes เหนือ IAF',
      'MTA Plug = 4–5 mm',
      'Walking Bleach Barrier 2 mm',
      'ห้ามผสม NaOCl + CHX (= PCA)',
    ],
    ifThen:
      'IF ฟันกรามล่างขยายคลองราก MB มากเกิน → Strip perforation ด้าน Distal สู่ Furcation · IF J-shaped RL + Isolated narrow pocket → VRF (ถอน)',
    chains: [
      {
        title: 'Pulp Biology & Pain Mechanism',
        overdue: true,
        steps: [
          'Hydrodynamic / Thermal / Pressure',
          'A-delta (แหลม สั้น) vs C-fiber (ตื้อ ค้าง ทน Hypoxia)',
          'Reactionary (Odontoblast เดิม) vs Reparative (Stem cell)',
          'Reversible -> SIP -> Necrosis',
        ],
      },
      {
        title: 'Microbiology & Retreatment',
        overdue: true,
        steps: [
          'Primary: F. nucleatum / Obligate anaerobes',
          'Secondary/Persistent: E. faecalis (ทนด่าง Ca(OH)₂)',
          'อาการทางคลินิก = เกณฑ์หลัก Retreatment',
          'NaOCl + EDTA (ห้ามผสม NaOCl + CHX = PCA!)',
        ],
      },
      {
        title: 'Open Apex & VPT',
        overdue: true,
        steps: [
          'HERS เสียหาย -> Open apex',
          'Vital -> Apexogenesis (Cvek / MTA)',
          'Dead -> Apexification (MTA plug 4–5 mm) หรือ REP',
          'AAE/ESE Draft: Severe Pulpitis -> VPT ได้',
        ],
      },
      {
        title: 'Resorption & Walking Bleach',
        overdue: true,
        steps: [
          'Internal vs External -> SLOB Rule',
          'Ankylosis -> High metallic / Decoronation',
          'Walking Bleach: RCT แน่น -> Barrier 2 mm CEJ',
          'Sodium perborate + น้ำกลั่น/น้ำเกลือ',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 1.1 · A-delta Fiber vs C-Fiber (Endo-Pulp-Biology)',
        overdue: true,
        headers: ['ลักษณะ', 'A-delta Fiber', 'C-Fiber'],
        rows: [
          ['โครงสร้าง / ความเร็ว', 'Myelinated · นำไว (12–30 m/s)', 'Unmyelinated · นำช้า (0.5–2 m/s)'],
          ['ตำแหน่ง / สิ่งกระตุ้น', 'Pulp–Dentin junction · ลม/เย็น/หวาน', 'Central pulp · ความร้อน/แรงดัน/Bradykinin'],
          ['ลักษณะปวด', 'แหลมจี๊ด เฉพาะที่ สั้นๆ', 'ตื้อ ลึก กระจาย ปวดค้าง (Lingering)'],
          ['ทนต่อ Hypoxia', 'ต่ำ (หยุดไวเมื่อตาย)', '{{สูงมาก}} (ยังปวดได้แม้เริ่ม Necrosis)'],
          ['วินิจฉัยหลัก', '{{Normal / Reversible Pulpitis}}', '{{Irreversible Pulpitis / Acute}}'],
        ],
      },
      {
        title: 'Table 1.2 · Primary vs Secondary/Persistent Infection',
        overdue: true,
        headers: ['ประเภท', 'เชื้อเด่น', 'กลไกสำคัญ', 'การจัดการ'],
        rows: [
          ['Primary (ไม่เคย RCT)', '{{F. nucleatum}} · Obligate anaerobes', 'Polymicrobial biofilm, บวม/เคาะเจ็บ', 'NaOCl + EDTA + I&D (ถ้าบวมเฉพาะที่)'],
          ['Secondary / Persistent', '{{Enterococcus faecalis}}', '{{ทน pH ด่างใน Ca(OH)₂}} · แทรก Tubules ลึก', 'Retreatment + ล้างน้ำเกลือก่อน CHX'],
        ],
      },
      {
        title: 'Table 1.3 · Root Resorption 4 ชนิด & SLOB',
        overdue: true,
        headers: ['ชนิด', 'ภาพรังสี / SLOB', 'กลไก', 'การรักษา'],
        rows: [
          ['Internal Inflammatory', 'โป่งขอบเรียบ · ไม่เห็นผนังคลองรากผ่าน', 'เสีย Odontoblast ด้านใน', '{{RCT ทันที}} (ตัดเลือดเลี้ยง)'],
          ['External Inflammatory', 'ขอบขรุขระ · เห็นคลองรากผ่าน · แยกด้วย SLOB', 'PDL เสีย + Necrotic pulp', 'RCT + Ca(OH)₂ / Bioceramic'],
          ['Replacement (Ankylosis)', 'PDL หาย · {{High metallic sound}} · Infraocclusion', 'Dry avulsion > 60 น.', 'วัยโต: {{Decoronation}}'],
          ['External Cervical (ECR)', 'เงาดำระดับ CEJ · คลองรากปกติ', 'ฟอกสีไม่วาง Barrier / จัดฟัน', 'ขูด + GIC / RMGIC / Biodentine'],
        ],
      },
      {
        title: 'Table 1.4 · Open Apex, Canal Anatomy & AAE Update',
        overdue: true,
        headers: ['หัวข้อ', 'จุดตัดสินใจหลัก', 'ตัวเลข/กับดักต้องจำ'],
        rows: [
          ['Open Apex (Vital vs Dead)', 'Vital → {{Apexogenesis}} · Dead → {{Apexification / REP}}', 'MTA Apical Plug หนา {{4–5 mm}}'],
          ['Pre-Endo Build-up', 'รื้อ Amalgam รั่ว + สร้าง Composite temp wall', 'ทำ {{ก่อนใส่ Rubber dam และเปิด OC}}'],
          ['MB Root Danger Zone (36/46)', '{{ด้าน Distal ของราก Mesial}} (บาง 0.7–1.2 mm)', 'ด้าน Mesial = {{Safety Zone}}'],
          ['ปัจจัยกำหนด MAF', '{{Canal curvature + Apical dentin thickness}}', 'ขยาย ≥ 3 sizes เหนือ IAF'],
          ['Walking Bleach', 'RCT แน่น → {{Barrier 2 mm ที่ CEJ}} (GIC/RMGIC)', 'ใช้ {{Sodium perborate}} + น้ำกลั่น'],
        ],
      },
    ],
    traps: [
      'ตอบ Mesial เป็น Danger Zone ของราก MB (ผิด! ต้องเป็น Distal)',
      'ผสม NaOCl + CHX โดยตรง → ตะกอนส้มน้ำตาล PCA',
      'ทำ Walking Bleach โดยไม่วาง Cervical Barrier 2 mm → เกิด External cervical resorption',
      'จ่าย ATB ใน Pulpitis หรือ Localized abscess ที่ไม่มีไข้/Cellulitis (ขัด RDU)',
    ],
  },

  oralmed: {
    id: 'oralmed',
    short: 'Oral Med',
    name: 'เวชศาสตร์ช่องปาก · พยาธิ · รังสี',
    category: 'วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก',
    count: 317,
    tos: '11.7%',
    pPct: 53,
    imgPct: 39,
    overdueCount: 0,
    accentColor: '#E11D48',
    badge: 'Oral Med · Pathology · Radiology · 317 ข้อจริง · TOS 11.7% · ภาพประกอบ 39%',
    golden: [
      'BP ≥ 180/110 งด Elective',
      'INR ≤ 3.5 ห้ามหยุด Warfarin',
      'Plt ≥ 50,000/mm³',
      'AHA 2021: งด Clindamycin',
      'PCOD = EPT Positive (+)',
      'แผล > 2 wk → Biopsy',
    ],
    ifThen:
      'IF ฟันหน้าล่างมีเงาดำปลายราก + ไม่มีผุ + EPT(+) → PCOD (ติดตามเท่านั้น ห้าม RCT) · IF แพ้ Penicillin ต้องทำ IE prophylaxis → Azithromycin 500 mg PO',
    chains: [
      {
        title: 'Vesiculobullous & Desquamative Gingivitis',
        overdue: false,
        steps: [
          'Auto-Ab / T-cell',
          'Split level (Intra vs Subepithelial)',
          'Histo (Tzanck / Saw-tooth)',
          'DIF (Fish-net / Linear BMZ / Shaggy Fibrinogen)',
        ],
      },
      {
        title: 'Ulcers & White Lesions',
        overdue: false,
        steps: [
          'ขูดออกได้? -> Candidiasis (Nystatin)',
          'Keratinized + กลุ่มตุ่มน้ำ? -> HSV (Acyclovir, ห้าม Steroid!)',
          'Non-keratinized? -> RAS (Steroid)',
          'แผล > 2 wk -> Incisional Biopsy',
        ],
      },
      {
        title: 'Odontogenic Cysts/Tumors & PCOD',
        overdue: false,
        steps: [
          'คลุม CEJ -> Dentigerous | เลย CEJ + Snowflake -> AOT',
          'Multilocular ไม่โป่ง -> OKC (ซ้ำ 25–30%)',
          'Soap-bubble โป่ง+รากละลาย -> Ameloblastoma',
          'ฟันหน้าล่าง EPT+ -> PCOD (ห้าม RCT!)',
        ],
      },
      {
        title: 'Bleeding & Systemic Safety',
        overdue: false,
        steps: [
          'BT (Plt) | PT/INR (Warfarin) | aPTT (Hemophilia)',
          'INR ≤ 3.5 -> ห้ามหยุด Warfarin + Local hemostasis',
          'IE AHA 2021 -> Amox 2g (งด Clindamycin!)',
          'ตั้งครรภ์ T3 -> ตะแคงซ้าย · ฟอกไต -> วันรุ่งขึ้น',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 2.1 · Vesiculobullous & Desquamative Gingivitis',
        overdue: false,
        headers: ['ลักษณะ', 'Pemphigus Vulgaris', 'MMP', 'Erosive OLP'],
        rows: [
          ['เป้าหมายภูมิคุ้มกัน', '{{Desmoglein 3}}', '{{Hemidesmosome}} (BMZ)', '{{CD8+ T-cell}}'],
          ['ระดับ Split', '{{Intraepithelial}} (Suprabasal)', '{{Subepithelial}}', 'Basal degeneration'],
          ['Histopathology', '{{Tzanck cells}} (Acantholysis)', 'ไม่มี Acantholysis', 'Saw-tooth + Civatte bodies'],
          ['DIF Pattern', '{{Fish-net / Intercellular IgG}}', '{{Linear IgG/C3 ที่ BMZ}}', '{{Shaggy Fibrinogen ที่ BMZ}}'],
          ['ข้อระวังสำคัญ', 'รุนแรงถึงชีวิตได้ · Nikolsky (+)', '{{ต้องตรวจตา}} (เสี่ยงตาบอด)', 'Bilateral + Wickham striae'],
        ],
      },
      {
        title: 'Table 2.2 · Ulcerative & White Lesions',
        overdue: false,
        headers: ['โรค', 'ตำแหน่งจำเพาะ', 'ขูดออกไหม / ลักษณะ', 'การรักษา'],
        rows: [
          ['RAS (ร้อนใน)', '{{Non-keratinized}}', 'แผลขอบแดง กลางเหลือง', '{{Topical Steroid}}'],
          ['Recurrent HSV', '{{Keratinized}} / ริมฝีปาก', 'ตุ่มน้ำกลุ่ม นำด้วยคัน/ชา', '{{Acyclovir <72 ชม.}} (ห้าม Steroid!)'],
          ['Candidiasis', 'ทั่วปาก / ใต้ฟันปลอม', '{{ขูดออกได้}} พื้นแดง', 'Nystatin / Fluconazole'],
          ['Leukoplakia / Erythroplakia', 'ขอบลิ้น / พื้นปาก / เพดานอ่อน', '{{ขูดไม่ออก}}', '{{Incisional Biopsy}}'],
        ],
      },
      {
        title: 'Table 2.3 · Odontogenic Cysts, Tumors & PCOD',
        overdue: false,
        headers: ['โรค', 'ภาพรังสี (Key Sign)', 'Histology / จุดจำ', 'การรักษา'],
        rows: [
          ['Dentigerous Cyst', 'Unilocular {{ถึงแค่ CEJ}}', 'Thin non-keratinized epi', 'Enucleation + ถอนฟันคุด'],
          ['AOT (เขี้ยวบนหญิงสาว)', 'เลย CEJ ลงราก + {{Snowflake}}', 'Duct-like structures', 'Enucleation (ไม่ซ้ำ)'],
          ['OKC (มุมล่าง/Ramus)', 'โตตามยาว AP {{ไม่ค่อยโป่ง B/L}}', 'Corrugated parakeratin · {{Gorlin-Goltz}}', 'ซ้ำสูง {{25–30%}}'],
          ['Ameloblastoma', '{{Soap-bubble}} · โป่ง + รากละลาย', 'Palisaded + Stellate reticulum', '{{En bloc resection}}'],
          ['PCOD (กับดัก!)', 'RL → ผสม → RO · {{EPT+}}', 'ฟันมีชีวิต ไม่ใช่พัลพ์ตาย', '{{ติดตามเฉยๆ ห้าม RCT!}}'],
        ],
      },
      {
        title: 'Table 2.4 · แล็บเลือด · AHA 2021 · Pregnancy · DM',
        overdue: false,
        headers: ['หัวข้อ', 'ค่า / เกณฑ์ตัดสินใจ', 'แนวทางคลินิก'],
        rows: [
          ['BT / PT-INR / aPTT', 'BT 2–9 น. · PT 11–15 s · aPTT 25–35 s', 'BT=เกล็ดเลือด · PT=Warfarin · aPTT={{Hemophilia/Heparin}}'],
          ['Warfarin / Antiplatelets', '{{INR ≤ 3.5}} · Plt ≥ 50,000/mm³', '{{ห้ามหยุดยาเอง}} + Local hemostasis (Gelfoam+TXA)'],
          ['AHA 2021 IE Prophylaxis', '4 กลุ่มเสี่ยงสูง + แตะเหงือก/ปลายราก', 'Amox 2 g · แพ้ PCN: {{Azithro 500 mg}} ({{งด Clindamycin!}})'],
          ['Pregnancy (T1/T2/T3)', 'T2 ปลอดภัยสุด · T3 {{ตะแคงซ้าย}}', 'ปลอดภัยสุด (FDA PLLR เดิม Cat B): Lido, Pen, Paracetamol · ห้าม Tetra/NSAIDs T3'],
          ['DM / ฟอกไต', 'HbA1c {{≤ 8.0%}} ทำได้ · >8% งด Elective', 'ฟอกไตทำ {{วันรุ่งขึ้นหลังฟอก}}'],
        ],
      },
    ],
    traps: [
      'จ่าย Clindamycin 600 mg ใน IE prophylaxis (AHA 2021 ถอดออกแล้ว!)',
      'ใช้ Steroid ทา HSV (ไวรัสลุกลาม)',
      'ทำ RCT ในเคส PCOD ที่มี EPT positive',
      'สับสน OPG ยื่นหน้า (ฟันผอม) กับถอยหลัง (ฟันอ้วน)',
    ],
  },

  omfs: {
    id: 'omfs',
    short: 'OMFS',
    name: 'ศัลยศาสตร์ช่องปาก (OMFS)',
    category: 'ศัลยศาสตร์ช่องปาก',
    count: 196,
    tos: '14.0%',
    pPct: 63,
    imgPct: 23,
    overdueCount: 2,
    accentColor: '#D97706',
    badge: 'OMFS · 196 ข้อจริง · TOS 14.0% · P-level 63% · ค้างออก 2570: 2 หัวข้อ (LA & Trauma)',
    golden: [
      'ไทย 1.8 mL = 36 mg Lido',
      'MRD: 4.4 / 7.0 mg/kg',
      'OAC: <2 / 2–6 / >6 mm',
      'MRONJ > 8 wk (AAOMS 2022)',
      'Epi IM 0.3–0.5 mg (1:1,000)',
      'Rule of 10s: 10 wk/lb/Hb',
    ],
    ifThen:
      'IF เข็ม IANB ลึกเข้า Parotid → Bell’s palsy ชั่วคราว (CN VII) ป้องกันกระจกตาแห้ง · IF OAC >6 mm → Buccal Advancement / BFP + Sinus precaution 2 wk',
    chains: [
      {
        title: 'LA Pharmacology & MRD (ค้าง 2570!)',
        overdue: true,
        steps: [
          'Uncharged base ผ่านเยื่อเซลล์',
          'Block Na⁺ channel ด้านในเซลล์',
          'Amide (ตับ) vs Articaine (พลาสมา 90% + ตับ 10%)',
          'ไทย 1.8 mL: Lido 36 mg | MRD 4.4 / 7.0 mg/kg',
        ],
      },
      {
        title: 'Maxillofacial Trauma (ค้าง 2570!)',
        overdue: true,
        steps: [
          'ABCDE (คุม Airway ก่อน!)',
          'Symphysis direct blow -> Indirect Bilateral Condyle',
          'Favorable vs Unfavorable (Masseter/Med Pterygoid)',
          'ดามชั่วคราว Composite wiring -> ORIF',
        ],
      },
      {
        title: 'Fascial Space & Ludwig Angina',
        overdue: false,
        steps: [
          'Mylohyoid barrier: 4–6 Sublingual | 7–8 Submandibular',
          'Buccinator -> Buccal vs Vestibular',
          'Masticator space -> Trismus เด่น',
          'Ludwig = 3 ช่อง 2 ข้าง -> Airway emergency!',
        ],
      },
      {
        title: 'Emergencies, MRONJ & OAC',
        overdue: false,
        steps: [
          'Anaphylaxis -> Epi 0.3–0.5 mg IM',
          'Syncope (Brady) -> Trendelenburg',
          'MRONJ AAOMS 2022 -> > 8 wk + ไม่เคยฉายแสง',
          'OAC: <2 / 2–6 / >6 mm (Precaution 2 wk)',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 3.1 · Local Anesthetics (มาตรฐานหลอดไทย 1.8 mL · ค้าง 2570)',
        overdue: true,
        headers: ['ยาชา', 'มก./หลอด', 'MRD (mg/kg)', 'Max / ข้อสังเกต'],
        rows: [
          ['2% Lidocaine (1:100k)', '{{36 mg}}', '4.4 (AAPD) / 7.0 (w/ Epi)', '300 (500 w/ Epi) · เด็ก 20 kg = {{2 หลอด}}'],
          ['4% Articaine (1:100k)', '{{72 mg}}', '{{7.0 mg/kg}}', 'พลาสมา 90% + ตับ 10% · {{ห้ามเด็ก <4 ปี}}'],
          ['3% Mepivacaine (Plain)', '{{54 mg}}', '4.4 mg/kg', '300 mg · ทางเลือกเมื่อห้าม Epi'],
          ['Epinephrine Limit', '0.018 mg/หลอด', 'ASA I–II: 0.2 mg (~11 หลอด)', 'Cardiac: {{≤ 0.04 mg (2 หลอด)}} · เฝ้าระวัง {{PR, BP}}'],
        ],
      },
      {
        title: 'Table 3.2 · Maxillofacial Trauma & Rule of 10s (ค้าง 2570)',
        overdue: true,
        headers: ['หัวข้อ', 'ลักษณะ/กลไกสำคัญ', 'การจัดการหลัก'],
        rows: [
          ['Favorable vs Unfavorable', 'แรงดึงกล้ามเนื้อบีบชิด vs {{ดึงถ่างแยก}}', 'Unfavorable → {{ORIF}}'],
          ['Symphysis + Condyle', 'กระแทกคาง → หักทางอ้อม {{Bilateral condyle}} (Open bite)', 'ซัก {{ทิศทางการกระแทก}} · ดาม {{Interdental composite wiring}}'],
          ['Le Fort I / II / III', 'I: Maxilla · II: Pyramid · III: {{Craniofacial disjunction}}', 'ABCDE → CT → ORIF'],
          ['Cheiloplasty (Rule of 10s)', '{{10 สัปดาห์}} · {{10 ปอนด์}} · {{Hb 10 g/dL}}', 'เกณฑ์ปลอดภัยผ่าซ่อมปากแหว่ง'],
        ],
      },
      {
        title: 'Table 3.3 · 4 Dental Medical Emergencies',
        overdue: false,
        headers: ['ภาวะ', 'คีย์แยกโรค', 'First-line Treatment', 'ข้อห้าม'],
        rows: [
          ['Vasovagal Syncope', '{{Bradycardia}} + Hypotension', '{{Trendelenburg}} (ตั้งครรภ์ T3 ตะแคงซ้าย)', 'ไม่ฟื้น 1–2 น. → CPR'],
          ['Anaphylaxis', 'ลมพิษ + {{Wheezing}} + Shock', '{{Epi 0.3–0.5 mg IM (1:1,000)}} ต้นขา', 'ห้ามรอ Steroid เป็นตัวแรก'],
          ['Hypoglycemia', '<70 mg/dL + {{Tachycardia}}', 'มีสติ: 15g carb · หมดสติ: {{Glucagon 1 mg IM}}', '{{ห้ามกรอกน้ำคนหมดสติ!}}'],
          ['Hyperventilation', 'ชาปลายมือ + {{Carpopedal spasm}}', 'หายใจใน {{อุ้งมือ/ถุงกระดาษ}}', '{{ห้ามให้ O₂!}}'],
        ],
      },
      {
        title: 'Table 3.4 · MRONJ (AAOMS 2022) & OAC Management',
        overdue: false,
        headers: ['เกณฑ์ / ระดับ', 'ลักษณะ', 'การรักษา'],
        rows: [
          ['MRONJ Diagnostic', 'กระดูกโผล่ {{> 8 สัปดาห์}} + ไม่เคยฉายแสง', 'Oral BP เสี่ยงต่ำ ไม่สั่ง drug holiday เหมารวม'],
          ['MRONJ Stage 1 / 2 / 3', '1: ไม่มีติดเชื้อ · 2: ติดเชื้อ · 3: หัก/Fistula', '1: {{0.12% CHX}} · 2: + ATB · 3: Resection'],
          ['OAC (<2 / 2–6 / >6 mm)', 'ทะลุโพรงอากาศแมกซิลลา', '<2: หายเอง · 2–6: Gelfoam · >6: {{Flap}} + Precaution {{2 wk}}'],
        ],
      },
    ],
    traps: [
      'คำนวณ 2% Lidocaine 1 หลอดเป็น 40 mg (2.0 mL) — มาตรฐานไทยคือ 1.8 mL = 36 mg!',
      'ให้ O₂ ในคนไข้ Hyperventilation (ทำให้ Alkalosis แย่ลง)',
      'ลืมตรวจ Condylar process ทั้งสองข้างในเคสกระแทกคาง / Symphysis fracture',
      'ทำ I&D ใน Ludwig’s angina โดยไม่ประเมิน/คุม Airway ก่อน',
    ],
  },

  perio: {
    id: 'perio',
    short: 'Perio',
    name: 'ปริทันตวิทยา (Periodontics)',
    category: 'ปริทันตวิทยา',
    count: 214,
    tos: '11.7%',
    pPct: 58,
    imgPct: 21,
    overdueCount: 1,
    accentColor: '#059669',
    badge: 'Periodontics · 214 ข้อจริง · TOS 11.7% · P-level 58% · ค้างออก 2570: Perio-Mucogingival-Root-Coverage',
    golden: [
      'BOP ≥ 10% = Gingivitis',
      'HbA1c ≥ 7% / สูบ ≥ 10 → Grade C',
      'Gracey 11/12 M · 13/14 D',
      'Biologic Width = 2.04 mm (≥3)',
      'Re-eval หลัง SRP 4–6 wk',
      'Cairo RT1 = Root Coverage 100%',
    ],
    ifThen:
      'IF CAL ≥5 mm + สูบบุหรี่ ≥10 มวน/วัน → Grade C และ TAP 2025 ปรับ Questionable → Unfavorable · IF ขอบครอบชิดกระดูก <3 mm → Crown Lengthening',
    chains: [
      {
        title: 'AAP/EFP 2018 Staging & Grading',
        overdue: false,
        steps: [
          'CAL + RBL + Furc + Loss',
          'Stage I–IV (กำหนดตลอดชีวิต)',
          'Grade A/B/C (%BL/Age, DM, Smoke)',
          'ตัด 5 Non-Perio CAL Exceptions',
        ],
      },
      {
        title: 'TAP Guideline 2025 Prognosis',
        overdue: false,
        steps: [
          'Tooth 4 ระดับ + Patient 3 ระดับ',
          'DM HbA1c >=7% / Smoke >=10/วัน',
          'ปรับลด Questionable -> Unfavorable',
          'ประเมินซ้ำทุก Visit',
        ],
      },
      {
        title: 'Perio-Mucogingival-Root-Coverage',
        overdue: true,
        steps: [
          'ตรวจ Cairo RT1–3 + KTW + Frenum',
          'RT1: ปิด 100% | RT2: บางส่วน | RT3: ทำนายไม่ได้',
          'CTG (ปิดรากสวยงาม/แผลแคบ) vs FGG (เพิ่ม KTW)',
          'Phase II (Corrective / Surgical)',
        ],
      },
      {
        title: 'Instrumentation & Biologic Width',
        overdue: false,
        steps: [
          'Gracey 70° (คม 1 ด้าน)',
          '11/12 Mesial vs 13/14 Distal',
          'STA = JE 0.97 + CT 1.07 = 2.04 mm',
          'Crown Margin -> Crest >= 3 mm',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 1.1 · AAP/EFP 2018 Staging / Grading & 5 Non-Perio Exceptions',
        overdue: false,
        headers: ['ระดับ', 'เกณฑ์สำคัญ', 'จุดสังเกตข้อสอบ'],
        rows: [
          ['Stage I / II', 'I: CAL 1–2, RBL <15%, PD <=4 · II: CAL 3–4, RBL 15–33%, PD <=5', '{{Fixed ตลอดชีวิต}} ไม่ลดขั้นแม้รักษาดีขึ้น'],
          ['Stage III / IV', 'III: CAL >=5, Loss <=4, Vert >=3, Furc II–III · IV: {{Loss >=5, <20 ซี่}}', 'Stage IV = Masticatory dysfunction / ต้องทำ Perio–Prostho'],
          ['Grade A / B / C', 'A: <0.25 · B: 0.25–1.0 (<10 มวน, <7%) · C: {{>1.0 / >=10 มวน / >=7%}}', 'Dynamic ปรับได้ตามการคุมเบาหวาน/เลิกบุหรี่'],
          ['5 Non-Perio CAL', 'Recession · Cervical caries · {{Distal M2 จาก M3}} · Endo sinus · VRF', '{{ห้ามวินิจฉัย Periodontitis!}}'],
        ],
      },
      {
        title: 'Table 1.2 · TAP Guideline 2025 Prognosis (Tooth 4 Tiers & Patient 3 Tiers)',
        overdue: false,
        headers: ['ระดับ', 'Tooth-Level (4 ระดับ)', 'Patient-Level (3 ระดับ + 4 Shifters)'],
        rows: [
          ['Favorable / Good', 'Mob 0–1 · BL <33% · PD <=5 · Furc 0–1', '{{Good}}: Health / Gingivitis / Stage I–II'],
          ['Questionable / Fair', 'Mob 1–2 · BL 33–66% (หรือ Vert >=3) · PD >=6 · Furc 2', '{{Fair}}: Stage III'],
          ['Unfavorable / Poor', 'Mob 2–3 · {{BL >66%}} · Furc 3 · Endo-perio มี Root damage', '{{Poor}}: Stage IV / Molar-Incisor'],
          ['Hopeless / Modifier', 'Mob 3 · BL ถึง apex · Unrestorable', 'DM >=7% / สูบ >=10 -> {{Questionable เป็น Unfavorable}}'],
        ],
      },
      {
        title: 'Table 1.3 · Socransky, Drug-Induced Enlargement & Gracey Curettes',
        overdue: false,
        headers: ['หัวข้อ', 'เชื้อ / ยา / รหัสเครื่องมือ', 'การจัดการ & กลไก'],
        rows: [
          ['Red Complex vs Aa', '{{P. gingivalis, T. forsythia, T. denticola}} · Aa (Leukotoxin)', 'Aa พบใน Molar-Incisor (วัยรุ่น Vertical defect)'],
          ['NUG', 'P. intermedia · Spirochetes · Fusobacteria', '{{Punched-out papillae}} + ปวด + Pseudomembrane + เหม็น'],
          ['Drug-Induced Enlargement', '{{Phenytoin}} · {{Cyclosporine}} · {{Nifedipine/Amlodipine}}', 'Phase I + ปรึกษาแพทย์เปลี่ยนยา + Gingivectomy'],
          ['Gracey (70° offset)', '1/2–3/4 หน้า · 5/6 หน้า/น้อย · 7/8–9/10 B/L · {{11/12 M · 13/14 D}}', 'Biologic Width = {{2.04 mm}} (Crown margin->Crest >=3 mm)'],
        ],
      },
      {
        title: 'Table 1.4 · Perio-Mucogingival-Root-Coverage (ค้างออก 2570)',
        overdue: true,
        headers: ['ประเด็นข้อสอบ', 'คำตอบ / เกณฑ์แยก', 'หลักการทางคลินิก'],
        rows: [
          ['ตรวจเพิ่มก่อนรักษา (ซี่ 44)', '{{Recession type (Cairo) + KTW}} (+ Phenotype / Frenum)', 'ใช้พยากรณ์โอกาสปิดรากฟันและเลือกเทคนิคผ่าตัด'],
          ['Cairo RT1 / RT2 / RT3', 'RT1: {{ปิดได้ 100%}} · RT2: บางส่วน · RT3: ทำนายไม่ได้', 'ดู Interproximal CAL เทียบกับ Buccal CAL'],
          ['CTG vs FGG (ซี่ 31)', '{{CTG}} = ปิดรากสวยงาม (แผลเพดานแคบ) · {{FGG}} = เพิ่ม KTW', 'CTG ปลอดภัยกว่าในผู้ป่วยตับแข็ง/เกล็ดเลือดต่ำ'],
          ['Phase & Cleft Pre-op', 'ปลูกเหงือก = {{Phase II (Corrective)}}', 'Cleft pre-op: Plaque-induced gingivitis + Aberrant frenum'],
        ],
      },
    ],
    traps: [
      'วินิจฉัย CAL ด้าน Distal ของฟันกรามซี่ 2 จากฟันคุดซี่ 3 ว่าเป็น Periodontitis (อยู่ใน 5 ข้อยกเว้น!)',
      'ลืมว่า HbA1c >=7.0% หรือสูบ >=10 มวน/วัน ปรับลด Questionable -> Unfavorable ใน TAP 2025',
      'สลับเลข Gracey 11/12 (Mesial) กับ 13/14 (Distal) หรือสลับ CTG (ปิดราก) กับ FGG (เพิ่ม KTW)',
      'วางขอบครอบฟันลึกจนเหลือระยะถึงสันกระดูก < 2–3 mm (ละเมิด Biologic Width 2.04 mm)',
    ],
  },

  prostho: {
    id: 'prostho',
    short: 'Prostho',
    name: 'ทันตกรรมประดิษฐ์ (Prosthodontics)',
    category: 'ทันตกรรมประดิษฐ์',
    count: 234,
    tos: '12.7%',
    pPct: 50,
    imgPct: 18,
    overdueCount: 0,
    accentColor: '#0284C7',
    badge: 'Prosthodontics · 234 ข้อจริง · TOS 12.7% · P-level 50% · Fixed + RPD + Complete Denture',
    golden: [
      'Ferrule ≥ 1.5–2.0 mm',
      'Freeway Space 2–4 mm',
      'Lingual Bar ≥ 8 mm',
      'Zirconia = Al₂O₃ + 10-MDP',
      'Applegate = หลังถอนฟัน',
      'Mand Primary = Buccal Shelf',
    ],
    ifThen:
      'IF RPD Distal Extension (Class I/II) → ใช้ RPI (Mesial rest ลดแรงบิด) · IF ถอนฟัน 48 → Classify Kennedy หลังถอน 48 เสมอ',
    chains: [
      {
        title: 'Fixed Crown & Surface Conditioning',
        overdue: false,
        steps: [
          'Anterior สวย -> E.max (HF + Silane)',
          'Bruxism / <1.5 mm -> Zirconia',
          'Zirconia: Al₂O₃ + 10-MDP (ห้าม HF!)',
          'Metal post / คล้ำ -> PFM / Opaque Zr',
        ],
      },
      {
        title: 'Post & Core + Ferrule Effect',
        overdue: false,
        steps: [
          'Ferrule >= 1.5–2.0 mm (#1 กันรากแตก)',
          'ฟันหน้าเหลือ <50% -> Post + Core',
          'ฟันหลังเหลือ >=3 ผนัง -> Core อย่างเดียว',
          'คง Apical GP Seal >= 4–5 mm',
        ],
      },
      {
        title: 'RPD: Kennedy + Applegate + RPI',
        overdue: false,
        steps: [
          'ถอนฟันตามแผนให้ครบก่อนจำแนก!',
          'Saddle -> Rest -> Clasp -> Recip -> Major',
          'Class I/II -> RPI (Mesial rest + I-bar)',
          'FGM–FOM >=8 mm Bar vs <8 mm Plate',
        ],
      },
      {
        title: 'Complete Denture: VDO & PPS',
        overdue: false,
        steps: [
          'Mand Primary: Buccal Shelf',
          'Freeway 2–4 mm | "S" Sound 1–2 mm',
          'PPS: ระหว่าง Vibrating lines (หน้า Fovea)',
          'Distobuccal ยาว -> ชน Coronoid',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 2.1 · Crown Material Selection, Margins & Surface Conditioning',
        overdue: false,
        headers: ['วัสดุ', 'ข้อบ่งชี้หลัก', 'Margin', 'Surface Conditioning'],
        rows: [
          ['Lithium Disilicate (E.max)', 'ฟันหน้าเน้นสวยงามสูง', 'Shoulder 1.2–1.5 mm', '{{HF Acid 5–9% 20s + Silane}}'],
          ['Monolithic Zirconia', 'ฟันหลัง · Bruxism · Clearance {{<1.5 mm}}', 'Chamfer 0.5–1.0 mm', '{{Al₂O₃ + 10-MDP (ห้าม HF!)}}'],
          ['PFM / Opaque Zr', 'แกนฟันคล้ำ / Metal post', 'F Shoulder / L Chamfer', 'Conventional/RMGIC หรือ Resin'],
          ['Full Metal Crown (FMC)', 'ฟันหลังช่องว่างสบจำกัด (0.5–1.0 mm)', 'Chamfer 0.5 mm', 'GIC / RMGIC / ZnPO₄'],
        ],
      },
      {
        title: 'Table 2.2 · Post & Core, Ferrule & Pontic Design',
        overdue: false,
        headers: ['กฎ / รายการ', 'ตัวเลขมาตรฐาน', 'กลไกสำคัญ'],
        rows: [
          ['Ferrule Effect', '{{>= 1.5–2.0 mm}} สูง · >=1.0 mm หนา', 'ปัจจัยอันดับ 1 ป้องกัน Root fracture'],
          ['Post Length / Width / Seal', 'Apical GP {{>= 4–5 mm}} · Width <=1/3 ราก', 'Post ยึด Core เท่านั้น ไม่ได้เพิ่มความแข็งแรงราก'],
          ['Fiber vs Cast Post', 'Fiber (All-ceramic) · Cast (Flared canal)', 'ฟันหลัง >=3 ผนัง -> Core buildup + Crown ไม่ต้องใส่ Post'],
          ['Pontic Design', 'Modified Ridge Lap · Sanitary · Ovate', 'Sanitary: ฟันกรามล่าง เคลียร์ >=2 mm สะอาดสุด'],
        ],
      },
      {
        title: 'Table 2.3 · RPD: Applegate 8 Rules, RPI & Major Connectors',
        overdue: false,
        headers: ['ส่วน / กฎ', 'คำตอบที่ถูกต้อง', 'เหตุผลทางชีวกลศาสตร์'],
        rows: [
          ['Applegate กฎทอง', 'จำแนก {{หลังถอนฟันตามแผน}} · Class IV {{ไม่มี Mod}}', '3rd molar ไม่ใส่แทนไม่นับ · นับจำนวนช่องว่างไม่ใช่จำนวนซี่'],
          ['RPI (Class I/II)', '{{Mesial rest}} + Distal Prox Plate + I-bar (0.01")', 'ย้ายจุดหมุนไปข้างหน้า ลดแรงบิดดึงฟันหลักไปด้าน Distal'],
          ['Max Major Connector', 'III: Palatal strap · I/II/Torus: {{A-P Strap}}', '{{U-shaped = อ่อนแอที่สุด}} ใช้เฉพาะ Torus ใหญ่ผ่าไม่ได้'],
          ['Mand Major Connector', 'FGM–FOM {{>= 8 mm -> Lingual Bar}}', '{{< 8 mm}} / Tori / Splint ฟันหน้า -> {{Lingual Plate}}'],
        ],
      },
      {
        title: 'Table 2.4 · Complete Denture: Support, VDO, PPS & Border Molding',
        overdue: false,
        headers: ['หัวข้อ', 'มาตรฐาน / กฎ', 'อาการเมื่อผิดพลาด'],
        rows: [
          ['Primary Stress-Bearing', 'บน: Ridge+Hard palate · ล่าง: {{Buccal shelf}}', 'Relief: Mental foramen, Mylohyoid ridge, Genial tubercle'],
          ['VDO Check', 'Freeway {{2–4 mm}} · "S" sound {{1–2 mm}}', 'สูงไป: เสียงคลิกเวลาพูด · ต่ำไป: {{Angular cheilitis}}'],
          ['PPS Location', 'ระหว่าง Anterior & Posterior Vibrating lines', 'อยู่ {{หน้า Fovea palatinae}} ชดเชย Polymer shrinkage'],
          ['Overextension Traps', 'Max DB -> {{Coronoid process}} · Mand L -> ลิ้นยกฐาน', 'กรอลดความยาวขอบ Flange ด้านที่รบกวน'],
        ],
      },
    ],
    traps: [
      'ใช้ HF Acid กัดผิว Monolithic Zirconia (ผิด! ไม่มี Silica ต้องใช้ Al₂O₃ + 10-MDP)',
      'จำแนก Kennedy Classification ก่อนถอนฟันตามแผน หรือเผลอนับจำนวนซี่เป็น Modification',
      'เลือก Lingual Bar เมื่อระยะ FGM–FOM < 8 mm (ต้องเปลี่ยนเป็น Lingual Plate!)',
      'เลือก U-shaped เป็นตัวเลือกแรกในเคส Torus ขนาดกลาง (ควรใช้ A-P Palatal Strap)',
    ],
  },

  operative: {
    id: 'operative',
    short: 'Operative',
    name: 'ทันตกรรมหัตถการ & ทันตวัสดุ',
    category: 'ทันตกรรมบูรณะ/หัตถการ',
    count: 174,
    tos: '11.7%',
    pPct: 52,
    imgPct: 24,
    overdueCount: 1,
    accentColor: '#2563EB',
    badge: 'Operative & Materials · 174 ข้อจริง · TOS 11.7% · P-level 52% · ค้างออก 2570: Operative-GIC-RMGIC',
    golden: [
      'RDT < 0.5 mm ปกป้อง Pulp',
      'C-Factor Class I/V = 5/1',
      'Composite ≤ 2 mm/ชั้น',
      'High-Cu กำจัด γ₂ (Sn₈Hg)',
      'ห้าม RMGIC ทับ Exposed Pulp',
      'รอ 1–2 wk หลังฟอกก่อนอุด CF',
    ],
    ifThen:
      'IF ฟันผุลึกใกล้ Pulp ไม่มีอาการปวดเอง → Selective Caries Removal (DEJ Hard) · IF เจาะ Pulp Pinpoint + เลือดหยุด <5 นาที → Direct Pulp Cap (MTA/Biodentine)',
    chains: [
      {
        title: 'Operative-GIC-RMGIC (Dual Cure vs Acid-Base)',
        overdue: true,
        steps: [
          'GIC: Acid-base (Ca²⁺ -> Al³⁺, ปล่อย F⁻)',
          'RMGIC: +HEMA + Photoinitiator (Dual-cure)',
          'อุดคอฟัน/ราก #31, 41 = RMGIC',
          'ห้ามวาง RMGIC ทับ Exposed Pulp!',
        ],
      },
      {
        title: 'Composite & High-Copper Amalgam',
        overdue: false,
        steps: [
          'Bis-GMA + Silane + CQ (468 nm LED)',
          "High-Cu (12–30% Cu) -> เกิด η' Cu₆Sn₅",
          'กำจัดเฟส γ₂ (Sn₈Hg) ที่อ่อนแอและผุกร่อน',
          'Minamata: เลี่ยงเด็ก <15y & ตั้งครรภ์',
        ],
      },
      {
        title: 'Adhesion & C-Factor (5/1)',
        overdue: false,
        steps: [
          'Total-etch (Moist!) vs Self-etch (10-MDP)',
          'Selective Enamel Etch เพิ่มแรงยึดเคลือบฟัน',
          'Class I/V C-Factor = 5/1 (เครียดสุด)',
          'Oblique Incremental Layering <= 2 mm',
        ],
      },
      {
        title: 'Selective Caries Removal & VPT',
        overdue: false,
        steps: [
          'ICDAS 1–2 -> Non-operative (F / SDF)',
          'Deep vital -> Selective to Soft (Hard DEJ)',
          'RDT < 0.5 mm -> IPC (MTA / Biodentine)',
          'Pinpoint Exposure -> DPC (MTA / Biodentine)',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 3.1 · Operative-GIC-RMGIC (ค้างออก 2570) vs Composite vs High-Cu Amalgam',
        overdue: true,
        headers: ['วัสดุ', 'ปฏิกิริยาการแข็งตัว', 'ข้อดี / ข้อห้าม', 'คำตอบข้อสอบจริง NL 2'],
        rows: [
          ['Conventional GIC', 'Acid-base ({{Ca²⁺}} -> {{Al³⁺}} 24h)', 'พันธะเคมี + ปล่อย F⁻ · ไวความชื้นแรก', 'ART, High-caries Class V, Liner'],
          ['RMGIC (ค้าง 2570)', 'Dual-cure (+ {{HEMA}} + Photoinitiator)', 'แข็ง/ทนชื้นกว่า GIC · {{ห้ามวางทับ Exposed pulp!}}', '{{#31, 41 ผุคอฟัน/ราก}} (NL2 2567 Q41)'],
          ['Resin Composite', 'Bis-GMA + Silane + {{CQ 468 nm}}', 'สวยงาม · หดตัว 1.5–3%', '#14 Nanohybrid · #15 O erosion Direct CF'],
          ['High-Cu Amalgam', "Ag₃Sn + Ag-Cu + Hg -> γ₁ + {{Cu₆Sn₅ (η')}}", '{{กำจัด γ₂ (Sn₈Hg)!}} · Non-zinc กัน H₂', 'เลี่ยงเด็ก {{<15 ปี}} & หญิงตั้งครรภ์'],
        ],
      },
      {
        title: 'Table 3.2 · Adhesive Systems & C-Factor',
        overdue: false,
        headers: ['ระบบ / ปัจจัย', 'ลักษณะสำคัญ', 'ประโยชน์ทางคลินิก'],
        rows: [
          ['4th Gen (3-step ER)', '37% H₃PO₄ (Dentin <=15s Moist) + Primer + Bond', 'Gold standard ความทนทานระยะยาว'],
          ['5th Gen (2-step ER)', 'Etch + Combined Primer/Bond', 'เป่าแห้งเกิน -> Collagen ยุบ -> {{เสียวฟันหลังอุด}}'],
          ['6th / 8th Gen Universal', 'Self-etch + {{10-MDP}} + Selective Enamel Etch', '{{เสียวฟันหลังอุดน้อยที่สุด!}}'],
          ['C-Factor (B/U)', 'IV: 0.5–1 · II: 2 · {{Class I & V: 5/1}}', 'อุดชั้นเฉียง Oblique {{<= 2 mm}} ลดแรงหดตัว'],
        ],
      },
      {
        title: 'Table 3.3 · Caries Removal, RDT & VPT',
        overdue: false,
        headers: ['สภาวะ / RDT', 'แนวทางรักษา', 'เหตุผล'],
        rows: [
          ['ICDAS 1–2', 'Fluoride varnish / SDF / Resin infiltration', 'Remineralize ได้ ไม่ต้องกรอ'],
          ['Deep Caries (Vital)', '{{Selective Removal to Soft Dentin}} (DEJ ต้อง Hard)', 'ผสานขอบสนิท กัน Pulp exposure'],
          ['RDT < 0.5 mm', 'Indirect Pulp Cap (Ca(OH)₂ / MTA / Biodentine)', 'กระตุ้น Tertiary dentin + RMGIC base'],
          ['Pinpoint Exposure', 'Direct Pulp Cap ({{MTA / Biodentine}})', 'Dentin bridge หนากว่า Ca(OH)₂'],
        ],
      },
      {
        title: 'Table 3.4 · NCCL & Tooth Bleaching Chemistry',
        overdue: false,
        headers: ['ชนิด', 'ลักษณะเด่น', 'กลไก / ข้อควรระวัง'],
        rows: [
          ['Attrition vs Abrasion', 'Facet สบเรียบ vs ร่องตัว V คอฟัน', 'ฟันชนฟัน (Bruxism) vs แปรงฟันแรง'],
          ['Erosion vs Abfraction', 'หลุมมันวาว/ด้านเพดาน vs ร่องลิ่มคมใต้เหงือก', 'กรด (GERD/โซดา) vs แรงเค้นโค้งงอคอฟัน'],
          ['Bleaching Bonding Wait', '10% CP ≈ {{3.5% H₂O₂}} · Non-vital Barrier 2 mm', 'ต้องรอ {{1–2 สัปดาห์}} หลังฟอกก่อนอุด CF!'],
        ],
      },
    ],
    traps: [
      'วาง RMGIC ทับ Exposed pulp โดยตรง (HEMA เป็นพิษ -> ใช้ MTA / Biodentine / Ca(OH)₂)',
      'กรอเนื้อฟันนิ่มเหนือพัลพ์จนทะลุทั้งที่ฟันมีชีวิต (ต้องทำ Selective Removal to Soft Dentin)',
      'จำผิดว่า High-Copper Amalgam ยังมีเฟส γ₂ (Sn₈Hg)',
      'อุด Composite ทันทีหลังฟอกสีฟันเสร็จ (ต้องรอ 1–2 สัปดาห์ให้ออกซิเจนตกค้างสลายตัว)',
    ],
  },

  pedia: {
    id: 'pedia',
    short: 'Pedia',
    name: 'ทันตกรรมสำหรับเด็ก (Pediatric)',
    category: 'ทันตกรรมสำหรับเด็ก',
    count: 262,
    tos: '11.7%',
    pPct: 34,
    imgPct: 19,
    overdueCount: 0,
    accentColor: '#0EA5E9',
    badge: 'Pediatric Dentistry · 262 ข้อจริง · TOS 11.7% · P-level 34% · TSPD 1,000 ppm + IADT 2020',
    golden: [
      '1,000 ppm (<3y ข้าวสาร)',
      'PTD = 5 mg F/kg → ส่ง ER',
      'Avulsion น้ำนม ห้าม Replant!',
      'Pulpectomy = Vitapex / ZOE',
      'E ก่อน 6 ขึ้น = Distal Shoe',
      'Ibuprofen เด็ก 10 mg/kg (Max 40)',
      'Para เด็ก 10–15 mg/kg (Max 75)',
      '8y วัดปวด NRS 0–10 · ห้าม Tramadol/Codeine <12y',
    ],
    ifThen:
      'IF เด็กกลืนฟลูออไรด์ ≥5 mg/kg → ส่ง รพ. ทันที (<5 mg/kg ดื่มนม/Ca²⁺) · IF ฟันน้ำนมปวดเอง/มีหนอง → Pulpectomy (ห้าม Pulpotomy/Hall!)',
    chains: [
      {
        title: 'TSPD Fluoride & Acute Toxicity',
        overdue: false,
        steps: [
          '1,000 ppm F ตั้งแต่ฟันซี่แรก!',
          '<3y ข้าว | 3–<6y ถั่วเขียว | >=6y เต็มแปรง',
          'PTD = 5 mg F/kg',
          '5–15 mg/kg -> ล้างท้อง + Ca²⁺ + ER',
        ],
      },
      {
        title: 'Primary Pulp Therapy & SSC',
        overdue: false,
        steps: [
          'Vital, รากปกติ -> Pulpotomy + SSC',
          'Necrosis / <1/3 Resorb -> Pulpectomy',
          'อุดด้วย Vitapex / ZOE (ห้าม GP!)',
          '>1/3 Resorb / คุกคามหน่อ -> Extract',
        ],
      },
      {
        title: 'IADT 2020 Primary Trauma',
        overdue: false,
        steps: [
          'Primary Avulsion -> ห้ามปลูกกลับ!',
          'ปลายรากเบน Labial -> Monitor',
          'ปลายรากเบน Palatal / โยก 3 -> Extract',
          "ติดเชื้อ #74 -> Turner's Tooth #34",
        ],
      },
      {
        title: 'Behavior & Space Maintainers',
        overdue: false,
        steps: [
          'เริ่ม TSD ก่อนเสมอ (ยกเลิก HOM)',
          'Papoose ต้องมี Written Consent',
          'เสีย D -> Band & Loop | E ก่อน 6 -> Distal Shoe',
          'ล่าง 2 ข้าง -> LLHA | บน 2 ข้าง -> Nance',
        ],
      },
      {
        title: 'AAPD 2026 Acute Pain & Dosing (<12y)',
        overdue: false,
        steps: [
          '1st-line: Ibuprofen 10 mg/kg (Max 40/วัน)',
          'ห้าม NSAID -> Para 10–15 mg/kg (Max 75/วัน)',
          'ห้าม <12y: Codeine / Tramadol / Aspirin',
          'วัดปวด: 8y+ NRS 0–10 | 4y+ FPS-R | <7y FLACC',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 1.1 · TSPD Fluoride, Toxicity & Behavior Guidance',
        overdue: false,
        headers: ['รายการ', 'เกณฑ์มาตรฐาน', 'ข้อควรระวัง'],
        rows: [
          ['ยาสีฟันเด็ก (TSPD)', '{{1,000 ppm F}} ตั้งแต่ซี่แรก', '<3y {{0.1 g (ข้าว)}} · 3–<6y {{0.25 g (ถั่วเขียว)}} · >=6y เต็มแปรง'],
          ['Varnish / 38% SDF', '5% NaF (22,600) · SDF (44,800 ppm)', 'SDF ย้อมดำ · ห้ามใช้หากมีอาการทางพัลพ์'],
          ['PTD (พิษเฉียบพลัน)', '{{5 mg F/kg}}', '5–15 mg/kg: อาเจียน/ล้างท้อง + นม/Ca²⁺ + ER'],
          ['Behavior Guidance', '{{Tell-Show-Do (TSD)}} อันดับแรก', 'Papoose ต้องขอ Consent · {{ยกเลิก HOM แล้ว}}'],
        ],
      },
      {
        title: 'Table 1.2 · Primary Pulp Therapy & Space Maintainers',
        overdue: false,
        headers: ['การรักษา / เครื่องมือ', 'ข้อบ่งชี้', 'วัสดุ / กฎห้าม'],
        rows: [
          ['Pulpotomy / Hall SSC', 'Vital, ห้ามเลือด <5 น. / ผุหลายด้านไม่มีอาการ', 'MTA/Biodentine/FS + {{SSC}}'],
          ['Pulpectomy', 'Necrosis / Furc RL, รากละลาย <1/3', '{{Vitapex / ZOE}} (ห้าม Gutta-percha!)'],
          ['Unilateral SM', 'เสีย D -> {{Band & Loop}} · E ก่อน 6 ขึ้น -> {{Distal Shoe}}', 'ตรวจอายุและพัฒนาการซี่ 6'],
          ['Bilateral SM', 'ล่าง -> {{LLHA}} (ฟันหน้าแท้ขึ้นแล้ว) · บน -> {{Nance}} / TPA', 'คงความยาวส่วนโค้งขากรรไกร'],
        ],
      },
      {
        title: 'Table 1.3 · IADT 2020 Primary Trauma (ข้อสอบจริง NL2 2567–2569)',
        overdue: false,
        headers: ['กรณี', 'การจัดการ', 'กลไก'],
        rows: [
          ['Primary Avulsion', '{{ห้ามปลูกกลับเด็ดขาด!}}', 'ป้องกันความเสียหายต่อหน่อฟันแท้'],
          ['Intrusion รากเบน Labial', '{{Monitor จนฟันแท้ขึ้น}} (ถ้าไม่โยกระดับ 3)', 'อายุ 6 ปี ตัวฟัน 11/21 สร้างเสร็จ & รากหนีหน่อ'],
          ['โยก 3 / ขวางสบ / ราก Palatal', '{{ถอนออกอย่างระมัดระวัง}}', 'ป้องกันสำลัก/บาดเจ็บต่อหน่อฟันแท้'],
          ["Turner's Hypoplasia (#34)", 'สาเหตุ: {{ติดเชื้อปลายรากฟันน้ำนม #74}}', 'รอยด่างขาวขุ่น/เหลืองเฉพาะที่เพียงซี่เดียว'],
        ],
      },
      {
        title: 'Table 1.4 · AAPD 2026 / ADA 2023 Pediatric Acute Pain, Dosing & Pain Scales',
        overdue: false,
        headers: ['ยา / เครื่องมือ', 'ขนาดตามน้ำหนัก & Max/วัน', 'ความเข้มข้นไทย / ข้อควรระวัง'],
        rows: [
          ['Ibuprofen (First-line)', '{{10 mg/kg}} q6–8h · Max {{40 mg/kg/วัน}}', '100 mg/5 mL: เด็ก 20 kg = {{200 mg (2 ชช.)}} · ห้าม <6 เดือน'],
          ['Paracetamol (ห้าม NSAID/เสริม)', '{{10–15 mg/kg}} q4–6h · Max {{75 mg/kg/วัน}}', '120/125/250 mg/5 mL: เด็ก 20 kg = {{200–300 mg}} (≤5 ครั้ง/วัน)'],
          ['ยาต้องห้ามเด็ก <12 ปี', '{{Codeine / Tramadol / Aspirin}}', 'Opioid กดการหายใจ (CYP2D6) · Aspirin เสี่ยง {{Reye\'s syndrome}}'],
          ['Age-Based Pain Scales', '8y+: {{NRS 0–10}} · 4y+: {{FPS-R}} · 2m–7y: {{FLACC}}', 'NRS: 1–3 เบา · 4–6 ปานกลาง · 7–10 รุนแรง (AAPD 2026 น.482)'],
        ],
      },
    ],
    traps: [
      'เลือกยาสีฟัน 500 ppm ในเด็กเล็ก (TSPD แนะนำ 1,000 ppm แต่คุมปริมาณตามวัย)',
      'ปลูกฟันน้ำนมที่หลุด (Primary Avulsion) กลับเข้าเบ้าฟัน',
      'ใช้ Gutta-percha อุดคลองรากฟันน้ำนม หรือใช้ Band & Loop เมื่อเสีย E ก่อนซี่ 6 ขึ้น',
      'จ่าย Codeine/Tramadol/Aspirin ในเด็ก <12 ปี หรือให้ Ibuprofen เกิน 10 mg/kg/ครั้ง (เช่น 3 ชช. = 300 mg ในเด็ก 20 kg)',
    ],
  },

  ortho: {
    id: 'ortho',
    short: 'Ortho',
    name: 'ทันตกรรมจัดฟัน (Orthodontics)',
    category: 'ทันตกรรมจัดฟัน',
    count: 109,
    tos: '5.7%',
    pPct: 28,
    imgPct: 26,
    overdueCount: 1,
    accentColor: '#9333EA',
    badge: 'Orthodontics · 109 ข้อจริง · TOS 5.7% · P-level 28% · ค้างออก 2570: Ortho-Craniofacial-Growth',
    golden: [
      'Leeway บน 0.9 / ล่าง 1.7 mm',
      'Thai SNA ~84–85° / ANB 3–4°',
      'Intrusion 10–20 g',
      'Bodily 70–120 g',
      'หยุดโต: Width → Length → Height',
      'Serial Ext: C → D → 4',
    ],
    ifThen:
      'IF Skeletal Class III ในวัยรุ่น → รอหยุดโตเต็มที่ก่อนผ่าตัดขากรรไกร · IF ฟันบิดหมุนรุนแรง → CSF (Fiberotomy) หลังจัดเสร็จ',
    chains: [
      {
        title: 'Ortho-Craniofacial-Growth',
        overdue: true,
        steps: [
          'Cleft Lip: Maxillary + Medial Nasal Process',
          'Scammon: Neural 6y | Lymph 12y | Mand ช้าสุด',
          'หยุดโต: Width -> Length -> Height',
          'Hand-Wrist / CVM (CS3–CS4)',
        ],
      },
      {
        title: 'Thai Ceph Norms & Class',
        overdue: false,
        steps: [
          'SNA 84–85° | SNB 81°',
          'ANB ปกติไทย = 3–4° (Caucasian 2°)',
          'ANB >4–5° = Skeletal II',
          'Adult Severe -> Orthognathic Surgery',
        ],
      },
      {
        title: 'Mixed Dentition & Space',
        overdue: false,
        steps: [
          'Leeway: Max 0.9 / Mand 1.7 mm ข้าง',
          'Ugly Duckling 7–11y -> หายเอง!',
          'Serial Ext: C -> D -> 4',
          'Post Crossbite + Shift -> Expand',
        ],
      },
      {
        title: 'Biomechanics & CSF Retention',
        overdue: false,
        steps: [
          'Intrusion 10–20g | Tip 35–60g | Bodily 70–120g',
          'แรงเบา -> Frontal Resorption',
          'แรงหนัก -> Hyalinization + Undermining',
          'Rotation Relapse -> CSF Fiberotomy',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 2.1 · Ortho-Craniofacial-Growth (ค้างออก 2570)',
        overdue: true,
        headers: ['หัวข้อ', 'คำตอบที่ถูกต้อง', 'บริบทข้อสอบจริง NL 2'],
        rows: [
          ['Unilateral Cleft Lip', 'Maxillary + {{Medial nasal process}}', 'ล้มเหลว wk 5–6 (NL2 2567 Q2)'],
          ['Scammon & Cessation', 'หยุดโต: {{Width -> Length -> Height}}', 'Mandible (General curve) โตช้าสุด'],
          ['Skeletal Maturity', '{{Hand and wrist}} / {{CVM (CS3–CS4)}}', 'Ulnar sesamoid = เริ่ม Pubertal spurt (NL2 2568 Q19)'],
          ['Etiology & Adult Cleft', 'Retrognathic Class II ไม่มีนิสัย = {{พันธุกรรม}}', 'หยุดโตแล้ว -> Ortho + {{Orthognathic Surgery}}'],
        ],
      },
      {
        title: 'Table 2.2 · Thai Ceph Norms & Mixed Dentition',
        overdue: false,
        headers: ['ดัชนี / ภาวะ', 'ค่ามาตรฐาน / ลำดับ', 'การจัดการ'],
        rows: [
          ['Thai Ceph Norms', 'SNA {{84–85°}} · SNB {{81°}} · ANB {{3–4°}}', 'ไทยนูนกว่า Caucasian (82/80/2°) เล็กน้อย'],
          ['Leeway Space (Nance)', 'Max {{0.9 mm}}/ข้าง · Mand {{1.7 mm}}/ข้าง', 'รองรับ Late mesial shift ซี่ 6 ล่าง'],
          ['Ugly Duckling (7–11y)', 'เขี้ยวแท้ดันรากฟันตัดข้าง -> ช่องว่างกลาง', '{{ห้ามรีบปิด!}} รอเขี้ยวขึ้นจะหายเอง'],
          ['Serial Extraction', 'ลำดับ: {{C -> D -> 4}}', 'Crowding รุนแรง >=7–10 mm ใน Class I'],
        ],
      },
      {
        title: 'Table 2.3 · Biomechanics, Force Levels & Retention',
        overdue: false,
        headers: ['การเคลื่อน / กลไก', 'ค่าแรง / ทฤษฎี', 'ผลข้างเคียง / การป้องกัน'],
        rows: [
          ['Optimal Force', 'Intrusion {{10–20 g}} · Tip {{35–60 g}} · Bodily {{70–120 g}}', 'ผ่าน Center of Resistance = Bodily (M/F ~10:1)'],
          ['Pressure–Tension', 'เบา -> Frontal · หนัก -> {{Hyalinization}}', 'แรงหนักเกิด Undermining resorption & Root resorption'],
          ['Rotation Relapse', 'Supracrestal fibers คืนสภาพช้าสุด (>6–12 ด.)', 'ป้องกันด้วย {{CSF}} + Fixed lingual retainer'],
        ],
      },
    ],
    traps: [
      'สลับ Lateral nasal process แทน Medial nasal process ใน Unilateral cleft lip',
      'ใช้แรงหนักใน Intrusion (ต้องเบาที่สุด 10–20 g)',
      'ดึงปิดช่องว่างกลางเด็ก 8–9 ปีในระยะ Ugly Duckling',
    ],
  },

  tmd: {
    id: 'tmd',
    short: 'TMD',
    name: 'บดเคี้ยว · อาการปวด · ยา (TMD & Drugs)',
    category: 'ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า',
    count: 106,
    tos: '5.0%',
    pPct: 71,
    imgPct: 20,
    overdueCount: 0,
    accentColor: '#0891B2',
    badge: 'TMD, Orofacial Pain & Analgesics/Antibiotics · 106 ข้อจริง · TOS 5.0% · P-level 71%',
    golden: [
      'Myalgia Stretch +≥5 mm',
      'Hinge 20–25 / Trans 40–55 mm',
      'TN: Carbamazepine + HLA-B*1502',
      'DDwoR < 35–40 mm Deflection',
      'Paracetamol ตับ ≤ 2 g/วัน',
    ],
    ifThen:
      'IF ปวดไฟฟ้าช็อตไม่กี่วินาทีตาม CN V2/V3 → Trigeminal Neuralgia (ส่งตรวจ HLA-B*1502 ก่อนให้ Carbamazepine) · IF ฟัน/ฟิล์มปกติแต่ปวดกราม → ตรวจ TMJ/กล้ามเนื้อก่อนถอน!',
    chains: [
      {
        title: 'DC-TMD Differential',
        overdue: false,
        steps: [
          'Myalgia: +>=5 mm Stretch & Referred Pain',
          'DDwR: Reciprocal Click + Deviation (S)',
          'DDwoR: เสียงหาย + Deflection (Locked)',
          'OA: Crepitus / CBCT Osteophyte',
        ],
      },
      {
        title: 'Classical Trigeminal Neuralgia',
        overdue: false,
        steps: [
          'Neurovascular Compression (CN V)',
          'ปวดไฟฟ้าช็อต <=2 นาที + Trigger Zone',
          '1st-line: Carbamazepine',
          'ไทยต้องตรวจ HLA-B*1502 (SJS/TEN)!',
        ],
      },
      {
        title: 'Reversible TMD First-Line',
        overdue: false,
        steps: [
          'ตรวจ TMJ/กล้ามเนื้อก่อนถอนฟันเสมอ!',
          'ประคบอุ่น (Moist Heat) + Bilateral Chewing',
          'DDwoR -> Jaw Stretching Exercises',
          'Full-coverage Stabilization Splint',
        ],
      },
      {
        title: 'Analgesics & Antibiotics — AAPD 2026 / ADA 2024',
        overdue: false,
        steps: [
          '1st-line ปวดอักเสบ: Ibuprofen (เด็ก 10 mg/kg | ผู้ใหญ่ 400 mg)',
          '6 ข้อห้าม COX-1/MTX/Steroid -> Paracetamol',
          'COX-2 เลี่ยงใน CV / Recent MI / HTN คุมไม่ได้',
          'Amox +/- Metro · AHA 2021: ตัด Clindamycin!',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 3.1 · DC-TMD Diagnosis & Management (NL2 2569)',
        overdue: false,
        headers: ['ภาวะ', 'ลักษณะเด่น / การอ้าปาก', 'การรักษา (Reversible)'],
        rows: [
          ['Myalgia / Referred Pain', 'ตื้อตอนตื่น · Stretch เพิ่ม {{>= 5 mm}} · ฟิล์มปกติ!', '{{TMJ/Muscle exam}} ก่อนถอน · ประคบอุ่น + เคี้ยว 2 ข้าง'],
          ['DDwR', '{{Reciprocal click}} · S-shaped {{Deviation}}', 'ดูแลตนเอง + ติดตาม'],
          ['DDwoR (Closed Lock)', 'เคยคลิกแล้ว {{หายไป}} · {{Ipsilateral Deflection}}', 'เหตุนำ: {{ผ่าฟันคุด}} · {{Jaw stretching}} + Splint'],
          ['Degenerative (OA)', '{{Crepitus}} (เสียงกระดาษทราย)', 'CBCT พบ Flattening / Osteophyte'],
        ],
      },
      {
        title: 'Table 3.2 · Neuropathic & Non-Odontogenic Pain',
        overdue: false,
        headers: ['โรค', 'สาเหตุ / อาการเด่น', 'การรักษา & กฎไทย'],
        rows: [
          ['Trigeminal Neuralgia', '{{Neurovascular compression}} · ช็อต <=2 น.', '{{Carbamazepine}} + ตรวจ {{HLA-B*1502}}!'],
          ['Glossopharyngeal N.', 'แปล๊บโคนลิ้น/ทอนซิล กระตุ้นจากการกลืน', 'Carbamazepine (+ HLA-B*1502)'],
          ['Giant Cell Arteritis', 'อายุ >50 · Jaw claudication · ESR/CRP สูง', '{{Systemic Steroid ด่วน}} กันตาบอด'],
        ],
      },
      {
        title: 'Table 3.3 · Dental Analgesics & Antibiotics Matrix (AAPD 2026 / ADA 2023–2024)',
        overdue: false,
        headers: ['กลุ่ม / ยา', 'กลไก & ขนาด (เด็ก / ผู้ใหญ่)', 'ข้อห้าม / ข้อควรระวัง'],
        rows: [
          ['Ibuprofen (First-line)', 'COX-1/2 ที่แผล (1–3d หลังอาหารคุ้มกว่า) · เด็ก {{10 mg/kg}} (Max 40) · ผู้ใหญ่ {{400 mg}} (± Para)', '6 ข้อห้าม: GI ulcer, Bleeding/Warfarin/ไข้เลือดออก, CKD, {{ตั้งครรภ์ T3}}, Asthma, {{Naproxen+MTX/Steroid}}'],
          ['Paracetamol', 'CNS COX (ต้านอักเสบต่ำ) · เด็ก {{10–15 mg/kg}} (Max 75) · ผู้ใหญ่ {{500–1,000 mg}} Max {{4 g/วัน}} (ตับ {{<= 2 g}})', 'ปลอดภัยสุดเมื่อมี 1 ใน 6 ข้อห้าม NSAIDs (ตั้งครรภ์, CKD, GI ulcer, Hemophilia, RA กิน MTX)'],
          ['Selective COX-2', 'Celecoxib / Etoricoxib (ลด GI ulcer จาก COX-1)', 'ใช้เมื่อ GI ulcer ไม่มี Para · เลี่ยงใน {{CV disease / MI / Stroke / HTN}}'],
          ['กฎ 4 ขั้นห้องสอบ NL 2', '1) สแกน 6 ข้อห้าม · 2) เช็กรูปแบบ/ขนาดยา · 3) ปกติ→{{Ibuprofen}} · 4) ตัด {{Codeine/Tramadol/Aspirin <12y}}', 'ระวัง AAPD 2026 น.484: NSAID + Corticosteroid เสี่ยง GI bleeding ไม่เพิ่มฤทธิ์แก้ปวด'],
          ['Amox / Metro / AHA', 'Amox 500 q8h · Metro 400 q8h (งดเหล้า!)', 'AHA 2021 IE: ใช้ {{Azith/Clarith 500 mg}} (ไม่ใช้ Clinda)'],
        ],
      },
    ],
    traps: [
      'ถอนฟันหรือทำ RCT ในผู้ป่วย Myofascial Referred Pain หรือ Trigeminal Neuralgia ที่ฟันปกติ',
      'จ่าย Carbamazepine โดยไม่ส่งตรวจยีน HLA-B*1502 ในคนไทย (เสี่ยง SJS/TEN)',
      'จ่าย Clindamycin เป็น AHA 2021 IE Prophylaxis หรือจ่ายยาฆ่าเชื้อใน Pulpitis ที่ไม่มีอาการระบบ',
      'จ่าย NSAIDs ซ้ำในผู้ป่วยที่กิน Naproxen + Methotrexate อยู่แล้ว หรือจ่ายร่วมกับ Corticosteroid (AAPD 2026 เตือนเสี่ยง GI bleeding โดยไม่เพิ่มฤทธิ์แก้ปวด)',
    ],
  },

  community: {
    id: 'community',
    short: 'Community',
    name: 'ทันตกรรมชุมชน & ชีวสถิติ',
    category: 'ทันตกรรมชุมชน',
    count: 149,
    tos: '8.3%',
    pPct: 10,
    imgPct: 7,
    overdueCount: 2,
    accentColor: '#16A34A',
    badge: 'Community Dentistry & Biostats · 149 ข้อจริง · TOS 8.3% · ค้างออก 2570 จำนวน 2 หัวข้อ!',
    golden: [
      'CPI แถบดำ 3.5–5.5 mm',
      'F น้ำบริโภคไทย ≤ 0.7 ppm',
      'ประกันสังคม 900 บาท/ปี',
      'สูตรแปรงฟัน 2-2-2',
      '95% CI คร่อม 1.0 = NS',
      'D = Dentinal Caries',
    ],
    ifThen:
      'IF โรคหายาก → Case-Control (Odds Ratio) · IF คัดกรองโรคไม่ให้หลุด → Sensitivity สูง [TP/(TP+FN)]',
    chains: [
      {
        title: 'Ottawa 5, AEM, Nutbeam & Rose',
        overdue: false,
        steps: [
          'Ottawa 5 + AEM (Advocate/Enable/Mediate)',
          'Nutbeam: Intermediate = พฤติกรรม/สิ่งแวดล้อม',
          'Rose: Population vs High-Risk Strategy',
          'Common Risk Factor Approach',
        ],
      },
      {
        title: 'Community-Epidemiological-Indices',
        overdue: true,
        steps: [
          'DMFT: D = Dentinal Caries (ไม่นับ White spot)',
          'เทียบข้ามกลุ่มต้อง Age-Stratified!',
          'WHO CPI Probe: 3.5–5.5 mm (0–4)',
          'พระสงฆ์ผุสูง = ความถี่น้ำปานะหวาน',
        ],
      },
      {
        title: 'Biostats & Study Designs',
        overdue: false,
        steps: [
          'Sens (SnNOut -> Screening)',
          'Spec (SpPIn -> Confirm)',
          'RCT > Cohort (RR) > Case-Ctrl (OR) > Cross-Sec',
          '95% CI คร่อม 1.0 = No Sig (p >= 0.05)',
        ],
      },
      {
        title: 'Community-Health-Systems-Insurance',
        overdue: true,
        steps: [
          'UCS: อุด ราก ถอน + ไม่ลดป้องกันเด็ก!',
          'SSS: 900 บาท/ปี (ฟันเทียมแยก 5 ปี)',
          'เก็บข้อมูลสิทธิ: สัมภาษณ์ + สถานพยาบาล',
          'น้ำดื่ม F <= 0.7 ppm | สูตร 2-2-2',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 4.1 · Health Promotion Models (Ottawa, Nutbeam, Rose)',
        overdue: false,
        headers: ['โมเดล', 'แก่นสำคัญ', 'ตัวอย่างข้อสอบ NL 2'],
        rows: [
          ['Ottawa Charter (5)', 'Policy · Environment · Community · Skill · Reorient', 'ภาษีน้ำตาล = Healthy public policy'],
          ['Nutbeam (1998)', '{{Intermediate Outcome}} = พฤติกรรม/สิ่งแวดล้อม', '{{ประเมินพฤติกรรมการถวายอาหาร}}แก่พระสงฆ์'],
          ['Rose Strategy', 'Population (ทั้งกราฟ) vs High-Risk (กลุ่มหาง)', 'ฟลูออไรด์น้ำ (Pop) · Sealant/SDF (High-risk)'],
        ],
      },
      {
        title: 'Table 4.2 · Community-Epidemiological-Indices (ค้างออก 2570) & Biostats',
        overdue: true,
        headers: ['ดัชนี / สถิติ', 'นิยาม / เกณฑ์', 'กับดัก & การตีความ'],
        rows: [
          ['WHO DMFT (D)', '{{Dentinal caries}} (เป็นรู/พื้นนิ่ม)', 'เทียบพระสงฆ์กับชาติ -> {{จำแนกตามอายุ}}'],
          ['WHO CPI Probe', 'แถบดำ {{3.5–5.5 mm}} · 0 ปกติ, 1 เลือด, 2 หินน้ำลาย', '3: ร่อง 4–5 mm · 4: ร่อง {{>= 6 mm (จมมิด)}}'],
          ['Sens vs Spec', 'Sn: {{Screening}} · Sp: {{Confirm}}', 'PPV เพิ่มเมื่อ Prevalence สูงขึ้น'],
          ['Study & 95% CI', 'Cohort={{RR}} · Case-Control={{OR}}', '95% CI คร่อม {{1.0}} = ไม่มีนัยสำคัญทางสถิติ'],
        ],
      },
      {
        title: 'Table 4.3 · Community-Health-Systems-Insurance (ค้างออก 2570)',
        overdue: true,
        headers: ['กองทุน / มาตรการ', 'สิทธิ & หลักการ', 'แนวทางปฏิบัติ'],
        rows: [
          ['UCS (บัตรทอง)', '{{อุดฟัน รักษาราก ถอนฟัน}} + ป้องกัน', '{{ห้ามลดโครงการเด็ก}} เมื่อโรคเริ่มลดลง!'],
          ['SSS (ประกันสังคม)', 'วงเงิน {{900 บาท/ปี}}', 'ฟันเทียมอะคริลิกแยกทุก 5 ปี'],
          ['เก็บข้อมูลสิทธิ', '{{สัมภาษณ์ + สอบถามสถานพยาบาล}}', 'CSMBS เบิกตรงสถานพยาบาลรัฐ'],
          ['F น้ำ & สูตร 2-2-2', 'น้ำไทย {{<= 0.7 ppm}}', 'แปรง 2 ครั้ง · นาน 2 นาที · งด 2 ชม.'],
        ],
      },
    ],
    traps: [
      'นับ Enamel white spot เป็น D ในดัชนี WHO DMFT (ต้องนับ Dentinal caries!)',
      'เปรียบเทียบ DMFT ระหว่างสองกลุ่มโดยไม่จำแนกตามช่วงอายุ (Age-stratified)',
      'เสนอให้ลดโครงการป้องกันฟันผุในวัยเด็กเมื่ออัตราโรคเริ่มลดลง',
    ],
  },

  law: {
    id: 'law',
    short: 'Law',
    name: 'กฎหมายและจรรยาบรรณวิชาชีพ',
    category: 'กฎหมายและจรรยาบรรณ',
    count: 151,
    tos: '9.1%',
    pPct: 30,
    imgPct: 0,
    overdueCount: 0,
    accentColor: '#9A3412',
    badge: 'Dental Law & Ethics · 151 ข้อจริง · TOS 9.1% · CDE 100/80/200 + Informed Consent + PDPA',
    golden: [
      'CDE 100 หน่วย / 5 ปี',
      'เตือนปีที่ 4 หาก < 80 หน่วย',
      'ขาดเกิน 1 ปี → 200 หน่วย',
      'ม.50: จำคุก ≤3y / ปรับ ≤30k',
      'อายุความละเมิด ม.420 = 1 ปี',
    ],
    ifThen:
      'IF เกินขีดความสามารถ → ส่งต่อตาม ม.24 · IF ใบอนุญาตหมดอายุ >1 ปี → แสดง CDE ≥200 หน่วย',
    chains: [
      {
        title: 'พ.ร.บ. วิชาชีพ 2537/2559 & CDE 2560',
        overdue: false,
        steps: [
          'ม.50 หมอเถื่อน: <=3 ปี / <=30,000 บาท',
          'CDE: 100 หน่วย / 5 ปี',
          'ปี 4 ได้ <80 -> หนังสือเตือน',
          'ขาด >1 ปี -> ชดเชย 200 หน่วย',
        ],
      },
      {
        title: 'จรรยาบรรณ & สิทธิผู้ป่วย 4 ข้อ',
        overdue: false,
        steps: [
          'จรรยาบรรณ 5 หมวด (ม.24 ส่งต่อ)',
          'Informed Consent = Autonomy',
          'ไม่ขอ Consent ผิดแม้รักษาสำเร็จ!',
          'ฉุกเฉินช่วยก่อนไม่เกี่ยงฐานะ',
        ],
      },
      {
        title: 'พ.ร.บ. สถานพยาบาล 2541',
        overdue: false,
        steps: [
          'แยกผู้รับอนุญาต vs ผู้ดำเนินการ',
          'แสดงใบอนุญาต/ชื่อ/อัตราค่ารักษา',
          'ช่วยฉุกเฉินพ้นขีดอันตรายก่อนส่งต่อ',
          'โฆษณาคลินิกต้องขออนุญาต สบส.',
        ],
      },
      {
        title: 'ป.พ.พ. ม.420 & PDPA ม.26',
        overdue: false,
        steps: [
          'ม.420 ละเมิด: อายุความ 1 ปี (max 10y)',
          'ป.อ. 291/300/390 ประมาทอาญา',
          'รูปเคส/ฟิล์ม = Sensitive Data (PDPA)',
          'โพสต์ระบุตัวตนได้ -> Explicit Consent',
        ],
      },
    ],
    tables: [
      {
        title: 'Table 5.1 · พ.ร.บ. วิชาชีพ 2537/2559 & ข้อบังคับ CDE 2560',
        overdue: false,
        headers: ['มาตรา / ข้อบังคับ', 'ตัวเลข / โทษ', 'รายละเอียด'],
        rows: [
          ['ม.28 / ม.50 (หมอเถื่อน)', 'จำคุก {{<= 3 ปี}} / ปรับ {{<= 30,000 บ.}}', 'ประกอบวิชาชีพโดยไม่มีใบอนุญาต'],
          ['ม.29 / ม.51 (แอบอ้าง)', 'จำคุก <= 1 ปี / ปรับ <= 10,000 บ.', 'แสดงตนเป็นผู้ประกอบวิชาชีพ'],
          ['โทษจรรยาบรรณ 4 ระดับ', 'ตักเตือน -> ภาคทัณฑ์ -> พัก {{<= 2 ปี}} -> เพิกถอน', 'เพิกถอนแล้วขอใหม่ได้เมื่อพ้น 2 ปี'],
          ['CDE พ.ศ. 2560', '{{100 หน่วย/5 ปี}} · เตือนปี 4 {{< 80}}', 'ประกาศ 3 เดือน · ขาด >1 ปี {{200 หน่วย}}'],
        ],
      },
      {
        title: 'Table 5.2 · จรรยาบรรณ 5 หมวด, สิทธิผู้ป่วย & Bioethics',
        overdue: false,
        headers: ['กรอบ', 'หลักการสำคัญ', 'จุดออกสอบ'],
        rows: [
          ['จรรยาบรรณ 5 หมวด', 'ทั่วไป · โฆษณา · วิชาชีพ ({{ม.24 ส่งต่อ}}) · ร่วมวิชาชีพ · ร่วมงาน', 'ห้ามโอ้อวด/รับรองผล/ลดแลกแจกแถมเกินควร'],
          ['Informed Consent', 'สิทธิผู้ป่วย & {{Autonomy}}', '{{ผิดทันทีแม้รักษาสำเร็จไม่มีความเสียหาย!}}'],
          ['ความลับผู้ป่วย', 'เปิดเผยได้เฉพาะความยินยอม/กฎหมาย/ศาล', 'ช่วยฉุกเฉินทันทีโดยไม่เลือกปฏิบัติ'],
        ],
      },
      {
        title: 'Table 5.3 · พ.ร.บ. สถานพยาบาล 2541, ป.พ.พ. ม.420 & PDPA',
        overdue: false,
        headers: ['กฎหมาย', 'สาระสำคัญ', 'อายุความ / ข้อปฏิบัติ'],
        rows: [
          ['สถานพยาบาล 2541', 'ผู้รับอนุญาต vs {{ผู้ดำเนินการ}}', 'ช่วยฉุกเฉินพ้นอันตรายก่อนส่งต่อ + ขออนุญาตโฆษณา สบส.'],
          ['ป.พ.พ. ม.420 (แพ่ง)', 'ละเมิด (จงใจ/ประมาทเลินเล่อ)', 'อายุความ {{1 ปี}} นับแต่รู้เหตุ/ผู้ทำ (ไม่เกิน 10 ปี)'],
          ['PDPA 2562 (ม.26)', 'ประวัติ/ภาพคลินิก/ฟิล์ม = {{Sensitive Data}}', 'โพสต์ระบุตัวตนได้ -> ต้องขอ {{Explicit Consent}}'],
        ],
      },
    ],
    traps: [
      'คิดว่าไม่ขอ Informed Consent ไม่ผิดหากผลการรักษาดีและไม่มีความเสียหาย',
      'สลับตัวเลข CDE 2560: 100 (5 ปี) · 80 (เตือนปี 4) · 200 (ขาดเกิน 1 ปี)',
      'โพสต์ภาพเคส/ฟิล์มที่ระบุตัวตนผู้ป่วยได้โดยไม่ขอ Explicit Consent ตาม PDPA ม.26',
    ],
  },
};

export const CROSS_SPECIALTY_BRIDGES = [
  {
    id: 'endo-perio',
    title: 'Endo ↔ Perio',
    specs: ['endo', 'perio'],
    summary: 'Endo-Perio lesions, VRF J-shaped RL & ข้อยกเว้น Non-Perio CAL',
    examCue: 'ร่องลึกแคบเฉพาะด้าน + J-shaped RL → VRF (ถอน) · Sinus tract ทางขอบเหงือกไม่ใช่ Periodontitis',
  },
  {
    id: 'perio-prostho',
    title: 'Perio ↔ Prostho',
    specs: ['perio', 'prostho'],
    summary: 'Biologic Width 2.04 mm (Margin→Crest ≥3 mm), Crown Lengthening & Lingual Plate Splint',
    examCue: '44 stems ร่วม · ประเมิน TAP 2025 ก่อนใส่ครอบ/RPD และเว้นขอบครอบ ≥3 mm จากสันกระดูก',
  },
  {
    id: 'endo-operative',
    title: 'Endo ↔ Operative',
    specs: ['endo', 'operative'],
    summary: 'Selective Caries Removal (RDT <0.5 mm), VPT & Walking Bleach Barrier 2 mm',
    examCue: '33 stems ร่วม · ฟันผุลึกฟันมีชีวิตเก็บ Soft dentin ด้านใน (DEJ Hard) และห้ามวาง RMGIC ทับ Exposed Pulp',
  },
  {
    id: 'oralmed-omfs',
    title: 'Oral Med ↔ OMFS',
    specs: ['oralmed', 'omfs'],
    summary: 'Warfarin INR ≤3.5, AHA 2021 IE (งด Clindamycin), MRONJ >8 wk & Medical Emergencies',
    examCue: '57 stems ร่วม · โรคประจำตัวส่งต่อถอนฟัน/Biopsy/MRONJ · แพ้ PCN ใช้ Azithromycin 500 mg',
  },
  {
    id: 'pedia-ortho',
    title: 'Pedia ↔ Ortho',
    specs: ['pedia', 'ortho'],
    summary: "Turner's Tooth (#74→#34), Leeway Space (0.9/1.7 mm), Ugly Duckling & Serial Ext (C→D→4)",
    examCue: '26 stems ร่วม (2.51×) · เด็กชุดฟันผสม: Space Maintainer, Ugly Duckling หายเอง & ห้าม Replant น้ำนม',
  },
  {
    id: 'tmd-endo-omfs',
    title: 'TMD ↔ Endo / OMFS',
    specs: ['tmd', 'endo', 'omfs'],
    summary: 'Myofascial Referred Pain rule-out, ผ่าฟันคุด → DDwoR Closed Lock & TN (HLA-B*1502)',
    examCue: 'ฟัน/ฟิล์มปกติแต่ปวดกราม → ตรวจ TMJ/กล้ามเนื้อก่อนถอน/RCT · Carbamazepine ต้องคัดกรอง HLA-B*1502',
  },
  {
    id: 'community-pedia',
    title: 'Community ↔ Pedia',
    specs: ['community', 'pedia'],
    summary: 'TSPD 1,000 ppm Fluoride, WHO DMFT (D=Dentinal) & ความต่อเนื่องโครงการป้องกันวัยเด็ก',
    examCue: 'เทียบ DMFT ข้ามกลุ่มต้อง Age-Stratified · ห้ามลดโครงการส่งเสริมป้องกันเด็กเมื่อโรคเริ่มลดลง',
  },
  {
    id: 'law-all',
    title: 'Law ↔ ทุกสาขาคลินิก',
    specs: ['law', 'omfs', 'tmd', 'community'],
    summary: 'Informed Consent (Autonomy), ม.24 ส่งต่อ, CDE 100/80/200, สิทธิ 3 กองทุน & PDPA ม.26',
    examCue: 'ไม่ขอ Consent ผิดทันทีแม้ไม่เกิดความเสียหาย · โพสต์ภาพเคสระบุตัวตนต้องขอ Explicit Consent',
  },
];
