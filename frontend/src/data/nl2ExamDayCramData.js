// NL 2 Exam-Day 60-Minute Survival Pack Dataset
// Grounded in 7-year real NL 2 exam bank (2563–2569 · 2,083 real questions)
// Includes: 12-step 60-min checklist, 50 Golden Numbers, 24 Clones + 13 Overdue 2570,
// 3 Head-to-Head Duels, High-Lift Cue→Answer rules, Top 10 Traps, 10s Image Decoder, and 15-Q Quiz.

export const EXAM_DAY_CHECKLIST = [
  { id: 'c1', min: '0–5 น.', title: 'AAE Pulp & Periapical Dx + Danger Zone MB (Distal) + Walking Bleach 2 mm' },
  { id: 'c2', min: '5–10 น.', title: 'แผลเรื้อรัง >2 wk → Incisional Biopsy · DIF (PV/MMP/OLP) · PCOD (EPT+ ห้าม RCT)' },
  { id: 'c3', min: '10–15 น.', title: "ฟันกรามน้ำนมปวดเอง → Pulpectomy (Vitapex/ZOE) · ห้าม Replant น้ำนม · Turner's (#74→#34)" },
  { id: 'c4', min: '15–20 น.', title: 'ยาชาหลอดไทย 1.8 mL = 36 mg Lido / 72 mg Articaine (ห้าม <4y) · Cardiac Epi ≤ 2 หลอด' },
  { id: 'c5', min: '20–25 น.', title: 'MRONJ >8 wk · OAC (<2 / 2–6 / >6 mm + 2 wk) · Ludwig คุม Airway ก่อน · Trauma Condyle 2 ข้าง' },
  { id: 'c6', min: '25–30 น.', title: 'Emergency 4 ภาวะ: Anaphylaxis Epi IM · Syncope · Hypoglycemia · Hyperventilation (ห้าม O₂!)' },
  { id: 'c7', min: '30–35 น.', title: 'AAP 2018 + TAP 2025 (DM≥7%/สูบ≥10 Q→U) · Biologic Width 2.04/≥3 · Cairo RT1/CTG vs FGG' },
  { id: 'c8', min: '35–40 น.', title: 'Kennedy หลังถอนฟัน (Applegate) · FGM–FOM ≥8 mm Bar vs <8 Plate · Zirconia Al₂O₃ + 10-MDP' },
  { id: 'c9', min: '40–45 น.', title: 'ICDAS 2/3/5/6 · Selective Removal (DEJ Hard) · RMGIC (#31,41 ห้ามทับ Pulp!) · C-Factor 5/1' },
  { id: 'c10', min: '45–50 น.', title: 'Ortho Growth (Cleft, Hand-Wrist/CVM, Thai ANB 3–4°, Leeway 0.9/1.7, Intrusion 10–20g)' },
  { id: 'c11', min: '50–55 น.', title: 'TMD (Myalgia +≥5mm, DDwoR Lock, TN Carbamazepine + HLA-B*1502) · ยาแก้ปวด AAPD 2026/ADA 2024 (เด็ก Ibu 10 / Para 10–15 mg/kg)' },
  { id: 'c12', min: '55–60 น.', title: 'Community (DMFT D=Dentinal, CPI 3.5–5.5, 95% CI 1.0, SSS 900฿) · Law (CDE 100/80/200, ม.50, Consent)' },
];

export const EXAM_DAY_GOLDEN_GROUPS = [
  {
    group: 'A. ยาชา · ฉุกเฉิน · โรคระบบ & ยา',
    items: [
      ['หลอดยาชาไทย (2% Lido)', '{{1.8 mL = 36 mg}} · เด็ก 20 kg = {{2 หลอด}}'],
      ['4% Articaine / 3% Mepi', 'Articaine {{72 mg}} (ห้าม <4y) · Mepi {{54 mg}}'],
      ['Cardiac Epinephrine', 'สูงสุด {{≤ 0.04 mg (2 หลอด)}} · ASA I–II: 0.2 mg'],
      ['Anaphylaxis First-line', '{{Epi 0.3–0.5 mg IM (1:1,000)}} ต้นขา'],
      ['MRONJ (AAOMS 2022)', 'กระดูกโผล่ {{> 8 สัปดาห์}} + ไม่เคยฉายแสง'],
      ['OAC (ทะลุไซนัส)', '<2 หายเอง · 2–6 Gelfoam · {{>6 mm Flap}} + 2 wk'],
      ['Warfarin / Plt / BP / DM', '{{INR ≤ 3.5}} ห้ามหยุด · Plt ≥50k · BP ≥180/110 · HbA1c ≤8%'],
      ['AHA 2021 IE Prophylaxis', 'Amox 2g · แพ้ใช้ {{Azithromycin 500 mg}} (งด Clinda!)'],
      ['Carbamazepine / TN Gene', 'ตรวจยีน {{HLA-B*1502}} ก่อนจ่ายในคนไทย (กัน SJS/TEN) · ถ้าบวก→{{Gabapentin}}'],
      ['ยาแก้ปวดเด็ก (<12y · AAPD 2026)', '1st-line {{Ibuprofen 10 mg/kg}} q6–8h (Max {{40 mg/kg/วัน}}) · ห้าม NSAID→{{Para 10–15 mg/kg}} q4–6h (Max {{75 mg/kg/วัน}})'],
      ['ยาแก้ปวดผู้ใหญ่ (ADA 2024)', '1st-line {{Ibuprofen 400 mg}} q4–6h (± {{Para 500–1,000 mg}} เหนือกว่า Opioid) · Para Max 4g (ตับ {{≤ 2g}})'],
      ['ห้ามเด็ก <12y & วัดปวด 8 ขวบ', 'ห้าม {{Codeine / Tramadol}} (CYP2D6) & {{Aspirin}} (Reye\'s) · เด็ก 8y วัดปวด {{NRS 0–10}} (4y+ FPS-R)'],
    ],
  },
  {
    group: 'B. Endo & Operative',
    items: [
      ['Working Length / MAF', 'WL สั้นกว่า Apex {{0.5–1.0 mm}} · MAF {{≥ 3 sizes}}'],
      ['Open Apex / Bleach', 'MTA Plug {{4–5 mm}} · Walking bleach barrier {{2 mm CEJ}}'],
      ['MB Root Danger Zone', '{{ด้าน Distal}} (บาง 0.7–1.2 mm) · Mesial = Safety'],
      ['Deep Caries / RDT', 'RDT {{< 0.5 mm}} → IPC · DEJ ต้อง {{Hard dentin}}'],
      ['C-Factor / Layering', 'Class I & V = {{5/1}} · Oblique {{≤ 2 mm}}'],
      ['Bleaching / Amalgam', 'รอ {{1–2 wk}} หลังฟอกก่อนอุด CF · Amalgam เลี่ยง {{<15y}}'],
    ],
  },
  {
    group: 'C. Perio & Prostho',
    items: [
      ['AAP 2018 Stage/Grade', 'III: CAL≥5 · IV: {{Loss≥5 / <20 ซี่}} · Grade C: {{>1.0 / ≥10 มวน / ≥7%}}'],
      ['TAP 2025 Prognosis', 'DM≥7% / สูบ≥10 → {{Questionable เป็น Unfavorable}}'],
      ['Biologic Width / Gracey', '{{2.04 mm}} (Crest ≥3 mm) · Gracey {{11/12 M · 13/14 D}}'],
      ['Ferrule / Apical GP Seal', 'Ferrule {{1.5–2.0 mm}} · GP Seal {{4–5 mm}}'],
      ['Mand RPD Connector', 'FGM–FOM {{≥ 8 mm Bar}} vs {{< 8 mm Plate}}'],
      ['CD VDO Check', 'Freeway {{2–4 mm}} · เสียง "S" {{1–2 mm}}'],
    ],
  },
  {
    group: 'D. Pedia · Ortho · TMD',
    items: [
      ['TSPD ยาสีฟันเด็ก', '{{1,000 ppm}}: <3y ข้าว · 3–<6y ถั่วเขียว · ≥6y เต็มแปรง'],
      ['Acute Fluoride PTD', '{{5 mg F/kg}} (5–15 mg/kg ล้างท้อง + Ca²⁺ + ER)'],
      ['Thai Ceph Norms', 'SNA {{84–85°}} · SNB {{81°}} · ANB {{3–4°}}'],
      ['Leeway / Ugly Duckling', 'Max {{0.9 mm}} / Mand {{1.7 mm}} · Ugly {{7–11y}}'],
      ['Optimal Ortho Force', 'Intrusion {{10–20 g}} · Tip 35–60 g · Bodily {{70–120 g}}'],
      ['DC-TMD / TN', 'Myalgia {{+≥5 mm}} · DDwoR <35–40 mm · TN {{≤ 2 นาที}}'],
    ],
  },
  {
    group: 'E. Community & Law',
    items: [
      ['WHO CPI Probe', 'แถบดำ {{3.5–5.5 mm}} · 3=4–5 mm · 4={{≥ 6 mm}}'],
      ['Water F / 2-2-2 / SSS', 'น้ำไทย {{≤ 0.7 ppm}} · สูตร 2-2-2 · SSS {{900 บ./ปี}}'],
      ['95% CI Significance', 'RR/OR คร่อม {{1.0}} = {{ไม่มีนัยสำคัญ (NS)}}'],
      ['CDE พ.ศ. 2560', '{{100 หน่วย/5 ปี}} · เตือนปี 4 {{< 80}} · ขาด>1y {{200}}'],
      ['พ.ร.บ. วิชาชีพ ม.50', 'จำคุก {{≤ 3 ปี}} / ปรับ {{≤ 30,000 บ.}} · พักใช้ ≤2 ปี'],
      ['ป.พ.พ. ม.420 (ละเมิด)', 'อายุความ {{1 ปี}} นับแต่รู้เหตุ/ผู้ทำ (ไม่เกิน 10 ปี)'],
    ],
  },
];

export const EXAM_DAY_RADAR_ITEMS = [
  // 24 Recurring Clones
  { kind: 'clone', spec: 'Endo', tag: '7/7 ปี · 95 ข้อ', q: 'AAE Pulp & Periapical Diagnosis', ans: '{{Reversible / SIP / Necrosis + Normal / SAP / AAP / AAA / CAA}}', note: 'ดู EPT + Cold lingering + เคาะเจ็บ + Sinus tract' },
  { kind: 'clone', spec: 'Oral Med', tag: '6/7 ปี · 52.6% win', q: 'แผลเรื้อรัง >2 wk / สงสัย OPMD–OSCC', ans: '{{Incisional biopsy}}', note: 'ตัดรวมขอบเนื้อดี ห้ามทา Steroid มั่ว' },
  { kind: 'clone', spec: 'Endo', tag: '5/7 ปี', q: 'ฟันเปลี่ยนสี (หน้าบน / ฟันน้ำนม)', ans: '{{Dental trauma / Pulp necrosis & hemorrhage}}', note: 'ตรวจ EPT + ภาพรังสีปลายราก' },
  { kind: 'clone', spec: 'Pedia', tag: '5/7 ปี · 2.6× win', q: 'ฟันกรามน้ำนมปวดเอง/หนอง/Furc RL (รากละลาย <1/3)', ans: '{{Pulpectomy (Vitapex/ZOE + SSC)}}', note: 'ห้ามใช้ Gutta-percha ในฟันน้ำนม' },
  { kind: 'clone', spec: 'OMFS/Pedia', tag: '5/7 ปี', q: 'คำนวณหลอดยาชา 2% Lidocaine 1:100k', ans: 'หลอดไทย {{1.8 mL = 36 mg}} (เด็ก 20 kg = {{2 หลอด}})', note: 'อย่าใช้ 2.0 mL = 40 mg!' },
  { kind: 'clone', spec: 'Perio/OralMed', tag: '4/7 ปี', q: 'เหงือกโต / ผู้ป่วยมีโรคระบบ', ans: 'ซัก {{ยาความดัน (CCB) / Phenytoin / Cyclosporine · HbA1c}}', note: 'ซักยาก่อนผ่าตัดเหงือกเสมอ' },
  { kind: 'clone', spec: 'Oral Med', tag: '4/7 ปี', q: 'ก้อนแดงโตง่ายเลือดออกในหญิงตั้งครรภ์', ans: '{{Pyogenic granuloma}}', note: 'แยกจาก Peripheral giant cell granuloma' },
  { kind: 'clone', spec: 'Oral Med', tag: '4/7 ปี', q: 'เพดานแดงใต้ฐานฟันปลอมถอดได้', ans: '{{Denture stomatitis}}', note: 'ถอดแช่กลางคืน + ทำความสะอาด + Nystatin' },
  { kind: 'clone', spec: 'Radiology', tag: '3/7 ปี (6 ข้อ)', q: 'หาตำแหน่งวัตถุ/รากแนว Bucco-Lingual', ans: '{{PA + Horizontal shift tube (SLOB)}}', note: 'Same Lingual, Opposite Buccal' },
  { kind: 'clone', spec: 'Perio', tag: '3/7 ปี · 100% win', q: 'การหายหลังขูดหินปูนเกลารากฟัน (SRP)', ans: '{{Long junctional epithelium}}', note: 'ไม่ใช่ New attachment' },
  { kind: 'clone', spec: 'Perio/Prostho', tag: '3/7 ปี · 100% win', q: 'ทำความสะอาดใต้ Pontic / ช่องฟันหน้า', ans: '{{Superfloss}}', note: 'ออกซ้ำปี 2563, 2568, 2569' },
  { kind: 'clone', spec: 'Operative', tag: '2567–2569 ติด!', q: 'รหัส ICDAS & Radiographic Score', ans: '{{2 ขาวตอนเปียก · 3 เคลือบแตก · 5 <50% · 6 ≥50%}}', note: 'มาแรงที่สุด 3 ปีหลังสุด' },
  { kind: 'clone', spec: 'Prostho', tag: '2566, 67, 69', q: 'Mandibular RPD Major Connector', ans: 'FGM–FOM {{≥8 mm Lingual bar}} · {{<8 mm Lingual plate}}', note: 'เจอ 6 mm ในโจทย์ = Lingual plate' },
  { kind: 'clone', spec: 'Operative', tag: '2564, 66, 67', q: 'อุด Class V / OM เล็กด้วย Universal Adhesive', ans: '{{Universal adhesive + Selective enamel etching}}', note: 'กัดกรด H₃PO₄ เฉพาะขอบ Enamel' },
  { kind: 'clone', spec: 'Pedia', tag: '3/7 ปี', q: 'Space Maintainer หลังถอนฟันน้ำนม', ans: 'D={{Band & Loop}} · E ก่อน 6={{Distal Shoe}} · ล่าง 2 ข้าง={{LLHA}}', note: 'บน 2 ข้างใช้ Nance/TPA' },
  { kind: 'clone', spec: 'Pedia', tag: '2566, 67, 69', q: 'ฟลูออไรด์ยาสีฟันเด็ก / ความเสี่ยงสูง', ans: 'TSPD {{1,000 ppm}} (เสี่ยงสูง/ผู้ใหญ่ {{1,500 ppm}})', note: '5% NaF varnish ชนะ 80%' },
  { kind: 'clone', spec: 'Perio', tag: '2563–2568', q: 'Perio Prognosis & Peri-implantitis', ans: '{{TAP 2025: Tooth 4 / Patient 3}}', note: 'DM≥7%/สูบ≥10 ปรับ Q→U' },
  { kind: 'clone', spec: 'Community', tag: '3/7 ปี', q: 'Common Risk Factor Approach', ans: '{{รณรงค์เลิกสูบบุหรี่}}', note: 'ลด Perio, OSCC และ NCDs' },
  { kind: 'clone', spec: 'Oral Med', tag: '3/7 ปี', q: 'สาเหตุ Fibroma / Hyperkeratosis เรื้อรัง', ans: '{{Chronic irritation}}', note: 'กำจัดสิ่งระคายเคืองก่อน' },
  { kind: 'clone', spec: 'Oral Med', tag: '2565, 68, 69', q: 'ส่งตรวจแล็บเพิ่มก่อนหัตถการ', ans: 'Warfarin={{PT/INR}} · เชื้อรา={{KOH}} · ดิสก์ TMJ={{MRI}}', note: 'INR ≤3.5 ห้ามหยุดยา' },
  { kind: 'clone', spec: 'Law', tag: '4/7 ปีติด', q: 'วันหมดอายุใบอนุญาตทันตกรรม', ans: 'ใบใหม่ {{5 ปีบริบูรณ์}} (ใบเก่าก่อน ก.พ. 60 {{ตลอดชีพ}})', note: 'หมดวันก่อนวันตรงกัน 1 วัน' },
  { kind: 'clone', spec: 'Law', tag: '2567, 2568', q: 'องค์กรควบคุมทันตาภิบาล', ans: '{{กระทรวงสาธารณสุข}}', note: 'แจ้งผอ./ต้นสังกัด ไม่ใช่ทันตแพทยสภา' },
  { kind: 'clone', spec: 'Law', tag: '2563, 2565', q: 'ผู้ป่วยเรียกร้องค่าเสียหาย', ans: '{{พ.ร.บ.คุ้มครองผู้บริโภค + กฎหมายแพ่ง ม.420}}', note: 'อายุความละเมิด 1 ปี' },
  { kind: 'clone', spec: 'Law', tag: '2567, 2569', q: 'โฆษณาโอ้อวด / ชื่อคลินิกในคลิปความรู้', ans: '{{ผิดข้อบังคับจรรยาบรรณ}}', note: 'ห้ามเปรียบเทียบเก่งกว่าผู้อื่น' },
  // 13 Overdue 2570
  { kind: 'overdue', spec: 'Endo', tag: 'ค้าง 2570 #1', q: 'Pulp Biology & Neurophysiology', ans: '{{A-delta (แหลม สั้น)}} vs {{C-fiber (ตื้อ ค้าง ทน Hypoxia)}}', note: 'Reactionary vs Reparative dentin' },
  { kind: 'overdue', spec: 'Endo', tag: 'ค้าง 2570 #2', q: 'Microbiology & Persistent Infection', ans: 'Primary: {{F. nucleatum}} · ล้มเหลว: {{E. faecalis}}', note: 'ทนด่าง Ca(OH)₂ · ห้ามผสม NaOCl+CHX' },
  { kind: 'overdue', spec: 'Endo', tag: 'ค้าง 2570 #3', q: 'Canal Anatomy & Pre-Endo Access', ans: 'MB Danger Zone = {{ด้าน Distal}} (0.7–1.2 mm)', note: 'รื้อ Amalgam รั่วสร้าง Temp wall ก่อนเปิด OC' },
  { kind: 'overdue', spec: 'Endo', tag: 'ค้าง 2570 #4', q: 'Open Apex Management', ans: 'Vital→{{Apexogenesis}} · Dead→{{MTA Plug 4–5 mm / REP}}', note: 'HERS เสียหายจาก Trauma/Necrosis' },
  { kind: 'overdue', spec: 'Endo', tag: 'ค้าง 2570 #5', q: 'Root Resorption & Walking Bleach', ans: 'Internal/External={{SLOB}} · Barrier {{2 mm CEJ}}', note: 'Ankylosis → Decoronation' },
  { kind: 'overdue', spec: 'Endo', tag: 'ค้าง 2570 #6', q: 'VPT & AAE/ESE Draft Update', ans: 'ร่างใหม่: Severe Pulpitis → VPT · Apical Hypersens {{ห้าม RCT}}', note: 'เฉลยข้อสอบยังยึด AAE 2009' },
  { kind: 'overdue', spec: 'OMFS', tag: 'ค้าง 2570 #7', q: 'Local Anesthesia Pharmacology & MRD', ans: 'ไทย 1.8 mL: Lido {{36 mg}} · Articaine {{72 mg}} (<4y ห้าม)', note: 'Cardiac Epi ≤0.04 mg (2 หลอด)' },
  { kind: 'overdue', spec: 'OMFS', tag: 'ค้าง 2570 #8', q: 'Maxillofacial Trauma', ans: 'กระแทกคาง → ตรวจ {{Bilateral Condyle}} · Unfav → {{ORIF}}', note: 'Rule of 10s (10 wk / 10 lb / Hb 10)' },
  { kind: 'overdue', spec: 'Perio', tag: 'ค้าง 2570 #9', q: 'Perio-Mucogingival-Root-Coverage', ans: 'ตรวจ {{Cairo RT1–3 + KTW}} · {{CTG}} ปิดราก vs {{FGG}} เพิ่ม KTW', note: 'RT1=100% · Phase II (Corrective)' },
  { kind: 'overdue', spec: 'Operative', tag: 'ค้าง 2570 #10', q: 'Operative-GIC-RMGIC', ans: '{{RMGIC}} คอฟัน/ราก #31,41 · {{ห้ามวางทับ Exposed Pulp!}}', note: 'Acid-base (Ca²⁺→Al³⁺) vs Dual-cure (+HEMA)' },
  { kind: 'overdue', spec: 'Ortho', tag: 'ค้าง 2570 #11', q: 'Ortho-Craniofacial-Growth', ans: 'Cleft=Max+{{Medial nasal}} · {{Hand-Wrist / CVM CS3–CS4}}', note: 'หยุดโต Width → Length → Height' },
  { kind: 'overdue', spec: 'Community', tag: 'ค้าง 2570 #12', q: 'Community-Epidemiological-Indices', ans: 'DMFT: D={{Dentinal caries}} + {{Age-stratified}}', note: 'WHO CPI แถบดำ 3.5–5.5 mm' },
  { kind: 'overdue', spec: 'Community', tag: 'ค้าง 2570 #13', q: 'Community-Health-Systems-Insurance', ans: 'UCS: {{อุด ราก ถอน + ไม่ลดเด็ก}} · SSS {{900 บ./ปี}}', note: 'เก็บข้อมูล: สัมภาษณ์ + สถานพยาบาล' },
];

export const EXAM_DAY_DUELS = [
  {
    title: 'คู่เดือด 1 · แก้ปวด',
    winner: 'Paracetamol (30.3%) vs NSAIDs (10.8%) — เช็กข้อห้าม & ขนาดยา!',
    note: 'AAPD 2026/ADA 2023–24: ปวดอักเสบ/ถอนฟันในคนปกติใช้ Ibuprofen ก่อน! แต่ข้อสอบ NL2 มักซ่อนข้อห้าม COX-1 (ตั้งครรภ์ T3, CKD, แผลกระเพาะ, Warfarin/Hemophilia, กิน Naproxen+MTX) หรือแกล้งให้ช้อยส์ Ibuprofen ผิดขนาด/เป็นยาเม็ด → สลับ Paracetamol ทันที',
  },
  {
    title: 'คู่เดือด 2 · พัลพ์ฟันน้ำนม',
    winner: 'Pulpectomy (26.1%) ชนะ Pulpotomy (10.0%)',
    note: 'กว่า 2.6 เท่า! ปวดเอง/กลางคืน/หนอง/Furc RL → Pulpectomy',
  },
  {
    title: 'คู่เดือด 3 · วัสดุบูรณะ',
    winner: 'GIC / RMGIC (28.3%) ชนะ Amalgam (10.6%)',
    note: 'กว่า 2.6 เท่า! แต่ห้ามวาง RMGIC ทับ Exposed pulp!',
  },
];

export const EXAM_DAY_CUES = [
  ['Bisphosphonate / ยากระดูกพรุน', '44.6×', 'MRONJ (>8 wk ไม่เคยฉายแสง · Stage 1: 0.12% CHX)'],
  ['Warfarin / Anticoagulant', '31.7×', 'PT/INR (≤3.5 ห้ามหยุดยา + Local hemostasis)'],
  ['โรคหัวใจ / เสี่ยง IE', '20.8×', 'เช็ก INR + AHA 2021 Amox 2g (แพ้: Azith 500mg งด Clinda!)'],
  ['อุบัติเหตุ / ฟันหลุด / แตก', '18.5×', 'ฟันแท้เก็บนม/HBSS + Splint 2 wk · น้ำนมห้าม Replant!'],
  ['ฉายรังสีศีรษะและลำคอ', '14.0×', 'Hyposalivation / Xerostomia & เสี่ยง ORN'],
  ['ความดันโลหิตสูง (HT)', '13.3×', 'BP ≥180/110 งด Elective & ปรึกษาแพทย์'],
  ['แผล / ตุ่มน้ำ / ปื้นขาว-แดง', '7.6×', 'ขูดออก=Nystatin · HSV=Acyclovir · >2 wk=Biopsy'],
  ['บวม / อ้าปากจำกัด / Space', '5.9×', 'Ludwig คุม Airway ก่อน! · I&D + Amox ± Metro/Clinda'],
];

export const EXAM_DAY_IMAGE_DECODER = [
  ['OPG ผิดพลาด', 'ยื่นหน้า=ฟันผอม · ถอยหลัง=ฟันอ้วน · ก้ม=V-smile · เงย=Reverse smile'],
  ['SLOB (PA Shift)', 'ตามหัวเอกซเรย์ = Lingual · สวนทาง = Buccal · Internal resorb = ไม่แยก'],
  ['Cyst / Tumor', 'CEJ = Dentigerous · เลย CEJ+Snowflake = AOT · ไม่โป่ง B/L = OKC · Soap-bubble = Ameloblastoma'],
  ['DIF เรืองแสง', 'Fish-net = PV · Linear BMZ = MMP · Shaggy Fibrinogen BMZ = OLP'],
  ['VRF vs PCOD', 'J-shaped RL + Pocket แคบ = VRF (ถอน) · ฟันหน้าล่าง EPT(+) = PCOD (ห้าม RCT!)'],
  ['Primary Trauma Apex', 'เบน Labial (ไม่โยก 3) = Monitor · เบน Palatal / โยก 3 = Extract'],
];

export const EXAM_DAY_ANALGESIC_LADDER = {
  title: 'AAPD 2026 / ADA 2023–2024 Analgesic Ladder, ขนาดยาเด็ก–ผู้ใหญ่ & กฎ 4 ขั้นห้องสอบ NL 2',
  mechanism: [
    {
      label: '1) ทำไม NSAIDs ชนะ Paracetamol ในคนปกติ',
      text: 'ปวดหลังถอนฟันมีต้นตอจาก {{COX-2 → PGE₂}} ที่แผลโดยตรง — NSAIDs บล็อกที่ต้นเหตุจึงได้ทั้งลดปวดและลดอักเสบ (NNT ≈ 2.5) เหนือกว่า Paracetamol ที่ออกฤทธิ์เฉพาะใน CNS (NNT ≈ 3.5–3.8)',
    },
    {
      label: '2) สมดุล COX-1 กัดกระเพาะ vs ประโยชน์ระยะสั้น',
      text: 'กินระยะสั้น {{1–3 วันหลังอาหาร}} ในคนปกติเสี่ยงเลือดออกกระเพาะต่ำมาก แต่ทันทีที่มี 1 ใน {{6 ข้อห้าม}} (GI ulcer, Bleeding/Hemophilia/Warfarin/ไข้เลือดออก, CKD/ขาดน้ำ, ตั้งครรภ์ T3, NSAID-Asthma, กิน NSAID ซ้ำ/MTX/Steroid) → สลับ {{Paracetamol}} ทันที (AAPD 2026 น.484 เตือนห้ามจ่าย NSAIDs ร่วม Corticosteroid)',
    },
    {
      label: '3) การประเมินความรุนแรงปวดในเด็ก 8 ขวบ (AAPD 2026 น.482)',
      text: 'เด็กอายุ {{≥ 8 ปี}} ใช้ประเมินตนเอง {{NRS (0–10)}} (1–3 เบา / 4–6 ปานกลาง / 7–10 รุนแรง) · {{FPS-R}} ใช้ได้ตั้งแต่ 4 ปี+ · ส่วน {{FLACC}} ใช้สังเกตพฤติกรรมเด็กเล็ก 2 เดือน–7 ปี',
    },
  ],
  dosingRows: [
    ['เด็ก <12 ปี · Ibuprofen (First-line)', '{{10 mg/kg}} q6–8h · Max {{40 mg/kg/วัน}}', 'น้ำเชื่อมไทย 100 mg/5 mL (1 ชช. = 100 mg) · หนัก 20 kg = {{200 mg (2 ชช.)}} · ห้าม <6 เดือน'],
    ['เด็ก <12 ปี · Paracetamol (สำรอง/สลับ)', '{{10–15 mg/kg}} q4–6h · Max {{75 mg/kg/วัน}}', 'น้ำเชื่อม 120/125/250 mg/5 mL · หนัก 20 kg = {{200–300 mg}} (≤5 ครั้ง/วัน, ≤4g)'],
    ['เด็ก <12 ปี · ห้ามใช้เด็ดขาด', '{{Codeine / Tramadol}} · {{Aspirin}}', 'Opioid กดการหายใจ (CYP2D6 FDA Boxed Warning) · Aspirin เสี่ยง {{Reye\'s syndrome}}'],
    ['ผู้ใหญ่ ≥12 ปี · Ibuprofen (First-line)', '{{400 mg}} q4–6h (ผ่าฟันคุดถึง 600 mg) · Max 2,400–3,200 mg/วัน', 'ปวดมาก/ผ่าฟันคุด: {{Ibuprofen 400 mg + Para 500–1,000 mg}} เหนือกว่า Opioid!'],
    ['ผู้ใหญ่ ≥12 ปี · Paracetamol', '{{500–1,000 mg}} q4–6h (อย. ไทย 10–15 mg/kg)', 'Max {{4,000 mg/วัน}} · โรคตับ/สุรา {{≤ 2,000 mg/วัน}} (หนัก 50 kg = 500 mg 1 เม็ด)'],
    ['GI Ulcer ไม่มีช้อยส์ Paracetamol', '{{Celecoxib}} (Selective COX-2)', 'ลดกัดกระเพาะจาก COX-1 · ห้าม/เลี่ยงในโรคหัวใจ/MI/Stroke/HTN คุมไม่ได้'],
  ],
  exam4Steps: [
    ['ขั้น 1 · สแกน 6 ข้อห้าม NSAIDs ซ่อนในโจทย์', 'ตั้งครรภ์ T3, Hemophilia A, CKD, กิน Naproxen + MTX, แผลกัดปากไม่มีอักเสบถอนฟัน → {{Paracetamol}} · GI ulcer ไม่มีช้อยส์ Para → {{Celecoxib}}'],
    ['ขั้น 2 · เช็กกับดักรูปแบบยา/ขนาด/มื้ออาหาร', 'เด็ก 6y Autism 20 kg (ช้อยส์ Ibu เป็นเม็ด / 400 mg overdose) → {{Para syrup 250 mg}} · หญิง 50 kg (Ibu 800 mg ก่อนอาหาร) → {{Para 500 mg}}'],
    ['ขั้น 3 · ไม่มีข้อห้าม + ขนาดถูกทั้งคู่ + ปวดอักเสบ', 'ตอบ {{Ibuprofen / NSAIDs}} ทันที! (เช่น 20 kg ถอน 4 ซี่หน้า = Ibu 2 ชช., 30 kg ถอน 74–75 = Ibu 250 mg q6h, ขากรรไกรหัก NRS 5/10 = NSAIDs)'],
    ['ขั้น 4 · ตัดช้อยส์ต้องห้าม & แยกเคสแก้ต้นเหตุ', 'เด็ก <12y ตัด {{Tramadol/Codeine/Aspirin}} · เคสหนองมีช้อยส์ Open access/I&D หรือ TN ปวดไฟฟ้าช็อต อย่าตอบยาแก้ปวดทั่วไป'],
  ],
};

export const EXAM_DAY_TRAPS_10 = [
  'SRP / Scaling เดี่ยวๆ ในเคสที่ไม่ใช่ (win rate 3.7%!)',
  'คำสุดโต่ง "เสมอ / เท่านั้น / ทุกกรณี / ห้ามเด็ดขาด" (ถูกแค่ 11.9%)',
  'จ่าย Clindamycin 600 mg ใน AHA 2021 IE Prophylaxis',
  'ทา Topical Steroid ในแผล HSV (ไวรัสลุกลาม!)',
  'ทำ RCT ในเคส PCOD ที่มี EPT positive',
  'Replant ฟันน้ำนมที่หลุด (ทำลายหน่อฟันแท้)',
  'กัดกรด HF Acid บนผิว Monolithic Zirconia',
  'ให้ O₂ ในผู้ป่วย Hyperventilation',
  'ใช้ Gutta-percha อุดคลองรากฟันน้ำนม',
  'วาง RMGIC ทับ Exposed pulp โดยตรง',
  'จ่าย Codeine / Tramadol / Aspirin ในเด็ก <12 ปี',
  'จ่าย NSAIDs ซ้ำในผู้ป่วยที่กิน Naproxen + Methotrexate หรือจ่ายร่วมกับ Corticosteroid',
];

export const EXAM_DAY_QUIZ = [
  {
    q: '1. ผู้ป่วยแพ้ Penicillin มีลิ้นหัวใจเทียม ต้องถอนฟัน AHA 2021 ให้จ่ายยาใด?',
    opts: ['Clindamycin 600 mg PO', 'Azithromycin 500 mg PO', 'Amoxicillin 2 g PO', 'Metronidazole 400 mg PO'],
    a: 1,
    exp: 'AHA 2021 ถอด Clindamycin ออกจากการป้องกัน IE แล้ว! แพ้ Penicillin ใช้ Azithromycin หรือ Clarithromycin 500 mg PO ก่อนทำ 30–60 นาที',
  },
  {
    q: '2. เด็กอายุ 5 ขวบ น้ำหนัก 20 kg ฉีด 2% Lidocaine 1:100k (หลอดไทย 1.8 mL, AAPD 4.4 mg/kg) ได้สูงสุดกี่หลอด?',
    opts: ['1 หลอด', '2 หลอด', '3 หลอด', '4 หลอด'],
    a: 1,
    exp: '20 kg × 4.4 mg/kg = 88 mg ÷ 36 mg/หลอด (1.8 mL) = 2.44 → ปัดลงปลอดภัยได้สูงสุด 2 หลอด!',
  },
  {
    q: '3. ฟันกรามล่าง #36 ขยายคลองราก Mesial (MB) มากเกินไป ด้านใดเสี่ยง Strip Perforation ที่สุด?',
    opts: ['ด้าน Mesial', 'ด้าน Distal', 'ด้าน Buccal', 'ด้าน Lingual'],
    a: 1,
    exp: 'Danger Zone ของราก Mesial ฟันกรามล่างคือด้าน Distal (หันเข้า Furcation ผนังบางเพียง 0.7–1.2 mm) ส่วนด้าน Mesial เป็น Safety Zone',
  },
  {
    q: '4. ฟันหน้าล่าง #31 ไม่มีผุ เงาดำปลายราก EPT Positive ปกติดี วินิจฉัยและการรักษาที่ถูกต้องคือ?',
    opts: ['Pulp Necrosis → RCT', 'PCOD → ติดตามอาการ (ห้าม RCT)', 'Periapical Cyst → Enucleation', 'VRF → ถอนฟัน'],
    a: 1,
    exp: 'PCOD (Periapical cemento-osseous dysplasia) ฟันยังมีชีวิต (EPT+) จึงต้องติดตามเฉยๆ ห้ามทำ RCT!',
  },
  {
    q: '5. ผู้ป่วยกิน Warfarin ค่า INR วันนี้ = 2.8 ต้องถอนฟันกราม 1 ซี่ จัดการอย่างไร?',
    opts: ['หยุด Warfarin 5 วันก่อนถอน', 'เปลี่ยนเป็น Aspirin', 'ถอนได้โดยไม่หยุดยา + Local hemostasis', 'เลื่อนจน INR < 1.2'],
    a: 2,
    exp: 'INR ≤ 3.5 สามารถถอนฟันอย่างง่ายได้โดยห้ามหยุดยา Warfarin เอง ร่วมกับมาตรการห้ามเลือดเฉพาะที่ (Gelfoam + TXA + เย็บ)',
  },
  {
    q: '6. ผู้ป่วยกินยา Bisphosphonate พบรอยกระดูกโผล่ในช่องปากนาน 10 สัปดาห์ ไม่เคยฉายแสง Stage 1 รักษาอย่างไร?',
    opts: ['ตัดกระดูกทันที', 'บ้วน 0.12% CHX + ติดตาม', 'จ่าย Steroid ทา', 'ฉายรังสีเสริม'],
    a: 1,
    exp: 'เข้าเกณฑ์ MRONJ (AAOMS 2022: > 8 สัปดาห์ ไม่เคยฉายแสง) Stage 1 ไม่มีติดเชื้อ รักษาด้วยน้ำยาบ้วนปาก 0.12% CHX และติดตามอาการ',
  },
  {
    q: '7. เชื้อใดที่เด่นในการติดเชื้อคลองรากซ้ำ / RCT ล้มเหลว และทนด่างใน Ca(OH)₂ ได้ดี?',
    opts: ['Streptococcus mutans', 'Fusobacterium nucleatum', 'Enterococcus faecalis', 'Candida albicans'],
    a: 2,
    exp: 'Enterococcus faecalis เป็นตัวเอกของ Persistent/Secondary infection เพราะทน pH ด่างใน Ca(OH)₂ และแทรก Dentinal tubules ได้ลึก',
  },
  {
    q: '8. ต้องการปิดรากฟันเหงือกร่นเพื่อความสวยงามที่ซี่ #31 ในผู้ป่วยตับแข็งเกล็ดเลือดต่ำ เลือกวิธีใด?',
    opts: ['FGG (Free Gingival Graft)', 'CTG (Connective Tissue Graft)', 'Gingivectomy', 'SRP อย่างเดียว'],
    a: 1,
    exp: 'CTG เป็น Gold standard สำหรับ Esthetic Root Coverage และมีแผลเปิดเพดานปากแคบกว่า FGG (Phase II Corrective)',
  },
  {
    q: '9. วัดระยะ FGM ถึง Floor of Mouth ขณะขยับได้ 6 mm เลือก Mandibular RPD Major Connector ชนิดใด?',
    opts: ['Lingual bar', 'Lingual plate', 'U-shaped', 'Labial bar'],
    a: 1,
    exp: 'Lingual bar ต้องมีระยะ ≥ 8 mm (5 mm bar + 3 mm relief) ถ้าน้อยกว่า 8 mm (เช่น 6 mm) ต้องใช้ Lingual plate!',
  },
  {
    q: '10. การยึดติดครอบฟัน Monolithic Zirconia ต้องปรับผิวก่อนยึดด้วย Resin Cement อย่างไร?',
    opts: ['HF Acid + Silane', 'Al₂O₃ Sandblast + 10-MDP', '37% Phosphoric Acid อย่างเดียว', 'ไม่ต้องปรับผิว'],
    a: 1,
    exp: 'Zirconia ไม่มี Silica จึงห้ามกัดด้วย HF Acid! ใช้ Al₂O₃ 50 µm ความดันต่ำ + 10-MDP primer (APC Protocol)',
  },
  {
    q: '11. อุดรอยผุคอฟัน/ผิวรากซี่ #31, #41 ใช้ RMGIC ได้ แต่ห้ามวาง RMGIC สัมผัสกับอะไรโดยตรง?',
    opts: ['Enamel', 'Sclerotic dentin', 'Exposed pulp', 'Cementum'],
    a: 2,
    exp: 'RMGIC มีส่วนผสม HEMA monomer ซึ่งเป็นพิษต่อพัลพ์ ห้ามวางทับ Exposed pulp โดยตรง (ใช้ MTA/Biodentine/Ca(OH)₂)',
  },
  {
    q: '12. เด็กอายุ 6 ปี ล้มกระแทกซี่ #61 รากเบนออกทาง Labial ไม่โยกรุนแรงไม่ขวางสบ แนวทาง IADT 2020 คือ?',
    opts: ['ดึงเข้าที่และดาม 4 สัปดาห์', 'ถอนทันที', 'ติดตามอาการจนฟันหน้าแท้ขึ้น', 'ทำ Pulpectomy'],
    a: 2,
    exp: 'ที่อายุ 6 ปี ตัวฟันแท้สร้างเคลือบฟันเสร็จแล้ว และปลายรากที่เบนไปทาง Labial ห่างจากหน่อฟันแท้ ให้ติดตามต่อเนื่องจนฟันแท้ขึ้น',
  },
  {
    q: '13. ผู้ป่วยไทยปวดใบหน้าเหมือนไฟฟ้าช็อตข้างเดียว < 2 นาที (Trigeminal Neuralgia) ก่อนจ่าย Carbamazepine ต้องตรวจอะไร?',
    opts: ['PT / INR', 'HLA-B*1502', 'HbA1c', 'ANA'],
    a: 1,
    exp: 'ต้องคัดกรองยีน HLA-B*1502 ในผู้ป่วยไทย/เอเชียตะวันออกเฉียงใต้ก่อนจ่าย Carbamazepine เพื่อป้องกัน SJS/TEN!',
  },
  {
    q: '14. เปรียบเทียบ DMFT ของพระสงฆ์กับผลสำรวจสุขภาพช่องปากแห่งชาติ ต้องวิเคราะห์ข้อมูลอย่างไร?',
    opts: ['เปรียบเทียบค่าเฉลี่ยรวมทั้งหมด', 'จำแนกกลุ่มตามอายุ (Age-stratified)', 'นับ White spot เป็น D', 'ไม่ต้องเทียบ'],
    a: 1,
    exp: 'DMFT เป็นดัชนีสะสมตามอายุ และ D ตามเกณฑ์ WHO นับเฉพาะ Dentinal caries จึงต้องเปรียบเทียบแบบจำแนกกลุ่มตามอายุ',
  },
  {
    q: '15. ตามข้อบังคับ CDE พ.ศ. 2560 ใบอนุญาตหมดอายุเกิน 1 ปี ต้องเก็บหน่วยกิจกรรมชดเชยอย่างน้อยเท่าไร?',
    opts: ['80 หน่วย', '100 หน่วย', '150 หน่วย', '200 หน่วย'],
    a: 3,
    exp: 'สูตร CDE 2560: ปกติ 100 หน่วย/5 ปี · เตือนสิ้นปี 4 หาก < 80 หน่วย · ขาด/สิ้นผลเกิน 1 ปีต้องเก็บชดเชยรวม 200 หน่วย!',
  },
  {
    q: '16. เด็กอายุ 5 ขวบ น้ำหนัก 20 kg สุขภาพดี ไม่มีประวัติแพ้ยาหรือโรคประจำตัว ต้องถอนตอรากฟันหน้าบน 4 ซี่ ตามแนวทาง AAPD 2026 / ADA 2023 ควรจ่ายยาแก้ปวดขนานแรกใด?',
    opts: [
      'Paracetamol 120 mg/5 mL 1 ช้อนชา q4–6h',
      'Paracetamol 120 mg/5 mL 2 ช้อนชา q4–6h',
      'Ibuprofen 100 mg/5 mL 2 ช้อนชา q6–8h',
      'Ibuprofen 100 mg/5 mL 3 ช้อนชา q6–8h',
    ],
    a: 2,
    exp: 'AAPD 2026 / ADA 2023 แนะนำ Ibuprofen เป็น First-line หลังถอนฟันในเด็กสุขภาพดี: 20 kg × 10 mg/kg = 200 mg = 10 mL (2 ช้อนชาของ 100 mg/5 mL, Max 40 mg/kg/วัน) · Para 1 ชช. = 120 mg (6 mg/kg ต่ำไป) · Para 2 ชช. = 240 mg (12 mg/kg ใช้เป็นทางเลือกเมื่อห้าม NSAIDs) · Ibu 3 ชช. = 300 mg (15 mg/kg เกินขนาดต่อครั้ง!)',
  },
];
