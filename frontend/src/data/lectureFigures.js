/**
 * Curated Lecture-Only Textbook Figures Registry (Phase 4A)
 *
 * Strictly rendered inside Lecture Mode (MasterclassLectureCard) so Practice/Review
 * Question Views and Visual Atlas remain untouched.
 *
 * Schema supports both:
 *  - type: 'svg'   -> Original dark/light-adaptive inline vector diagrams (Phase 4A)
 *  - type: 'photo' -> Curated CC-BY / Public Domain clinical photos (Phase 4B)
 */

export const LECTURE_FIGURES = [
  {
    id: 'fig-iccms-caries-depth',
    type: 'svg',
    diagramKey: 'iccms-caries-depth',
    topicIds: ['Operative-Cariology-Pathology', 'Operative-Pulp-Protection-Deep-Caries'],
    specialtyBadge: 'Operative Dentistry',
    title: 'ระดับความลึกฟันผุทางภาพรังสี (ICCMS™ Radiographic Score: RA1–RC6)',
    caption:
      'เทียบความลึกของรอยผุจากชั้น Enamel ถึง Pulp Chamber (RA1–RC6) เพื่อตัดสินใจเลือกระหว่าง Non-restorative Care, Selective Caries Removal หรือ Pulpal Therapy',
    keyPoints: [
      'RA1–RA2 (จำกัดใน Enamel ถึง EDJ): มักยังไม่เป็นโพรง เน้น Remineralization (5% NaF / SDF / Resin infiltration)',
      'RA3–RB4 (Outer ถึง Middle 1/3 Dentin): เริ่มพิจารณาบูรณะหรือ Selective removal ตามความเสี่ยงและอาการ',
      'RC5 (Inner 1/3 Dentin ไม่ถึง Pulp): ห้ามขุด Caries ทั้งหมดจนทะลุ — ใช้ Selective Caries Removal (1-Step)',
      'RC6 (ทะลุถึงโพรงประสาทฟัน): ต้องประเมิน Vital Pulp Therapy หรือ Root Canal Treatment',
    ],
    citation: {
      adaptedFrom:
        'ICCMS™ Guide for Practitioners and Educators (Pitts et al., 2014); ADA Caries Classification System (Young et al., 2015); เกณฑ์ภาพรังสี ศ.ป.ท.',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากแนวทางมาตรฐาน)',
      sourceUrl: 'https://www.iccms-web.com/',
    },
  },
  {
    id: 'fig-stephan-curve',
    type: 'svg',
    diagramKey: 'stephan-curve',
    topicIds: ['Operative-Cariology-Pathology', 'Pedia-Fluoride-Pharmacology-Toxicity'],
    specialtyBadge: 'Cariology & Preventive',
    title: 'Stephan Curve และระดับ Critical pH ของเนื้อเยื่อฟัน',
    caption:
      'แสดงการลดลงและฟื้นตัวของ pH ในคราบจุลินทรีย์หลังได้รับน้ำตาล เทียบเกณฑ์ Critical pH ของ Dentin/Cementum (6.2), Enamel (5.5) และ Fluorapatite (4.5)',
    keyPoints: [
      'หลังอมกลูโคส/น้ำตาล pH ลดลงต่ำสุดใน 5–10 นาที และต้องอาศัย Salivary Buffer พักฟื้น 30–60 นาที',
      'Dentin/Cementum (pH 6.2–6.7) ละลายง่ายกว่า Enamel (pH 5.5) ➔ รากฟันโผล่จึงผุลุกลามเร็ว',
      'ฟลูออไรด์เปลี่ยน Hydroxyapatite เป็น Fluorapatite ลด Critical pH ลงเหลือ 4.5 เพิ่มความทนกรด',
      'การกินจุกจิกบ่อย (High Frequency) ทำให้กราฟแช่อยู่ใต้ Critical pH ต่อเนื่อง เกิด Net Demineralization',
    ],
    citation: {
      adaptedFrom:
        'Stephan RM (JADA 1940, J Dent Res 1944); Fejerskov O, Nyvad B, Kidd E. Dental Caries: The Disease and Its Clinical Management (3rd ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-sta-ferrule',
    type: 'svg',
    diagramKey: 'sta-ferrule-biologic-width',
    topicIds: [
      'Perio-Biologic-Width-Crown-Lengthening',
      'Perio-Surgical-Crown-Lengthening',
      'Pros-Fixed-Ferrule-Preparation',
      'Pros-Fixed-Cements-Post-Core',
    ],
    specialtyBadge: 'Perio & Fixed Pros',
    title: 'Supracrestal Tissue Attachment (STA 2.04 mm) & Ferrule Effect (≥ 1.5–2.0 mm)',
    caption:
      'แผนภาพความสัมพันธ์เชิงมิติระหว่างขอบครอบฟันกับสันกระดูกเบ้าฟัน (กฎ 3 mm / STA 2.04 mm) คู่กับความสูงผนังเนื้อฟันรองรับครอบฟัน (Ferrule) และซีลปลายราก',
    keyPoints: [
      'STA (เดิมเรียกว่า Biologic Width) = Junctional Epithelium (0.97 mm) + Connective Tissue (1.07 mm) ≈ 2.04 mm',
      'Margin-to-Bone Crest ควรห่าง ≥ 3.0 mm (STA 2.04 mm + Sulcus ~1 mm) ถ้าชิดเกินไปต้องทำ Crown Lengthening',
      'Ferrule Effect ต้องมีเนื้อฟันธรรมชาติรอบ 360° สูง ≥ 1.5–2.0 mm และหนา ≥ 1.0 mm เพื่อลด Vertical Root Fracture',
      'Post มีหน้าที่ยึด Core เท่านั้น (ไม่ได้เสริมความแข็งแรงรากฟัน!) และต้องเหลือ Apical GP Seal ≥ 4–5 mm',
    ],
    citation: {
      adaptedFrom:
        'Gargiulo AW, Wentz FM, Orban B (J Periodontol 1961); Caton JG et al. (2018 World Workshop); Shillingburg’s Fundamentals of Fixed Prosthodontics (4th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-perio-cal-rbl',
    type: 'svg',
    diagramKey: 'perio-cal-rbl',
    topicIds: ['Perio-Classification-2017', 'Perio-Examination-Indices'],
    specialtyBadge: 'Periodontology',
    title: 'การคำนวณ Clinical Attachment Loss (CAL) 3 กรณี และเกณฑ์ระดับกระดูกปกติ',
    caption:
      'เทียบ 3 ตำแหน่งของ Gingival Margin เทียบกับ CEJ ในการคำนวณ CAL พร้อมเกณฑ์ปกติของสันกระดูกเบ้าฟัน (1.5–2.0 mm ใต้ CEJ) และเกณฑ์ RBL สำหรับ Staging',
    keyPoints: [
      'กรณีเหงือกร่น (Recession): ขอบเหงือกอยู่ใต้ CEJ ➔ CAL = PD + Recession',
      'กรณีขอบเหงือกอยู่พอดี CEJ: ➔ CAL = PD',
      'กรณีเหงือกบวมโต (Enlargement / Pseudopocket): ขอบเหงือกคลุมเหนือ CEJ ➔ CAL = PD − Enlargement',
      'Normal Alveolar Crest อยู่ใต้ CEJ 1.5–2.0 mm (ต้องระวัง RBL: Stage I <15%, II 15–33%, III–IV >33%)',
    ],
    citation: {
      adaptedFrom:
        'Tonetti MS, Greenwell H, Kornman KS (AAP/EFP 2018); แนวทางเวชปฏิบัติสมาคมปริทันตวิทยาแห่งประเทศไทย (TAP E-book 2023 & TAP Prognosis 2025)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากแนวทางมาตรฐาน)',
    },
  },
  {
    id: 'fig-slob-rule',
    type: 'svg',
    diagramKey: 'slob-rule',
    topicIds: ['Endo-Resorption', 'OralMed-Oral-Radiology-Physics', 'Endo-Canal-Anatomy-Access'],
    specialtyBadge: 'Radiology & Endo',
    title: 'SLOB Rule (Same Lingual, Opposite Buccal / Clark’s Rule)',
    caption:
      'หลักการขยับมุมหลอดเอกซเรย์แนวราบ (Horizontal Tube Shift) เพื่อแยกตำแหน่งวัตถุหรือคลองรากฟัน (เช่น MB1 vs MB2, Internal vs External Resorption)',
    keyPoints: [
      'S-L (Same Lingual): เมื่อเลื่อนหลอดไปทาง Mesial (หรือ Distal) วัตถุด้าน Lingual/Palatal จะขยับไปทางเดียวกันในฟิล์ม',
      'O-B (Opposite Buccal): วัตถุด้าน Buccal/Labial จะขยับไปในทิศตรงข้ามกับการเลื่อนหลอดเอกซเรย์',
      'ใช้แยกคลองรากซ้อนทับ (เช่น MB2 ใน Maxillary Molar หรือ Mesial Canals ของฟันกรามล่าง)',
      'ใช้แยก Internal vs External Resorption: External จะขยับแยกออกจากแนวคลองรากเมื่อเปลี่ยนมุมถ่าย',
    ],
    citation: {
      adaptedFrom:
        'Clark CA (Proc R Soc Med 1909); White SC, Pharoah MJ. Oral Radiology: Principles and Interpretation (8th ed.); Cohen’s Pathways of the Pulp (12th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-posselt-envelope',
    type: 'svg',
    diagramKey: 'posselt-envelope',
    topicIds: ['TMD-Mandibular-Kinetics-Posselt', 'TMD-Occlusal-Schemes-Splints'],
    specialtyBadge: 'Occlusion & TMD',
    title: 'Posselt’s Envelope of Motion (Sagittal Border Movements of Mandible)',
    caption:
      'ขอบเขตการเคลื่อนไหวสูงสุดของจุดปลายฟันตัดล่างในระนาบ Sagittal แสดงจุด CR, CO, Edge-to-Edge, Protrusion และการหมุน vs เลื่อนของข้อต่อขากรรไกร',
    keyPoints: [
      'ช่วงอ้าปากจาก CR ~20–25 mm แรกเป็นการหมุน (Pure Rotation) ที่ Terminal Hinge Axis ใน Lower TMJ Compartment',
      'อ้าปากกว้างต่อ (สูงสุด 40–55 mm) ใช้การเลื่อน (Translation) ของ Condyle-Disc Complex ใน Upper Compartment',
      'ขอบเขตด้านบนจากหลังไปหน้า: CR (1) ➔ CO/MIP (2) ➔ Edge-to-Edge (3) ➔ Max Protrusion (4)',
      'Postural Rest Position (r) อยู่ใต้ CO/MIP 2–4 mm (Freeway Space) ซึ่งเป็นตำแหน่งเริ่มของเส้นทางอ้าปากปกติ (Habitual)',
    ],
    citation: {
      adaptedFrom:
        'Posselt U (Acta Odontol Scand 1952); Okeson JP. Management of Temporomandibular Disorders and Occlusion (8th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-campers-vdo',
    type: 'svg',
    diagramKey: 'campers-interpupillary-vdo',
    topicIds: ['Pros-Jaw-Relations-Occlusion', 'Pros-Complete-Denture-Anatomy'],
    specialtyBadge: 'Prosthodontics',
    title: 'ระนาบสบฟันฟันเทียมทั้งปาก (Camper’s & Interpupillary Line) และ Freeway Space',
    caption:
      'เกณฑ์ตั้งระนาบแท่นขี้ผึ้ง (Maxillary Wax Rim) ด้านหน้าและด้านหลัง เทียบกับ Frankfort Horizontal และสูตรคำนวณมิติแนวดิ่งขณะสบฟัน (VDO)',
    keyPoints: [
      'ด้านหน้า (Frontal): ระนาบสบฟันหน้าขนาน (∥) กับ Interpupillary Line',
      'ด้านข้าง (Lateral): ระนาบสบฟันหลังขนาน (∥) กับ Camper’s Line (Ala–Tragus Line) — ไม่ใช่ Frankfort Horizontal',
      'VDR (Rest) − VDO (Occluding) = Freeway Space ปกติ 2–4 mm (ตรวจด้วย /s/ Closest Speaking Space 1–2 mm)',
      'VDO สูงเกิน ➔ ฟันกระทบกันดัง (Clicking) / ปวดกล้ามเนื้อ; VDO ต่ำเกิน ➔ มุมปากตก (Angular Cheilitis)',
    ],
    citation: {
      adaptedFrom:
        'Zarb GA, Hobkirk J, Eckert S, Jacob R. Prosthodontic Treatment for Edentulous Patients (13th–14th ed.); Glossary of Prosthodontic Terms (GPT-9/10)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-biostat-2x2',
    type: 'svg',
    diagramKey: 'biostat-2x2-diagnostic',
    topicIds: ['Community-Biostatistics-Diagnostic-Tests', 'Community-Study-Designs-Hypothesis'],
    specialtyBadge: 'Community & Biostat',
    title: 'ตารางคัดกรอง 2×2 (Diagnostic Test Table) & ผลของ Prevalence ต่อ PPV/NPV',
    caption:
      'สรุปสูตรคำนวณ Sensitivity, Specificity, PPV, NPV และความแตกต่างระหว่างคุณสมบัติคงที่ของชุดตรวจกับค่าทำนายผลที่เปลี่ยนตามความชุกของโรค',
    keyPoints: [
      'Sensitivity = TP/(TP+FN) [คำนวณแนวตั้งคอลัมน์เป็นโรค] ➔ ใช้ Rule Out โรค (SnNout)',
      'Specificity = TN/(FP+TN) [คำนวณแนวตั้งคอลัมน์ไม่เป็นโรค] ➔ ใช้ Rule In โรค (SpPin)',
      'PPV = TP/(TP+FP) และ NPV = TN/(FN+TN) [คำนวณแนวนอนตามผล Test]',
      'เมื่อ Prevalence เพิ่มขึ้น: PPV สูงขึ้น และ NPV ต่ำลง — แต่ Sensitivity และ Specificity คงที่เสมอ!',
    ],
    citation: {
      adaptedFrom:
        'Celentano DD, Szklo M. Gordis Epidemiology (6th ed.); Burt & Eklund’s Dentistry, Dental Practice, and the Community (7th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  // ═══════════════════════════════════════════════════
  // PHASE 4B: CURATED OPEN-LICENSE CLINICAL & RADIOGRAPH PHOTOS
  // ═══════════════════════════════════════════════════
  {
    id: 'fig-photo-leukoplakia',
    type: 'photo',
    mediaKind: 'clinical',
    imageUrl: '/images/lecture-figures/leukoplakia.jpg',
    topicIds: ['OralMed-Premalignant-Malignancy'],
    specialtyBadge: 'Oral Medicine',
    title: 'Homogeneous Leukoplakia (รอยโรคสีขาวขูดไม่ออก)',
    caption:
      'ปื้นสีขาวขอบเขตชัดบนเยื่อบุช่องปากที่ไม่สามารถขูดออกได้ และไม่สามารถวินิจฉัยแยกเป็นโรคอื่นเฉพาะเจาะจงได้ (Clinical Diagnosis of Exclusion)',
    keyPoints: [
      'Non-scrapable white plaque ต้องซักประวัติสูบบุหรี่/เคี้ยวหมาก/แอลกอฮอล์ และแยกจาก Pseudomembranous Candidiasis ที่ขูดออกได้',
      'Non-homogeneous (Erythroleukoplakia / Verrucous / PVL) มีโอกาสกลายเป็นมะเร็ง (Malignant Transformation) สูงกว่า Homogeneous มาก',
      'รอยโรคที่อยู่เกิน 2 สัปดาห์หลังกำจัดสิ่งระคายเคือง (2-Week Rule) ➔ ต้องทำ Incisional Biopsy ทันที',
    ],
    citation: {
      author: 'dozenist (UTHSC College of Dentistry)',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY-SA 3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Leukoplakia02-04-06.jpg',
      adaptedFrom: 'Neville BW et al. Oral and Maxillofacial Pathology (5th ed.); WHO 2020/2021 OPMD Classification',
    },
  },
  {
    id: 'fig-photo-oscc-tongue',
    type: 'photo',
    mediaKind: 'clinical',
    imageUrl: '/images/lecture-figures/oscc-tongue.jpg',
    topicIds: ['OralMed-Premalignant-Malignancy'],
    specialtyBadge: 'Oral Oncology',
    title: 'Oral Squamous Cell Carcinoma (OSCC) บริเวณขอบข้างลิ้น',
    caption:
      'แผลเรื้อรัง/ก้อนเนื้อขอบนูนแข็ง (Indurated, Rolled Border) บริเวณ Lateral Border of Tongue ซึ่งเป็นตำแหน่งที่พบ OSCC ในช่องปากบ่อยที่สุด',
    keyPoints: [
      'High-Risk Sites ของ OSCC: Lateral / Ventral Tongue และ Floor of Mouth (ต้องดึงลิ้นตรวจทุกครั้ง!)',
      'ลักษณะคลินิกเตือนภัย: แผลไม่หายเกิน 2 สัปดาห์, ขอบยกนูนแข็ง (Rolled & Indurated Margin), ยึดติดเนื้อเยื่อลึก หรือมีเลือดออกง่าย',
      'การวินิจฉัยยืนยันมาตรฐาน (Gold Standard) คือ Incisional Biopsy จากขอบรอยโรคที่มีเนื้อดีติดด้วย',
    ],
    citation: {
      author: 'Dikkisherpa5',
      sourceName: 'Wikimedia Commons',
      license: 'CC0 1.0 (Public Domain)',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Carcinomatongue.jpg',
      adaptedFrom: 'Neville BW et al. Oral and Maxillofacial Pathology (5th ed.); TNM AJCC 8th ed.',
    },
  },
  {
    id: 'fig-photo-oral-lichen-planus',
    type: 'photo',
    mediaKind: 'clinical',
    imageUrl: '/images/lecture-figures/oral-lichen-planus.jpg',
    topicIds: ['OralMed-Vesiculobullous-Ulcers'],
    specialtyBadge: 'Oral Medicine',
    title: 'Reticular Oral Lichen Planus & Wickham’s Striae ที่กระพุ้งแก้ม',
    caption:
      'เส้นลายร่างแหสีขาว (Wickham’s Striae) สานกันบนเยื่อบุกระพุ้งแก้ม มักพบสมมาตรทั้ง 2 ข้าง (Bilateral Buccal Mucosa) จากกลไก Cell-Mediated Immunity ต่อ Basal Cells',
    keyPoints: [
      'Reticular OLP: เส้นลายร่างแหสีขาว (Wickham’s striae) มักไม่มีอาการ — Erosive OLP: แผลแดง/ปวดแสบ ต้องรักษาด้วย Topical Corticosteroid',
      'Histopathology: Saw-tooth rete ridges, Basal cell hydropic degeneration (Civatte bodies), Band-like T-cell infiltrate',
      'Direct Immunofluorescence (DIF): Shaggy Fibrinogen deposition บริเวณ Basement Membrane Zone',
    ],
    citation: {
      author: 'Ian Furst',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lichen_planus.jpg',
      adaptedFrom: 'Neville BW et al. Oral and Maxillofacial Pathology (5th ed.); Glick M. Burket’s Oral Medicine (13th ed.)',
    },
  },
  {
    id: 'fig-photo-aphthous-ulcer',
    type: 'photo',
    mediaKind: 'clinical',
    imageUrl: '/images/lecture-figures/aphthous-ulcer.jpg',
    topicIds: ['OralMed-Vesiculobullous-Ulcers'],
    specialtyBadge: 'Oral Medicine',
    title: 'Recurrent Aphthous Stomatitis (RAU) บนเยื่อบุไม่ยึดติดกระดูก',
    caption:
      'แผลกลม/รีตื้น ปกคลุมด้วยแผ่นเหลืองเทา (Fibrinous Pseudomembrane) ล้อมด้วยขอบแดง (Erythematous Halo) บนเยื่อบุริมฝีปาก (Non-keratinized Movable Mucosa)',
    keyPoints: [
      'จำแนกตำแหน่งสำคัญในข้อสอบ: RAU เกิดบน Non-keratinized Movable Mucosa (ริมฝีปาก, กระพุ้งแก้ม, ใต้ลิ้น)',
      'ตรงข้ามกับ Recurrent Herpes Labialis / Intraoral HSV ที่เกิดบน Keratinized Fixed Mucosa (Hard Palate, Attached Gingiva)',
      'Minor RAU (< 1 cm) หายเองใน 7–14 วันไม่มีแผลเป็น; Major RAU (> 1 cm) อยู่ได้นานเป็นสัปดาห์และเกิดแผลเป็น',
    ],
    citation: {
      author: 'DermNetNZ',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aphthous_stomatitisNZ.jpg',
      adaptedFrom: 'Glick M. Burket’s Oral Medicine (13th ed.); Neville BW et al. Oral Pathology (5th ed.)',
    },
  },
  {
    id: 'fig-photo-dentigerous-cyst',
    type: 'photo',
    mediaKind: 'radiograph',
    isRadiograph: true,
    imageUrl: '/images/lecture-figures/dentigerous-cyst-opg.jpg',
    topicIds: ['OralMed-Odontogenic-Cysts-Tumors'],
    specialtyBadge: 'Oral Radiology & Path',
    title: 'Dentigerous (Follicular) Cyst รอบตัวฟันคุด #48 (ภาพรังสี OPG)',
    caption:
      'เงาดำขอบชัด (Well-defined Unilocular Radiolucency) ล้อมรอบตัวฟันคุดล่างขวา (#48) โดยมีขอบซีสต์ยึดติดพอดีที่บริเวณ CEJ ของฟันที่ไม่ขึ้น',
    keyPoints: [
      'ข้อสังเกตสำคัญ: Unilocular radiolucency รอบ Crown ของ Unerupted/Impacted Tooth และยึดติดที่ Cementoenamel Junction (CEJ)',
      'ช่อง Follicular space ปกติ ≤ 2.5–3.0 mm (ถ้ากว้างกว่า ~3–4 mm และมี Corticated border ให้สงสัย Dentigerous Cyst)',
      'Differential Diagnosis สำคัญ: Odontogenic Keratocyst (OKC) และ Unicystic Ameloblastoma (ต้องส่งตรวจชิ้นเนื้อยืนยัน!)',
    ],
    citation: {
      author: 'Coronation Dental Specialty Group (annotated by Jbarta)',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY 3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:JawCyst_(with_arrows).jpg',
      adaptedFrom: 'White SC, Pharoah MJ. Oral Radiology (8th ed.); WHO Classification of Odontogenic Tumours (5th ed.)',
    },
  },
  {
    id: 'fig-photo-okc-histopath',
    type: 'photo',
    mediaKind: 'histopath',
    imageUrl: '/images/lecture-figures/okc-histopath.jpg',
    topicIds: ['OralMed-Odontogenic-Cysts-Tumors'],
    specialtyBadge: 'Oral Pathology',
    title: 'Odontogenic Keratocyst (OKC) — ลักษณะจุลพยาธิวิทยาเฉพาะตัว',
    caption:
      'เยื่อบุผิวหนาสมมาตร 6–8 ชั้น ผิวบนย่นเป็นคลื่น (Corrugated Parakeratinized Surface) และเซลล์ฐานเรียงตัวเป็นรั้วนิวเคลียสติดสีเข้ม (Palisaded Hyperchromatic Basal Layer)',
    keyPoints: [
      '4 คีย์เวิร์ดจุลพยาธิวิทยาของ OKC: Uniform 6–8 cells, Corrugated Parakeratin, Palisaded Hyperchromatic Basal Layer (Tombstone), Flat EP-CT Interface (ไม่มี Rete Ridges)',
      'ทางภาพรังสีโตตามแนวหน้า-หลัง (Anteroposterior) ในโพรงกระดูกขากรรไกรโดยขยายด้านแก้ม-ลิ้นน้อย',
      'ยีนก่อโรคคือ PTCH1 Mutation — หากพบ Multiple OKCs + Bifid Ribs + Basal Cell Carcinomas ➔ Gorlin-Goltz Syndrome',
    ],
    citation: {
      author: 'Nephron',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY-SA 3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Keratocystic_odontogenic_tumour_-_2_-_high_mag.jpg',
      adaptedFrom: 'Neville BW et al. Oral and Maxillofacial Pathology (5th ed.); WHO Head and Neck Tumours (5th ed.)',
    },
  },
  {
    id: 'fig-photo-ranula',
    type: 'photo',
    mediaKind: 'clinical',
    imageUrl: '/images/lecture-figures/ranula.jpg',
    topicIds: ['OralMed-Salivary-Gland-Pathology'],
    specialtyBadge: 'Salivary Gland',
    title: 'Ranula (ก้อนถุงน้ำใต้ลิ้นฝั่งเดียวที่พื้นช่องปาก)',
    caption:
      'ก้อนบวมสีฟ้าอมม่วงใส (Translucent Bluish Swelling) ที่พื้นช่องปากด้านเดียว มักเกิดจากการฉีกขาดของท่อต่อมน้ำลาย Sublingual Gland (Mucus Extravasation)',
    keyPoints: [
      'สาเหตุหลักเกิดจาก Trauma/Rupture ของ Sublingual Gland duct ➔ Mucin รั่วออกนอกท่อ (ไม่มี Epithelial Lining จึงเป็น Pseudocyst)',
      'Simple Ranula อยู่เหนือกล้ามเนื้อ Mylohyoid ➔ รักษาด้วย Marsupialization หรือผ่าตัด Sublingual Gland ออก (ลดการกลับเป็นซ้ำ)',
      'Plunging (Cervical) Ranula ทะลุ/อ้อมขอบหลัง Mylohyoid ลงคอ (Submandibular Space) ➔ ต้องเอา Sublingual Gland ออก',
    ],
    citation: {
      author: 'Klaus D. Peter',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY 2.0 DE',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ranula.jpg',
      adaptedFrom: 'Neville BW et al. Oral and Maxillofacial Pathology (5th ed.)',
    },
  },
  {
    id: 'fig-photo-impacted-third-molar',
    type: 'photo',
    mediaKind: 'radiograph',
    isRadiograph: true,
    imageUrl: '/images/lecture-figures/impacted-wisdom-opg.jpg',
    topicIds: ['OMFS-Impacted-Teeth'],
    specialtyBadge: 'Oral Surgery (OMFS)',
    title: 'ภาพรังสี OPG ฟันคุดกรามซี่ที่ 3 บน-ล่าง (Winter’s & Pell-Gregory)',
    caption:
      'ตัวอย่างการประเมินมุมเอียง (Winter’s Angulation), ระดับความลึกและพื้นที่ Ramus (Pell & Gregory) รวมถึงความสัมพันธ์กับ Inferior Alveolar Canal บนภาพรังสีพาโนรามิก',
    keyPoints: [
      'ประเมิน Winter’s Angulation (เทียบแกนซี่ 7 กับ 8): ฟันล่าง Mesioangular พบบ่อยสุด/ง่ายสุด, Distoangular ผ่ายากสุด (ระวัง Ramus)',
      'ฟันบนกลับกัน! Distoangular ผ่าง่ายสุด ส่วน Mesioangular ยากสุด (เสี่ยงชนราก Distal ซี่ 7 / Maxillary Sinus)',
      '7 Red Flags ใกล้เส้นประสาท IAN (Rood & Shehab): Darkening of Root, Deflection/Narrowing of Root, Interruption of White Line, Diversion/Narrowing of Canal',
    ],
    citation: {
      author: 'Ka-ho Chu',
      sourceName: 'Wikimedia Commons',
      license: 'Public Domain',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Impacted_wisdom_teeth.jpg',
      adaptedFrom: 'Hupp JR, Ellis E, Tucker MR. Contemporary Oral and Maxillofacial Surgery (7th ed.)',
    },
  },
  {
    id: 'fig-photo-periapical-abscess-xray',
    type: 'photo',
    mediaKind: 'radiograph',
    isRadiograph: true,
    imageUrl: '/images/lecture-figures/periapical-abscess-xray.jpg',
    topicIds: ['Endo-Pulp-Periapical-Diagnosis'],
    specialtyBadge: 'Endodontics',
    title: 'Periapical Radiolucency & Lamina Dura Loss บริเวณปลายรากฟัน #36',
    caption:
      'ภาพรังสีรอบปลายรากฟันกรามล่างซี่ที่ 1 (#36) แสดงเงาดำรอบปลายรากและบริเวณ Furcation ร่วมกับ Lamina Dura ขาดหาย (บ่งชี้ Necrotic Pulp + Apical Periodontitis)',
    keyPoints: [
      'ฟันที่ผุลึก/บูรณะใหญ่จน Pulp Necrosis จะไม่ตอบสนองต่อ Cold Test และ EPT (แต่ถ้ามี Multi-rooted อาจมีบางคลองยังเหลือเนื้อเยื่อ)',
      'Lamina Dura ขาดตอนต่อเนื่องไปกับเงาดำปลายราก (Apical Radiolucency) ชี้ไปทาง Endodontic Origin มากกว่า Periodontal Abscess',
      'AAE Diagnosis: Pulp Necrosis + Symptomatic/Asymptomatic Apical Periodontitis หรือ Chronic Apical Abscess (ถ้ามี Sinus Tract)',
    ],
    citation: {
      author: 'Coronation Dental Specialty Group',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY-SA 3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Abscessed_tooth_periapical_radiograph.jpg',
      adaptedFrom: 'Berman LH, Hargreaves KM. Cohen’s Pathways of the Pulp (12th ed.); AAE Diagnostic Terminology (2009)',
    },
  },
  {
    id: 'fig-photo-drug-gingival-enlargement',
    type: 'photo',
    mediaKind: 'clinical',
    imageUrl: '/images/lecture-figures/drug-gingival-enlargement.png',
    topicIds: ['Perio-Drug-Induced-Enlargement'],
    specialtyBadge: 'Periodontology',
    title: 'Drug-Induced Gingival Enlargement จากยา Amlodipine (CCB)',
    caption:
      'เหงือกบริเวณ Interdental Papilla บวมโตเป็นก้อนแน่นสีชมพู (Firm, Lobulated, Fibrotic Gingival Enlargement) ซึ่งพบคลาสสิกจากยากลุ่ม Phenytoin, CCBs หรือ Cyclosporine',
    keyPoints: [
      '3 กลุ่มยาที่ออกสอบบ่อย: Phenytoin (50% สูงสุด), Calcium Channel Blockers (Nifedipine, Amlodipine), Cyclosporine A',
      'มักเริ่มโตที่ Interdental Papilla ด้านหน้า (Anterior Labial) มี Pseudopocket (อย่าลืมหักส่วน Overgrowth ออกเวลาคำนวณ CAL!)',
      'ลำดับการรักษา: 1) OHI + SRP ลดการอักเสบจาก Plaque ➔ 2) ปรึกษาแพทย์พิจารณาสลับยา ➔ 3) Gingivectomy หากยังมีก้อนพังผืดเหลือ',
    ],
    citation: {
      author: 'Pavlic V, Zubovic N, Ilic S, Adamovic T',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY 3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Amlodipine_side_effect.png',
      adaptedFrom: 'Newman MG, Takei HH, Klokkevold PR, Carranza FA. Newman and Carranza’s Clinical Periodontology (13th ed.)',
    },
  },
  {
    id: 'fig-photo-dental-fluorosis',
    type: 'photo',
    mediaKind: 'clinical',
    imageUrl: '/images/lecture-figures/dental-fluorosis.png',
    topicIds: ['Pedia-Young-Permanent-Teeth', 'Pedia-Fluoride-Pharmacology-Toxicity'],
    specialtyBadge: 'Pedodontics',
    title: 'Dental Fluorosis ลักษณะ Diffuse White Opacities สมมาตรสองข้าง',
    caption:
      'ลายขาวขุ่นกระจายตัวไม่คมชัด (Diffuse Snow-flake / Striated Opacities) แบบสมมาตรสองข้างตามแนวการสร้างเคลือบฟันในเวลาเดียวกัน แยกจาก MIH ที่มักมีขอบเขตชัด',
    keyPoints: [
      'Fluorosis vs MIH: Fluorosis = Diffuse opacity, สมมาตร (Bilateral/Homologous), เสี่ยงที่ฟันหน้าบน/ฟันกรามน้อยถ้าได้ F⁻ เกินช่วงอายุ < 6–8 ปี',
      'MIH (Molar Incisor Hypomineralization) = Demarcated opacity (ขอบชัดขาว/เหลือง/น้ำตาล) + ไม่จำเป็นต้องสมมาตร + มี Post-eruptive Breakdown',
      'การวัดระดับ (Dean’s Index): พิจารณา 2 ซี่ที่รุนแรงสุด แล้วใช้คะแนนของซี่ที่ “รุนแรงน้อยกว่า” (Lesser Score Rule)',
    ],
    citation: {
      author: 'Matthew Ferguson 57',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dental_fluorosis_(mild).png',
      adaptedFrom: 'Casamassimo PS et al. Pediatric Dentistry: Infancy through Adolescence (6th ed.); WHO Oral Health Surveys (5th ed.)',
    },
  },
  {
    id: 'fig-photo-gerd-erosion',
    type: 'photo',
    mediaKind: 'clinical',
    imageUrl: '/images/lecture-figures/gerd-dental-erosion.jpg',
    topicIds: ['Operative-NCCL-Hypersensitivity'],
    specialtyBadge: 'Operative Dentistry',
    title: 'Intrinsic Dental Erosion (กรดไหลย้อน GERD) ด้าน Palatal ฟันบน',
    caption:
      'ผิวเคลือบฟันด้าน Palatal และ Occlusal สึกเรียบเป็นแอ่ง (Saucer/Cupped-out Lesions) จนเห็นเนื้อ Dentin สีเหลืองและขอบวัสดุอุดลอยสูงกว่าฟันข้างเคียง',
    keyPoints: [
      'Intrinsic Erosion (กรดจากกระเพาะ: GERD / Bulimia nervosa) ➔ ทำลายด้าน Palatal ของฟันหน้าบนและด้าน Occlusal ฟันหลัง',
      'Extrinsic Erosion (น้ำอัดลม/น้ำผลไม้รสเปรี้ยว) ➔ ทำลายด้าน Buccal/Labial ของฟันหน้าบน',
      'แยก NCCL 3 ชนิด: Abrasion (ร่องรูปตัว V คม จากแปรงฟัน), Erosion (แอ่งมนเรียบ จากกรด), Abfraction (รูปลิ่มขอบคม ที่คอฟันจากแรงสบฟันเอียง)',
    ],
    citation: {
      author: 'Dr. A. Dickson',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY 2.5',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tooth_erosion_caused_by_GERD.jpg',
      adaptedFrom: 'Ritter AV, Boushell LW, Walter R. Sturdevant’s Art and Science of Operative Dentistry (7th ed.)',
    },
  },
  // ═══════════════════════════════════════════════════
  // PHASE 4C: SVG TEXTBOOK DIAGRAMS SET 2 (COMPLETING ALL 11 SPECIALTIES)
  // ═══════════════════════════════════════════════════
  {
    id: 'fig-ortho-ceph-landmarks',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'ortho-cephalometric-landmarks',
    topicIds: ['Ortho-Cephalometric-Analysis'],
    specialtyBadge: 'Orthodontics',
    title: 'Lateral Cephalometric Landmarks, Reference Planes & Steiner Norms',
    caption:
      'ตำแหน่งจุดสำคัญทางเซฟาโลเมตรี (S, N, Po, Or, A, B, Go, Me) พร้อมค่าปกติ SNA (~82°), SNB (~80°), ANB (~2°) และมุมแนวดิ่ง SN-MP / FMA',
    keyPoints: [
      'SNA = 82° ± 2° (Maxilla เทียบ S–N) และ SNB = 80° ± 2° (Mandible เทียบ S–N)',
      'ANB = 2° ± 2°: 0°–4° = Skeletal Class I | > 4° = Class II | < 0° = Class III',
      'ใช้ Wits Appraisal (จาก Occlusal Plane) ช่วยประเมินเมื่อ S–N เอียงผิดปกติ',
      'FMA (~25°) และ SN–MP (~32°) สูง = Hyperdivergent (หน้ายาว/Open bite); ต่ำ = Hypodivergent',
    ],
    citation: {
      adaptedFrom:
        'Proffit WR, Fields HW, Larson BE, Sarver DM. Contemporary Orthodontics (6th ed.); Steiner CC (Am J Orthod 1953)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-ortho-scammon-growth',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'ortho-scammon-growth-curves',
    topicIds: ['Ortho-Craniofacial-Growth', 'Ortho-Biomechanics-Tooth-Movement'],
    specialtyBadge: 'Craniofacial Growth',
    title: 'Scammon’s Growth Curves & ลำดับการเจริญของกระดูกขากรรไกร',
    caption:
      'เปรียบเทียบอัตราการโตของเนื้อเยื่อ 4 ระบบ (Neural, Lymphoid, General, Genital) และความเชื่อมโยงกับการเจริญของ Cranial Vault, Maxilla และ Mandible',
    keyPoints: [
      'Neural Curve (Cranial Vault/Base): โตเร็วมาก ~90% ตั้งแต่อายุ 6–7 ปี',
      'General / Somatic Curve: มี Pubertal Growth Spurt ชัดเจน ➔ ขากรรไกรล่าง (Mandible) โตตามกราฟนี้',
      'Lymphoid Curve (Tonsils/Adenoids): พุ่งสูง ~190–200% ตอนอายุ 10–12 ปี แล้วฝ่อลดลงเองในวัยรุ่น',
      'ลำดับการหยุดเจริญเติบโต: Transverse ➔ Anteroposterior ➔ Vertical; Spheno-occipital Synchondrosis ปิดช้าสุด (~15–20 ปี)',
    ],
    citation: {
      adaptedFrom:
        'Scammon RE (1930); Proffit WR et al. Contemporary Orthodontics (6th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-pros-kennedy-rpi',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'pros-kennedy-rpi-biomechanics',
    topicIds: [
      'Pros-RPD-Design-Biomechanics',
      'Pros-RPD-Classification-Surveying',
      'Pros-RPD-Components-Biomechanics',
    ],
    specialtyBadge: 'Removable Pros (RPD)',
    title: 'Kennedy Classification, RPI System & กฎ 7–8 mm ของ Lingual Bar',
    caption:
      'เกณฑ์จำแนกซี่ฟันหายของ Kennedy (Class I–IV), หลักการออกแบบ RPI เพื่อลด Torque บนซี่หลักฟันเทียมท้ายอิสระ และเกณฑ์เลือก Lingual Bar vs Lingual Plate',
    keyPoints: [
      'Applegate’s Rule: ช่องว่างที่อยู่ท้ายสุด (Most Posterior) เป็นตัวกำหนด Class เสมอ — และ Class IV ห้ามมี Modification!',
      'RPI = Mesial Rest + Distal Proximal Plate + I-Bar (0.01" @ Mid-B/MB Undercut) เมื่อแรงกดลงฐานฟันเทียม I-Bar จะปลดตัวออก ไม่ดึงบิดซี่หลัก',
      'Lingual Bar ใช้เมื่อระยะจาก Marginal Gingiva ถึง Floor of Mouth ≥ 7–8 mm (ถ้าน้อยกว่า เช่น 6 mm ➔ เลือก Lingual Plate)',
      'Class I / II เป็น Dual Support (Tooth + Mucosa-borne) ต้องมี Indirect Retainer ตั้งฉากด้านหน้าของ Fulcrum Line',
    ],
    citation: {
      adaptedFrom:
        'Carr AB, Brown DT. McCracken’s Removable Partial Prosthodontics (13th ed.); Phoenix RD et al. Stewart’s Clinical Removable Partial Prosthodontics (4th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-pros-implant-3d',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'pros-implant-3d-safety',
    topicIds: ['Pros-Dental-Implants', 'Pros-Fixed-Tooth-Preparation'],
    specialtyBadge: 'Implantology',
    title: 'ระยะปลอดภัย 3 มิติของรากเทียม (3D Implant Safety) & Stability Dip',
    caption:
      'เกณฑ์ระยะห่างขั้นต่ำรอบรากเทียมต่อฟันข้างเคียง รากเทียมใกล้กัน กระดูกแก้ม และเส้นประสาท IAN พร้อมกราฟการเปลี่ยนแปลงจาก Primary สู่ Secondary Stability',
    keyPoints: [
      'ระยะปลอดภัย: ฟัน–รากเทียม ≥ 1.5 mm | รากเทียม–รากเทียม ≥ 3.0 mm | เหนือ IAN Canal ≥ 2.0 mm | Buccal Bone ≥ 2.0 mm',
      'Implant ไม่มี PDL ➔ ไม่มี Shock Absorption, ความรู้สึก Tactile น้อยกว่าฟันจริง, และไฟเบอร์เหงือกล้อมวงกลม (Circular Fibers)',
      'Stability Dip เกิดในช่วงสัปดาห์ที่ 2–4 หลังฝังรากเทียม (Primary Mechanical ลดลง ขณะที่ Secondary Osseointegration กำลังสร้าง)',
      'Peri-implant Mucositis (เลือดออกโดยยังไม่ละลายกระดูก) vs Peri-implantitis (อักเสบ + Progressive Bone Loss)',
    ],
    citation: {
      adaptedFrom:
        'Buser D, Martin W, Belser UC (Int J Oral Maxillofac Implants 2004); Misch CE. Contemporary Implant Dentistry (4th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-omfs-lefort',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'omfs-lefort-fractures',
    topicIds: ['OMFS-Maxillofacial-Trauma'],
    specialtyBadge: 'Oral Surgery (OMFS)',
    title: 'แนวกระดูกแตกใบหน้าส่วนกลาง (Le Fort I, II, III) & ATLS Red Flags',
    caption:
      'เส้นแนวแตกของ Le Fort I (Horizontal), II (Pyramidal) และ III (Craniofacial Dysjunction) พร้อมสัญญาณอันตรายฐานกะโหลกแตกและลำดับ ATLS ABCDE',
    keyPoints: [
      'ข้อสอบมักถาม: Le Fort ทั้ง 3 ระดับ ต้องมีการหักผ่าน Pterygoid Plates ด้านหลังเสมอ!',
      'Le Fort I = ขยับเฉพาะเพดานปากและฟันบน | Le Fort II = ขยับดั้งจมูก + ขอบเบ้าตาล่าง | Le Fort III = ขยับถึง Lateral Orbital Rim + Zygoma',
      'สัญญาณอันตรายฐานกะโหลกแตก: CSF Rhinorrhea (ตรวจ Ring/Halo Sign), Raccoon Eyes (Periorbital Ecchymosis), Battle’s Sign (หลังใบหู)',
      'ลำดับช่วยชีวิต ATLS Primary Survey ต้องทำ ABCDE (Airway + C-Spine Protection) ก่อนจัดการกระดูกขากรรไกรแตกเสมอ',
    ],
    citation: {
      adaptedFrom:
        'Hupp JR, Ellis E, Tucker MR. Contemporary Oral and Maxillofacial Surgery (7th ed.); Fonseca RJ. Oral and Maxillofacial Trauma (4th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-pedia-space-maintainers',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'pedia-space-maintainers',
    topicIds: ['Pedia-Space-Maintenance', 'Ortho-Space-Analysis-Appliances'],
    specialtyBadge: 'Pedo & Interceptive',
    title: 'ผังเลือกใช้เครื่องมือกันที่ฟัน (Space Maintainers) & Leeway / Primate Space',
    caption:
      'เกณฑ์เลือก Band & Loop, Distal Shoe, LLHA และ Nance/TPA ตามจำนวนฟันที่สูญเสียและช่วงอายุฟันขึ้น พร้อมค่า Leeway Space และตำแหน่ง Primate Space',
    keyPoints: [
      'เสีย E ก่อนฟัน 6 ขึ้น ➔ ต้องใช้ Distal Shoe (ข้อห้ามสำคัญ: ผู้ป่วยเสี่ยง Infective Endocarditis, Hemophilia, ภูมิคุ้มกันบกพร่อง)',
      'LLHA (Lower Lingual Holding Arch) ใช้เมื่อเสียฟันหลังล่าง 2 ข้าง และต้องรอให้ฟันตัดแท้ล่างขึ้นครบแล้วจึงติดได้',
      'Leeway Space of Nance: ขากรรไกรบน 0.9 mm/ข้าง | ขากรรไกรล่าง 1.7 mm/ข้าง (ใหญ่กว่ามาก!)',
      'Primate Space: ฟันบนอยู่ Mesial ต่อเขี้ยว (C), ฟันล่างอยู่ Distal ต่อเขี้ยว (C)',
    ],
    citation: {
      adaptedFrom:
        'Casamassimo PS et al. Pediatric Dentistry: Infancy through Adolescence (6th ed.); AAPD Guideline on Management of the Developing Dentition (2024)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-perio-cairo-gtr',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'perio-cairo-recession-gtr',
    topicIds: ['Perio-Mucogingival-Root-Coverage', 'Perio-Regeneration-GTR'],
    specialtyBadge: 'Periodontology',
    title: 'Cairo (2018) Recession Classification (RT1–RT3), Intrabony Defects & GTR',
    caption:
      'การจำแนกเหงือกร่นระบบ Cairo (RT1–RT3) เพื่อพยากรณ์ผลปิดรากฟัน คู่กับรูปร่างกระดูกเบ้าฟัน (1–3 ผนัง) และหลักการ Guided Tissue Regeneration',
    keyPoints: [
      'Cairo RT1 (ไม่มี Interproximal CAL Loss) ➔ คาดหวัง Complete Root Coverage 100% ได้; RT2 ได้เพียงบางส่วน; RT3 คาดเดาไม่ได้',
      'SCTG + Coronally Advanced Flap เป็น Gold Standard สำหรับ Root Coverage ส่วน FGG เน้นเพิ่ม Keratinized Attached Gingiva',
      'Intrabony Defect: 3-Wall Defect ให้ผลการฟื้นฟูเนื้อเยื่อ (GTR / Bone Graft / EMD) ดีที่สุดเพราะเหลือผนังส่งเลือดมากที่สุด',
      'GTR ใช้หลัก Epithelial Exclusion กันเซลล์เยื่อบุผิวและเนื้อเยื่อเกี่ยวพันที่โตไว เพื่อให้ PDL & Bone Cells สร้าง New Attachment',
    ],
    citation: {
      adaptedFrom:
        'Cairo F et al. (J Clin Periodontol 2011; AAP/EFP 2018); Newman and Carranza’s Clinical Periodontology (13th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากแนวทางมาตรฐาน)',
    },
  },
  {
    id: 'fig-law-forensic-dvi',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'law-forensic-dvi-consent',
    topicIds: [
      'Law-Forensic-Odontology-DVI',
      'Law-Dental-Council-Ethics-DVI',
      'Law-Health-Acts-PDPA-Consent',
      'Law-Sanatorium-Act',
    ],
    specialtyBadge: 'Forensic & Dental Law',
    title: 'INTERPOL DVI, Forensic Age Estimation & มาตรากฎหมายทันตกรรมไทย',
    caption:
      'สรุปหลักการพิสูจน์เอกลักษณ์บุคคล (Primary Identifiers, AM สีเหลือง vs PM สีชมพู), วิธีประมาณอายุจากฟัน (Demirjian vs Gustafson) และมาตรากฎหมายที่ออกสอบซ้ำ',
    keyPoints: [
      'INTERPOL DVI Primary Identifiers มี 3 อย่างเท่านั้น: Dental, Fingerprints, DNA (แบบฟอร์ม AM สีเหลือง, PM สีชมพู)',
      'พบ Non-explainable Discrepancy เพียงจุดเดียว (เช่น AM ถอนฟันไปแล้วแต่ PM ยังมีซี่นั้น) ➔ ต้องตัดออก (Exclusion) ทันที',
      'ประมาณอายุ: < 18 ปี ใช้ Demirjian 8-Stage จากฟิล์ม; ผู้ใหญ่ที่เสียชีวิต/ถอนฟันใช้ Gustafson 6 Criteria (Root Translucency แม่นสุด)',
      'กฎหมายไทยสำคัญ: พ.ร.บ. สุขภาพฯ ม.7/8/12, ป.อาญา ม.323 + PDPA ม.26 (Explicit Consent), เก็บเวชระเบียน ≥ 5 ปี, โฆษณา ม.38',
    ],
    citation: {
      adaptedFrom:
        'INTERPOL DVI Guide (2023); Demirjian A et al. (Hum Biol 1973); Gustafson G (JADA 1950); พ.ร.บ.วิชาชีพทันตกรรม / สถานพยาบาล / สุขภาพแห่งชาติ / PDPA',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากกฎหมายและมาตรฐานสากล)',
    },
  },
  // ═══════════════════════════════════════════════════
  // PHASE 4D: HIGH-YIELD CLINICAL & MECHANISTIC DIAGRAMS (SET 3)
  // ═══════════════════════════════════════════════════
  {
    id: 'fig-tmd-disc-displacement',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'tmd-disc-displacement',
    topicIds: ['TMD-DC-TMD-Diagnostic-Criteria', 'TMD-Masticatory-Muscle-Anatomy'],
    specialtyBadge: 'Occlusion & TMD',
    title: 'กลไก TMJ Disc Displacement (DDwR vs Closed Lock) & Lateral Pterygoid',
    caption:
      'เทียบตำแหน่ง Articular Disc บนหัว Condyle ในภาวะปกติ, Disc Displacement with Reduction (Reciprocal Click) และ Without Reduction (Closed Lock) พร้อมหน้าที่ 2 มัดของ Lateral Pterygoid',
    keyPoints: [
      'DDwR: Disc ปลิ้นหน้าตอนหุบ ➔ อ้าปากหัว Condyle กระโดดกลับเข้า Disc เกิด Opening Click + หุบปากเกิด Closing Click (Reciprocal) และขากรรไกรเฉกลับเข้ากลาง (Deviation)',
      'DDwoR (Closed Lock): Disc ติดอยู่หน้าตลอด ไม่กลับเข้า ➔ ไม่มีเสียง Click แล้ว แต่อ้าปากจำกัด (< 35–40 mm) และขากรรไกรเฉไปข้างที่เป็นตลอด (Deflection)',
      'Inferior Lateral Pterygoid ทำงานตอนอ้าปาก/ยื่นคาง; Superior Lateral Pterygoid ทำงานตอนกัดแน่น (Clenching)',
    ],
    citation: {
      adaptedFrom:
        'Schiffman E et al. DC/TMD Criteria (J Oral Facial Pain Headache 2014); Okeson JP. Management of Temporomandibular Disorders and Occlusion (8th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-perio-socransky-gracey',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'perio-socransky-gracey',
    topicIds: ['Perio-Etiology-Microbiology', 'Perio-Non-Surgical-Instrumentation'],
    specialtyBadge: 'Periodontology',
    title: 'Socransky Microbial Pyramid & มุมขูด Gracey Curette (70°)',
    caption:
      'ลำดับกลุ่มจุลชีพก่อโรคปริทันต์ (Red/Orange Complex และ A.a. JP2 Clone) คู่กับมุมตัด 70° และหลักการเลือกเบอร์เครื่องมือขูดหินน้ำลาย Gracey Curettes',
    keyPoints: [
      'Red Complex (P. gingivalis, T. forsythia, T. denticola) สัมพันธ์สูงสุดกับ BOP (+), Deep Pocket และการละลายกระดูก; Orange เป็นสะพานเชื่อม',
      'Aggregatibacter actinomycetemcomitans (JP2 clone) เด่นใน Molar-Incisor Grade C Periodontitis',
      'Gracey Curette ใบมีดทำมุม 70° ต่อก้าน (คมด้านเดียว!): มุมใช้งาน 45°–90° (ดีที่สุด ~70°); < 45° = Burnishing; > 90° = Curettage',
      'จำแม่นออกสอบ: #11–12 = Mesial ฟันหลัง | #13–14 = Distal ฟันหลัง | #7–8 = B/L ฟันหลัง',
    ],
    citation: {
      adaptedFrom:
        'Socransky SS et al. (J Clin Periodontol 1998); Newman and Carranza’s Clinical Periodontology (13th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-pedia-trauma-pulp',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'pedia-trauma-pulp-therapy',
    topicIds: ['Pedia-Dental-Traumatology', 'Pedia-Primary-Pulp-Therapy'],
    specialtyBadge: 'Pedodontics',
    title: 'ผังฉุกเฉินฟันกระแทกเด็ก (Intrusion/Avulsion) & Primary Pulp Therapy',
    caption:
      'การตัดสินใจรอดูอาการ vs ถอนฟันน้ำนมกระแทกฝัง (Apex Labial vs Palatal) กฎ Avulsion ฟันน้ำนม vs ฟันแท้ และแนวทางรักษาเนื้อเยื่อในฟันน้ำนม AAPD 2024–2025',
    keyPoints: [
      'Primary Intrusion: ถ้าปลายรากดันไปด้าน Labial (พ้นหน่อฟันแท้) ➔ รอขึ้นเอง; ถ้าดัน Palatal ชนหน่อฟันแท้ ➔ ถอนทันที!',
      'Primary Avulsion: ห้ามใส่กลับเด็ดขาด! | Permanent Avulsion: ใส่กลับ < 60 นาที (แช่ HBSS / นมเย็น) + Flexible Splint 2 สัปดาห์',
      'AAPD 2024–2025 Primary Pulpotomy: เลือก MTA / Biodentine เหนือ Formocresol; Deep caries ➔ IPT (> 90%), ห้ามทำ DPC ในฟันน้ำนมผุ!',
      'ข้อห้าม Pulpectomy ฟันน้ำนม: Acute Facial Cellulitis หรือ Internal/External Root Resorption > 1/3 ของความยาวราก',
    ],
    citation: {
      adaptedFrom:
        'IADT Dental Trauma Guidelines (Day et al., Dent Traumatol 2020); AAPD Reference Manual Pulp Therapy Guidelines (2024–2025)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากแนวทางมาตรฐาน)',
    },
  },
  {
    id: 'fig-omfs-anesthesia-exodontia',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'omfs-anesthesia-exodontia',
    topicIds: ['OMFS-Anesthesia-Techniques', 'OMFS-Exodontia-Biomechanics'],
    specialtyBadge: 'Oral Surgery (OMFS)',
    title: 'ตำแหน่งสกัดเส้นประสาทขากรรไกรล่าง, 3 หลัก Elevator & Forceps Quick-ID',
    caption:
      'เทียบตำแหน่งเป้าหมาย IANB, Vazirani-Akinosi และ Gow-Gates บน Ramus ด้านใน ภาวะแทรกซ้อน Facial Palsy/PSA Hematoma พร้อมหลักกลศาสตร์เครื่องมือถอนฟัน',
    keyPoints: [
      'IANB ฉีดเข้า Pterygomandibular Space — ถ้าแทงลึก/หลังเกินไปเข้า Parotid Gland จะโดน CN VII เกิดอัมพาตใบหน้าข้างเดียวชั่วคราว',
      'Vazirani-Akinosi ใช้เมื่ออ้าปากไม่ได้ (Trismus); Gow-Gates ฉีดสูงที่คอ Condyle บล็อกครบ CN V3 (รวม Long Buccal) เหมาะเมื่อ IANB ล้มเหลว',
      'PSA Block เสี่ยงเจาะ Pterygoid Venous Plexus ทำให้เกิด Hematoma แก้มบวมเร็ว; Cryer Elevator ใช้หลัก Wheel-and-Axle',
      'Forceps ยอดฮิต: #150 บน / #151 ล่าง / #23 Cowhorn (หนีบ Bifurcation ฟันกรามล่าง) / #88R-L (2 Beaks ด้าน Buccal ฟันกรามบน)',
    ],
    citation: {
      adaptedFrom:
        'Malamed SF. Handbook of Local Anesthesia (7th ed.); Hupp JR, Ellis E, Tucker MR. Contemporary Oral and Maxillofacial Surgery (7th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-operative-cfactor-adhesive',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'operative-cfactor-adhesive',
    topicIds: [
      'Operative-Composite-Resins',
      'Operative-Adhesive-Systems',
      'Operative-Pulp-Protection-Adhesive',
    ],
    specialtyBadge: 'Operative Dentistry',
    title: 'C-Factor (Bonded/Unbonded), Incremental Layering & Hybrid Layer',
    caption:
      'เปรียบเทียบค่า C-Factor ในโพรงฟัน Class I–V, เทคนิคอัดเรซินเป็นชั้นเฉียงเพื่อลดแรงหดตัว และความต่างระหว่าง Etch-and-Rinse กับ Self-Etch / 10-MDP',
    keyPoints: [
      'C-Factor = ผนังที่ยึดติด (Bonded) / ผนังอิสระ (Unbonded): Class I/V (5/1 = 5.0 สูงสุด!) vs Class IV (≈ 0.2 ต่ำสุด)',
      'Oblique Incremental Layering (หนา ≤ 2 mm/ชั้น) ลด C-Factor ต่อครั้งและป้องกันแสงส่องไม่ทะลุ (Camphorquinone @ 468–470 nm)',
      'Etch-and-Rinse ล้าง Smear Layer หมด ➔ ต้องทำ Wet Bonding กัน Collagen Collapse; Self-Etch ปรับเปลี่ยน Smear Layer ➔ เสียวฟันน้อยกว่า',
      '10-MDP สร้างพันธะเคมีกับ Ca2+ ใน Hydroxyapatite (และ Zirconia); ควร Selective Enamel Etch ที่ขอบเคลือบฟัน',
    ],
    citation: {
      adaptedFrom:
        'Feilzer AJ et al. (J Dent Res 1987); Nakabayashi N (1982); Ritter AV et al. Sturdevant’s Art and Science of Operative Dentistry (7th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-oralmed-vesiculobullous-dif',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'oralmed-vesiculobullous-dif',
    topicIds: ['OralMed-Vesiculobullous-Ulcers'],
    specialtyBadge: 'Oral Pathology & DIF',
    title: 'เทียบชั้นรอยแยก Histopathology & Direct Immunofluorescence (DIF)',
    caption:
      'แผนภาพแยก Pemphigus Vulgaris, Mucous Membrane Pemphigoid (MMP) และ Oral Lichen Planus ตามตำแหน่งชั้นเยื่อบุผิว, เซลล์สำคัญ และรูปแบบ DIF ที่ออกสอบทุกปี',
    keyPoints: [
      'Pemphigus Vulgaris: Intraepithelial (Suprabasal) Split + Acantholysis / Tzanck cells + DIF: Fish-net Intercellular IgG (ต้าน Desmoglein 3)',
      'MMP (Pemphigoid): Subepithelial Split (ทั้งชั้นเยื่อบุหลุดออกจาก CT) + DIF: Linear IgG & C3 ที่ BMZ (ต้องตรวจตาป้องกัน Symblepharon!)',
      'Oral Lichen Planus: Saw-tooth Rete Ridges + Band-like T-cell infiltrate + Civatte bodies + DIF: Shaggy Fibrinogen ที่ BMZ',
    ],
    citation: {
      adaptedFrom:
        'Neville BW et al. Oral and Maxillofacial Pathology (5th ed.); Glick M. Burket’s Oral Medicine (13th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-oralmed-opg-errors',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'oralmed-opg-positioning-errors',
    topicIds: ['OralMed-Oral-Radiology-Physics'],
    specialtyBadge: 'Oral Radiology',
    title: 'ความผิดพลาดการถ่ายภาพรังสีพาโนรามิก 4 ท่า (Panoramic Positioning Errors)',
    caption:
      'วิธีอ่านความบิดเบี้ยวบนภาพ OPG จากการวางตำแหน่งผู้ป่วยผิดพลาด: ยื่นหน้าเกิน ถอยหลังเกิน ก้มคางเกิน และเงยคางเกิน',
    keyPoints: [
      'ยื่นหน้าเกิน (Too Far Forward): ฟันหน้าแคบ/ผอม + Premolar ซ้อน + เงากระดูกสันหลัง (Spine) ซ้อนด้านข้าง',
      'ถอยหลังเกิน (Too Far Back): ฟันหน้ากว้าง/อ้วน + Condyle ตกขอบข้าง + Ghost image ของ Ramus',
      'ก้มคางเกิน (Chin Too Low): แนวสบโค้งลึกเป็นตัว V (Exaggerated Smile) + ปลายรากฟันหน้าล่างตัดขาด + Condyle ชิดขอบบน',
      'เงยคางเกิน (Chin Too High): แนวสบแบน/โค้งคว่ำ (Reverse Smile) + Hard Palate ซ้อนทับปลายรากฟันหน้าบน',
    ],
    citation: {
      adaptedFrom:
        'White SC, Pharoah MJ. Oral Radiology: Principles and Interpretation (8th ed.); Iannucci JM, Howerton LJ. Dental Radiography (6th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-pros-finish-lines-pontics',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'pros-finish-lines-pontics',
    topicIds: ['Pros-Fixed-Tooth-Preparation', 'Pros-Pontic-Design'],
    specialtyBadge: 'Fixed Prosthodontics',
    title: 'หน้าตัด Finish Lines 4 แบบ & Pontic Designs (เทียบสันเหงือก + Ante’s Law)',
    caption:
      'เกณฑ์จับคู่รูปแบบขอบกรอฟันกับวัสดุครอบฟัน การเปรียบเทียบ Pontic 4 ชนิดตามความงามและการทำความสะอาด รวมถึง Ante’s Law สำหรับสะพานฟัน',
    keyPoints: [
      'Chamfer (0.5 mm) สำหรับ Full Cast / PFM Lingual; Heavy Chamfer (1.0 mm) หรือ Radial Shoulder (1.0–1.5 mm) สำหรับ All-Ceramic / E.max (ต้องมนมุมภายใน!)',
      'Modified Ridge Lap = มาตรฐานความงามฟันหน้า/บน (แตะแก้มเบา ๆ ทำความสะอาดได้); Ovate = สวยสุดเหมือนงอกจากเหงือก',
      'Sanitary / Hygienic = ฟันหลังล่างไม่แตะสันเหงือก; Full Ridge Lap / Saddle = ห้ามใช้เพราะขัดไหมไม่ได้!',
      'Ante’s Law: พื้นที่ PDL รวมของฟันหลัก (Abutments) ต้อง ≥ พื้นที่รากของฟันที่หาย (Pontics)',
    ],
    citation: {
      adaptedFrom:
        'Shillingburg HT et al. Fundamentals of Fixed Prosthodontics (4th ed.); Rosenstiel SF, Land MF. Contemporary Fixed Prosthodontics (6th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-community-ottawa-cpi',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'community-ottawa-cpi-rose',
    topicIds: [
      'Community-Health-Promotion-Ottawa',
      'Community-Epidemiological-Indices',
      'Community-Health-Systems-Insurance',
    ],
    specialtyBadge: 'Community Dentistry',
    title: 'Ottawa Charter 5 ด้าน • WHO CPI Probe & Codes • Rose’s Prevention Strategy',
    caption:
      'สรุปแนวคิดส่งเสริมสุขภาพช่องปากตามกฎบัตรออตตาวา (Ottawa Charter), เกณฑ์การตรวจปริทันต์ WHO CPI 0–4 พร้อมระดับความจำเป็นในการรักษา (TN) และกลยุทธ์ป้องกันโรคแบบ Population vs High-Risk',
    keyPoints: [
      'Ottawa Charter 5 Action Areas: 1) นโยบายสาธารณะ (ภาษีน้ำตาล) 2) สิ่งแวดล้อมเอื้อ (ฟลูออไรด์น้ำ) 3) ชุมชนเข้มแข็ง 4) ทักษะส่วนบุคคล 5) ปรับระบบบริการเน้นป้องกัน',
      'WHO CPI Probe มีแถบดำที่ 3.5–5.5 mm: Code 3 (จมครึ่ง = Pocket 4–5 mm → TN 2), Code 4 (จมมิด = Pocket ≥ 6 mm → TN 3 รักษาซับซ้อน)',
      'Rose’s Strategy: Population Strategy ลดความเสี่ยงทั้งสังคม จึงลดภาระโรคโดยรวมได้มากกว่า High-Risk Strategy ที่คัดกรองเฉพาะกลุ่มเสี่ยงสูง',
    ],
    citation: {
      adaptedFrom:
        'WHO Ottawa Charter for Health Promotion (1986); WHO Oral Health Surveys: Basic Methods (5th ed.); Burt BA, Eklund SA. Dentistry, Dental Practice, and the Community (7th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-law-profession-scope',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'law-profession-act-scope',
    topicIds: [
      'Law-Dental-Profession-Act',
      'Law-Ethics-Code-Advertising',
      'Law-Dental-Nurses-MOPH-Scope',
    ],
    specialtyBadge: 'Dental Law & Ethics',
    title: 'พ.ร.บ. วิชาชีพทันตกรรม 2537 • ขอบเขตทันตาภิบาล • จรรยาบรรณโฆษณา & เวชระเบียน',
    caption:
      'รวมหลักกฎหมายทันตแพทยศาสตร์ที่ออกสอบบ่อย: บทลงโทษมาตรา 28–29 ขอบเขตการปฏิบัติงานของเจ้าพนักงานทันตสาธารณสุข โทษจรรยาบรรณ 4 ระดับ หลักโฆษณา และอายุการจัดเก็บเวชระเบียน',
    keyPoints: [
      'มาตรา 28 (ไม่มีใบอนุญาต/หมอฟันเถื่อน): จำคุก ≤ 3 ปี หรือปรับ ≤ 30,000 บาท; มาตรา 29 (แอบอ้างใช้คำ ทพ.): จำคุก ≤ 1 ปี หรือปรับ ≤ 10,000 บาท',
      'เจ้าพนักงานทันตสาธารณสุข (กฎกระทรวง): ขูดหินปูน ถอนฟันน้ำนม และอุดฟัน Simple Class I/V ได้ใต้การควบคุมในภาครัฐ แต่ห้ามถอนฟันแท้ รักษาราก หรือทำครอบ/สะพานฟัน',
      'โทษจริยธรรม 4 ขั้น: ว่ากล่าวตักเตือน → ภาคทัณฑ์ → พักใช้ใบอนุญาต (≤ 2 ปี) → เพิกถอน (ขอขึ้นทะเบียนใหม่ได้หลังพ้น 2 ปี) และต้องเก็บเวชระเบียน ≥ 5 ปี',
    ],
    citation: {
      adaptedFrom:
        'พ.ร.บ. วิชาชีพทันตกรรม พ.ศ. 2537; ข้อบังคับทันตแพทยสภาว่าด้วยจรรยาบรรณแห่งวิชาชีพทันตกรรม; พ.ร.บ. สถานพยาบาล',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากกฎหมายไทย)',
    },
  },
  {
    id: 'fig-endo-apical-vrf',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'endo-apical-vrf-errors',
    topicIds: [
      'Endo-Instrumentation-Obturation',
      'Endo-Complications-Fractures',
      'Endo-Open-Apex-Management',
      'Endo-Vital-Pulp-Therapy',
    ],
    specialtyBadge: 'Endodontics',
    title: 'Apical Terminus & Open Apex • Procedural Errors & Vertical Root Fracture (VRF)',
    caption:
      'เปรียบเทียบกายวิภาคปลายรากฟัน (Apical Constriction vs Major Foramen), การรักษาฟันรากเปิด (Apexogenesis vs Apexification), ข้อผิดพลาดขณะขยายคลองราก และลักษณะจำเพาะของ VRF',
    keyPoints: [
      'Working Length สิ้นสุดที่ Apical Constriction (0.5–1.0 mm สั้นกว่าปลายรากฟิล์ม) และควรขยาย MAF อย่างน้อย 3 sizes เหนือ IAF; ห้ามผสม NaOCl กับ CHX โดยตรงเพราะเกิดตะกอนสีน้ำตาล PCA',
      'Open Apex: ถ้าเนื้อเยื่อในยังมีชีวิตทำ Apexogenesis (Vital pulp therapy) เพื่อให้รากยาวและผนังหนาต่อ; ถ้าฟันตายทำ Apexification (MTA apical plug 4–5 mm) หรือ REP',
      'Vertical Root Fracture (VRF): ภาพรังสีเห็น J-shaped / Halo radiolucency ร่วมกับ Isolated deep narrow pocket และ Sinus tract ตำแหน่ง Coronal → พยากรณ์ Hopeless (ถอนฟัน)',
    ],
    citation: {
      adaptedFrom:
        'Berman LH, Hargreaves KM. Cohen’s Pathways of the Pulp (12th ed.); Torabinejad M et al. Endodontics: Principles and Practice (6th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-oralmed-systemic-coag',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'oralmed-systemic-coagulation',
    topicIds: [
      'OralMed-Medically-Compromised-Bleeding',
      'OralMed-Medically-Compromised-CVD',
      'OralMed-Medically-Compromised-Endo-Renal',
    ],
    specialtyBadge: 'Oral Medicine',
    title: 'การจัดการผู้ป่วยโรคระบบ: Bleeding/INR • BP & Cardiac Limit • IE Prophylaxis • ไตวาย',
    caption:
      'ตารางเกณฑ์ตัวเลขทางห้องปฏิบัติการและสัญญาณชีพที่ต้องจำ: Platelet, PT/INR, BP cutoff, ปริมาณ Epinephrine สูงสุด, ยาป้องกัน IE และวันนัดทำฟันผู้ป่วยฟอกไต',
    keyPoints: [
      'Warfarin ถอนฟันได้ปลอดภัยเมื่อ INR ≤ 3.0–3.5 ร่วมกับ Local hemostasis (ห้ามหยุดยาเอง!) และห้ามหยุด Aspirin/DAPT ในผู้ป่วยใส่ขดลวดหัวใจ; ระวัง NSAIDs/Metronidazole เพิ่ม INR',
      'ความดัน ≥ 180/110 mmHg ให้เลื่อน Elective ทันที! ผู้ป่วยโรคหัวใจ/ความดันจำกัด Epinephrine ≤ 0.04 mg (2% Lido w/ 1:100,000 Epi ไม่เกิน 2 หลอด) และเลื่อนหลัง MI ≥ 4–6 สัปดาห์',
      'IE Prophylaxis (AHA 2021): Amoxicillin 2 g PO 30–60 นาทีก่อนทำ (ถ้าแพ้ใช้ Azithromycin 500 mg หรือ Cephalexin 2 g; งด Clindamycin); ผู้ป่วย Hemodialysis นัดทำวันรุ่งขึ้นหลังฟอกไต',
    ],
    citation: {
      adaptedFrom:
        'Little JW et al. Dental Management of the Medically Compromised Patient (10th ed.); Wilson WR et al. AHA Infective Endocarditis Guidelines (Circulation 2021)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-omfs-oac-mronj',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'omfs-oac-mronj-staging',
    topicIds: [
      'OMFS-Oroantral-Communication',
      'OMFS-Bone-Pathology-Necrosis',
      'OMFS-Medical-Emergencies',
    ],
    specialtyBadge: 'Oral & Maxillofacial Surgery',
    title: 'OAC Defect Management • MRONJ Staging (AAOMS) • ยาช่วยชีวิตฉุกเฉินทางทันตกรรม',
    caption:
      'แผนภาพการประเมินและปิดรูทะลุโพรงอากาศแมกซิลลา (OAC) ตามขนาดรูทะลุ การจำแนกและรักษา MRONJ Stage 0–3 พร้อมข้อปฏิบัติฉุกเฉินสำหรับ Anaphylaxis และ Syncope',
    keyPoints: [
      'OAC < 2 mm มักหายเองได้ด้วย Clot + Sinus precautions; ขนาด 2–6 mm ใช้ Gelfoam + Figure-of-8 suture; ขนาด > 6 mm หรือเป็น OAF ต้องปิดด้วย Buccal Advancement / Buccal Fat Pad / Palatal Flap',
      'Sinus Precautions 2 สัปดาห์: ห้ามสั่งน้ำมูก ห้ามดูดหลอด และต้องอ้าปากเวลาจามเพื่อลดแรงดันอากาศในโพรงไซนัส',
      'MRONJ (กระดูกโผล่ > 8 สัปดาห์ โดยไม่เคยฉายแสง): Stage 1 ใช้ CHX 0.12%, Stage 2 เพิ่ม Systemic ATB + Debride ผิวตื้น, Stage 3 ผ่าตัด Resection; ภาวะ Anaphylaxis ฉีด Epinephrine 0.3–0.5 mg IM ทันที',
    ],
    citation: {
      adaptedFrom:
        'Hupp JR et al. Contemporary Oral and Maxillofacial Surgery (7th ed.); Ruggiero SL et al. AAOMS Position Paper on MRONJ (2022)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-pedia-ssc-amalgam',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'pedia-ssc-amalgam-cavity',
    topicIds: [
      'Pedia-Restorative-Techniques',
      'Operative-Dental-Amalgam',
      'Operative-GIC-RMGIC',
    ],
    specialtyBadge: 'Pediatric & Operative',
    title: 'การกรอ SSC & Hall Technique • Amalgam Class II Prep & GIC / RMGIC',
    caption:
      'หลักการกรอฟันกรามน้ำนมสำหรับครอบโลหะไร้สนิม (เก็บ Cervical bulge เพื่อ Snap-fit), เกณฑ์ทำ Hall Technique และจุดสำคัญของ Amalgam Class II (ลึก 1.5–2 mm, Axio-pulpal มน) เทียบกับ GIC/RMGIC',
    keyPoints: [
      'การกรอ SSC: ลดด้านบดเคี้ยว 1.0–1.5 mm, ตัด Proximal slice ตรงไม่ให้เหลือ Ledge และต้องเก็บ Cervical bulge ด้าน B/L ไว้เพื่อการยึดแบบ Snap-fit; Hall Technique ครอบทับโดยไม่กรอและไม่ฉีดยาชา (ห้ามทำถ้ามีอาการปวดเอง/หนอง)',
      'Amalgam Class II: ความลึก ≥ 1.5–2.0 mm ป้องกัน Bulk fracture, ผนัง B/L สอบเข้าด้าน Occlusal, Cavosurface margin 90° (Butt-joint) และต้องมน Axio-pulpal line angle เพื่อลด Stress concentration',
      'GIC ยึดติดเคมีกับ Ca²⁺ และปล่อยฟลูออไรด์ได้สูง (ต้องทา Varnish กันความชื้นช่วงแรก); RMGIC มี HEMA ช่วยบ่มแสงเร็วและแข็งแรงขึ้น แต่ห้ามวางชิดหรือบน Pulp โดยตรง',
    ],
    citation: {
      adaptedFrom:
        'Dean JA. McDonald and Avery’s Dentistry for the Child and Adolescent (11th ed.); Ritter AV et al. Sturdevant’s Art and Science of Operative Dentistry (7th ed.)',
      license: 'Original Vector Diagram • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  // ═══════════════════════════════════════════════════
  // PHASE 4E: HIGH-YIELD ANATOMICAL TEXTBOOK DIAGRAMS (SPACE INFECTIONS + CORE TOPICS)
  // ═══════════════════════════════════════════════════
  {
    id: 'fig-photo-fascial-space-axial',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/fascial-space-axial-spread.jpg',
    topicIds: ['OMFS-Fascial-Space-Infections'],
    specialtyBadge: 'Oral & Maxillofacial Surgery',
    title: 'Axial Cross-Section: เส้นทางลุกลามเชื้อจากฟันกรามล่างสู่ Deep Fascial Spaces',
    caption:
      'แผนภาพตัดขวางแนวแกน (Axial View) แสดงความสัมพันธ์ของกล้ามเนื้อ Buccinator, Masseter, Medial Pterygoid และ Superior Constrictor ในการนำทางเชื้อจากฟันกรามล่างสู่ Buccal, Submasseteric, Pterygomandibular และ Parapharyngeal Space',
    keyPoints: [
      'ฟันกรามล่างด้าน Buccal: หากทะลุเหนือ/ในขอบเขต Buccinator ➔ Vestibular/Buccal Space หรือย้อนหลังใต้ Masseter ➔ Submasseteric Space (ทำให้เกิด Trismus รุนแรง + ขอบล่าง Mandible บวมตึง)',
      'ฟันกรามล่างด้าน Lingual/หลังฟันคุด: ทะลุระหว่าง Ramus กับ Medial Pterygoid ➔ Pterygomandibular Space (จุดฉีดยาชา IANB + เกิด Trismus ชัด)',
      'Red Flag สูงสุด: จาก Pterygomandibular หรือ Peritonsillar ลามทะลุ Superior Constrictor ➔ Parapharyngeal (Lateral Pharyngeal) Space เสี่ยงกดทับทางเดินหายใจและลามสู่ Mediastinitis (Danger Space)',
    ],
    citation: {
      adaptedFrom:
        'Hupp JR, Ellis E, Tucker MR. Contemporary Oral and Maxillofacial Surgery (7th ed.): Chapter 16 — Complex Odontogenic Infections; Topazian RG. Oral and Maxillofacial Infections',
      license: 'Educational Textbook Diagram • ภาพแผนภาพประกอบการทบทวนเพื่อการศึกษา',
    },
  },
  {
    id: 'fig-photo-fascial-space-submandibular',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/fascial-space-submandibular-mylohyoid.jpg',
    topicIds: ['OMFS-Fascial-Space-Infections'],
    specialtyBadge: 'Oral & Maxillofacial Surgery',
    title: 'Coronal View: Submandibular Space & จุดยึดกล้ามเนื้อ Mylohyoid กับฟันกรามล่างซี่ที่ 2–3',
    caption:
      'ภาพตัดขวางแนวหน้า-หลัง (Coronal View) บริเวณฟันกรามล่างท้ายสุด แสดงปลายรากฟันที่อยู่ต่ำกว่า Mylohyoid Line จึงทะลุ Lingual Cortex เข้าสู่ Submandibular Space โดยตรงและถูกจำกัดด้านล่างด้วย Platysma Muscle',
    keyPoints: [
      'กฎเหล็กจุดยึด Mylohyoid Line: ฟันกรามล่างซี่ที่ 2 และ 3 (47, 48, 37, 38) มักมีปลายรากอยู่ “ต่ำกว่า” Mylohyoid Insertion ➔ เมื่อทะลุ Lingual Plate จึงเข้าสู่ Submandibular Space โดยตรง',
      'ลักษณะคลินิก Submandibular Abscess: บวมตึงแข็งใต้ขอบล่างกระดูกขากรรไกร (Submandibular Triangle) ลบมุม/ขอบ Mandible แต่พื้นช่องปากยังไม่ยกสูงเท่า Sublingual',
      'การระบายหนอง (I&D): กรีดภายนอกช่องปากต่ำกว่า Inferior Border of Mandible ~1.5–2 cm (ขนาน RSTL) ระวัง Marginal Mandibular Branch of CN VII และเจาะผ่าน Superficial Fascia / Platysma ด้วย Hemostat',
    ],
    citation: {
      adaptedFrom:
        'Hupp JR, Ellis E, Tucker MR. Contemporary Oral and Maxillofacial Surgery (7th ed.); Miloro M. Peterson’s Principles of Oral and Maxillofacial Surgery',
      license: 'Educational Textbook Diagram • ภาพแผนภาพประกอบการทบทวนเพื่อการศึกษา',
    },
  },
  {
    id: 'fig-diagram-fascial-space-coronal',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/fascial-space-coronal-mylohyoid-buccinator.jpg',
    topicIds: ['OMFS-Fascial-Space-Infections'],
    specialtyBadge: 'Oral & Maxillofacial Surgery',
    title: 'Coronal Anatomy: Mylohyoid vs Buccinator — ตัวกำหนดทิศทาง Vestibular, Buccal, Sublingual & Submandibular',
    caption:
      'สรุปการเทียบตำแหน่งปลายรากฟันกรามล่างเทียบกับจุดยึดกล้ามเนื้อ Buccinator (ด้านแก้ม) และ Mylohyoid (ด้านลิ้น) ซึ่งใช้ออกสอบคัดแยก Space ทั้ง 4 และภาวะ Ludwig’s Angina',
    keyPoints: [
      'ด้าน Buccal (เทียบ Buccinator Attachment): ปลายรากอยู่เหนือจุดยึด (ฟันล่าง) / ใต้จุดยึด (ฟันบน) ➔ Vestibular Abscess (บวมในเหงือก); หากเลยจุดยึด ➔ Buccal Space (แก้มบวมอูมไม่เห็นร่องแก้ม)',
      'ด้าน Lingual (เทียบ Mylohyoid Line): ปลายรากอยู่เหนือจุดยึด (ฟันหน้า–M1) ➔ Sublingual Space (ลิ้นยกสูง พูดไม่ชัด กลืนลำบาก); ปลายรากอยู่ใต้จุดยึด (M2–M3) ➔ Submandibular Space',
      'Ludwig’s Angina: Cellulitis ลุกลามฉับพลันทั้ง 2 ข้างครบ 3 Spaces ได้แก่ Bilateral Submandibular + Bilateral Sublingual + Submental — รีบคุม Airway ก่อนทำ I&D เสมอ!',
    ],
    citation: {
      adaptedFrom:
        'Hupp JR, Ellis E, Tucker MR. Contemporary Oral and Maxillofacial Surgery (7th ed.): Chapter 16 — Fascial Space Boundaries',
      license: 'Original Educational Illustration • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-diagram-endo-mb2-danger-zone',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/endo-mb2-danger-zone.jpg',
    topicIds: ['Endo-Canal-Anatomy-Irrigants', 'Endo-Canal-Anatomy-Access'],
    specialtyBadge: 'Endodontics',
    title: 'ตำแหน่ง MB2 บนพื้นโพรงประสาทฟันบน & Danger Zone vs Safety Zone ของราก Mesial ฟันกรามล่าง',
    caption:
      'ซ้าย: กฎหาปากคลองรากฟันกรามบนซี่ที่ 1 (MB2 มักอยู่ด้าน Mesial ต่อเส้นเชื่อม MB1–Palatal ~1–2 mm) | ขวา: หน้าตัดขวางราก Mesial ฟันกรามล่าง แสดงความหนาเนื้อฟันด้าน Mesial (Safety Zone) เทียบกับด้าน Distal ที่เว้าเข้าหาง่ามราก (Danger Zone)',
    keyPoints: [
      'ฟันกรามบนซี่ที่ 1 (#16, #26) มีคลองรากที่ 4 (MB2) > 60–80%: ให้ลากเส้นเชื่อม MB1 → Palatal แล้วมองหา MB2 เยื้องไปทาง Mesial ~1–2 mm (ตามกฎ Krasner & Rankow)',
      'Danger Zone ของราก Mesiobuccal ฟันกรามล่าง (#36, #46): คือ “Distal surface” ของราก MB ที่หันเข้าหา Furcation ซึ่งมีรอยคอดเว้าและผนังเนื้อฟันบางที่สุด',
      'Anti-curvature Filing: ใช้ไฟล์กรอเน้นไปทาง Mesial (Safety Zone ที่ผนังหนา) และหลีกเลี่ยงการขยาย/ใส่ Post ลึกเกินไปในด้าน Distal เพื่อลดเสี่ยง Strip Perforation',
    ],
    citation: {
      adaptedFrom:
        'Berman LH, Hargreaves KM. Cohen’s Pathways of the Pulp (12th ed.); Abou-Rass M et al. (JADA 1980 — Anti-curvature Filing); Krasner & Rankow (J Endod 2004)',
      license: 'Original Educational Illustration • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-diagram-endo-hydrodynamic-fibers',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/endo-pulp-hydrodynamic-fibers.jpg',
    topicIds: ['Endo-Pulp-Biology-Neurophysiology', 'Endo-Pulp-Periapical-Diagnosis'],
    specialtyBadge: 'Endodontics',
    title: 'Hydrodynamic Theory & ความแตกต่างระหว่าง A-delta Fibers vs C-Fibers ในโพรงประสาทฟัน',
    caption:
      'ภาพตัดจุลกายวิภาคของ Dentin–Pulp Complex แสดงการเคลื่อนที่ของของเหลวใน Dentinal Tubules (Brännström’s Hydrodynamic Theory) และการกระจายตัวของใยประสาท A-delta (ขอบนอก) เทียบกับ C-Fibers (ใจกลางพัลพ์)',
    keyPoints: [
      'Hydrodynamic Theory (Brännström): ของเย็น/ลม/น้ำตาล ทำให้ของเหลวในท่อเนื้อฟันเคลื่อนที่อย่างรวดเร็วไปรบกวนตัวรับแรงกลใกล้ Odontoblast Process',
      'A-delta Fibers (มี Myelin, นำเร็ว 12–30 m/s): อยู่บริเวณขอบ Pulp–Dentin Junction ➔ อาการเสียวแปล๊บคมชัดและ “หายทันที” เมื่อเอาสิ่งกระตุ้นออก (Reversible Pulpitis)',
      'C-Fibers (ไร้ Myelin, ทนภาวะขาดเลือด Hypoxia, นำช้า 0.5–2 m/s): อยู่ใจกลาง Pulp ➔ ปวดลึก ตุบๆ ปวดตกค้างนาน (>10–15 วิ) หรือปวดขึ้นเองตอนกลางคืน (Irreversible Pulpitis)',
    ],
    citation: {
      adaptedFrom:
        'Brännström M (1966); Berman LH, Hargreaves KM. Cohen’s Pathways of the Pulp (12th ed.): Chapter 1 & Chapter 13',
      license: 'Original Educational Illustration • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-diagram-endo-smear-layer-biofilm',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/endo-smear-layer-biofilm.jpg',
    topicIds: ['Endo-Irrigants-Intracanal-Medication', 'Endo-Microbiology-Infection'],
    specialtyBadge: 'Endodontics',
    title: 'กลไกสารล้างคลองราก 3 ขั้น: NaOCl ➔ 17% EDTA ➔ 2% CHX & ข้อห้ามผสมเคมี (PCA Precipitate)',
    caption:
      'แสดงบทบาทเสริมกันของ NaOCl (ละลายเนื้อเยื่ออินทรีย์และ Biofilm), 17% EDTA (คีเลตแคลเซียมเปิดท่อเนื้อฟันจาก Smear Layer) และ 2% CHX (แทรกซึมท่อเนื้อฟันต้าน E. faecalis) โดยต้องล้างคั่นด้วยน้ำเกลือเสมอ',
    keyPoints: [
      'NaOCl (1–5.25%): ละลายสารอินทรีย์ (Saponification) + ฆ่าเชื้อ Primary Obligate Anaerobes ได้ดี แต่กำจัด Smear Layer ส่วนอนินทรีย์ไม่ได้',
      '17% EDTA (~1 นาทีหลังขยายเสร็จ): คีเลตแคลเซียม (Chelation) เพื่อกำจัด Smear Layer และเปิดปากท่อเนื้อฟันให้สารฆ่าเชื้อและ Sealer แทรกซึมได้',
      '2% Chlorhexidine (CHX): มี Substantivity และฤทธิ์ต้าน E. faecalis (เชื้อเด่นในฟันรื้อรักษาราก/Failed RCT) — ⚠️ ห้ามผสม NaOCl กับ CHX โดยตรง เพราะเกิดตะกอนพิษสีน้ำตาลแดง Parachloroaniline (PCA)!',
    ],
    citation: {
      adaptedFrom:
        'Berman LH, Hargreaves KM. Cohen’s Pathways of the Pulp (12th ed.): Chapter 6 & 15; Basrani BR et al. (J Endod 2007 — PCA Precipitate)',
      license: 'Original Educational Illustration • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-diagram-omfs-ianb-anatomy',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/omfs-ianb-nerve-anatomy.jpg',
    topicIds: ['OMFS-Local-Anesthesia-Pharmacology', 'OMFS-Anesthesia-Techniques'],
    specialtyBadge: 'Oral & Maxillofacial Surgery',
    title: 'กายวิภาคด้านใน Ramus: จุดฉีด IANB, Vazirani-Akinosi, Gow-Gates และความเสี่ยง Parotid (CN VII)',
    caption:
      'ภาพกายวิภาคด้าน Medial ของ Mandibular Ramus แสดงตำแหน่ง Lingula, Inferior Alveolar Nerve, Lingual Nerve, Medial Pterygoid Muscle, จุดฉีดสกัดเส้นประสาท 3 ระดับ และต่อมน้ำลาย Parotid ด้านหลัง',
    keyPoints: [
      'IANB: แทงสูงเหนือระนาบสบฟัน 6–10 mm เข้า Pterygomandibular Space เหนือ/หลัง Lingula (ระวัง! แทงลึกเกินถึงขอบหลัง Ramus เข้า Parotid Gland ➔ อัมพาต CN VII ชั่วคราว)',
      'Gow-Gates Block: ฉีดสูงที่คอ Condyle (Condylar Neck) บล็อกครบ CN V3 ทั้ง IAN + Lingual + Long Buccal + Auriculotemporal (ใช้เมื่อ IANB ล้มเหลวหรือมี Accessory Innervation)',
      'Vazirani-Akinosi (Closed-Mouth): ฉีดระดับกลางขนาน Maxillary Gingival Margin ใช้เมื่อผู้ป่วยอ้าปากไม่ได้ (Trismus); แทงพลาดโดน Medial Pterygoid ซ้ำ ➔ เกิด Trismus หลังฉีด',
    ],
    citation: {
      adaptedFrom:
        'Malamed SF. Handbook of Local Anesthesia (7th ed.): Chapter 14 — Techniques of Mandibular Anesthesia',
      license: 'Original Educational Illustration • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-diagram-perio-flap-incisions',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/perio-flap-incisions-surgery.jpg',
    topicIds: ['Perio-Periodontal-Surgery-Flaps'],
    specialtyBadge: 'Periodontology',
    title: '3 Basic Flap Incisions (Internal Bevel, Crevicular, Interdental) & Ostectomy vs Osteoplasty',
    caption:
      'ซ้าย: ลำดับรอยกรีดผ่าตัดเปิดแผ่นเหงือก 3 ขั้นตอนมาตรฐาน (Modified Widman / Periodontal Flap) | ขวา: การแยก Ostectomy (ตัดกระดูกยึดฟัน) ออกจาก Osteoplasty (แต่งสันกระดูกส่วนที่ไม่ยึดฟัน)',
    keyPoints: [
      '1st Internal Bevel Incision: กรีดจากขอบเหงือก ~1–2 mm เอียงสู่สันกระดูกเบ้าฟัน เพื่อกำจัด Pocket Epithelium ด้านในและคงความหนาแผ่นเหงือก',
      '2nd Crevicular (Sulcular) Incision: กรีดจากก้นร่องลึกปริทันต์ลงถึงสันกระดูก ➔ ตามด้วย 3rd Interdental Incision ตัดแยกปลอกเนื้อเยื่ออักเสบออกเป็น V-shaped collar',
      'Ostectomy = ตัด “Supporting Bone” ที่มี PDL ยึดเกาะจริง (ใช้ใน Functional Crown Lengthening เพื่อเว้นระยะ STA ≥ 3 mm); Osteoplasty = กรอแต่ง “Non-supporting Bone” (เช่น Thick Bony Ledges / Tori)',
    ],
    citation: {
      adaptedFrom:
        'Newman MG, Takei HH, Klokkevold PR, Carranza FA. Newman and Carranza’s Clinical Periodontology (13th ed.): Periodontal Flap & Osseous Surgery',
      license: 'Original Educational Illustration • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-diagram-perio-endo-abscess',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/perio-endo-abscess-comparison.jpg',
    topicIds: ['Perio-Acute-Conditions-Abscess'],
    specialtyBadge: 'Periodontology & Endodontics',
    title: 'จุดแยกวินิจฉัย Periodontal Abscess vs Periapical (Endodontic) Abscess',
    caption:
      'เปรียบเทียบโครงสร้างทางคลินิกและภาพรังสีระหว่างฝีปริทันต์ (ฟันยังมีชีวิต, ร่องลึกกว้างด้านข้าง + Lateral Bone Loss) กับฝีปลายราก (ฟันผุ/โพรงประสาทตาย, สันกระดูกปกติ + Apical Abscess)',
    keyPoints: [
      'ทดสอบความมีชีวิต (Vitality Test / Cold & EPT) สำคัญที่สุด: Periodontal Abscess ฟันมักยังมีชีวิต (Vital +); Periapical Abscess ฟันตายเสมอ (Non-vital −)',
      'Periodontal Abscess: บวมใกล้ขอบเหงือก/ด้านข้างรากฟัน (Coronal to Mucogingival Junction) + Broad deep pocket + เคาะเจ็บแนวนอนมากกกว่าแนวตั้ง ➔ รักษาด้วยการขูดหินน้ำลาย/ระบายหนองผ่านร่องเหงือก',
      'Periapical Abscess: มักมีรอยผุ/บูรณะลึก, สันกระดูกคอฟันอาจปกติ, ปวดเคาะเจ็บแนวตั้งชัด, เงาดำปลายราก ➔ รักษาด้วยการเปิดระบายหนองทางคลองราก (RCT) หรือ I&D',
    ],
    citation: {
      adaptedFrom:
        'Newman and Carranza’s Clinical Periodontology (13th ed.); Berman LH, Hargreaves KM. Cohen’s Pathways of the Pulp (12th ed.)',
      license: 'Original Educational Illustration • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  {
    id: 'fig-diagram-tmd-trigeminal-pain',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/tmd-trigeminal-branches-pain.jpg',
    topicIds: ['TMD-Orofacial-Pain-Neuropathic'],
    specialtyBadge: 'Occlusion & Orofacial Pain',
    title: 'แขนงประสาท Trigeminal (CN V1–V3) & Temporal Artery (Giant Cell Arteritis Red Flag)',
    caption:
      'แผนภาพเขตประสาทรับความรู้สึกของ CN V1 (Ophthalmic), V2 (Maxillary) และ V3 (Mandibular) สำหรับวินิจฉัย Trigeminal Neuralgia / VZV เทียบกับตำแหน่งหลอดเลือด Superficial Temporal Artery ในโรค Giant Cell Arteritis',
    keyPoints: [
      'Trigeminal Neuralgia (Tic Douloureux): ปวดเหมือนไฟช็อต รุนแรงเป็นพักๆ (วินาทีถึง ≤ 2 นาที) ซีกเดียวตามแขนง V2/V3 พบบ่อยสุด และมี Trigger Zone ➔ ยาหลักคือ Carbamazepine (ตรวจ HLA-B*1502 ก่อนให้ในคนไทย!)',
      'Herpes Zoster (VZV) ของ CN V1 (Hutchinson’s Sign = ตุ่มน้ำที่ปลายจมูก): เสี่ยงลามเข้าตา (Ophthalmic Zoster) ต้องรีบส่งจักษุแพทย์และให้ Antiviral ภายใน 72 ชม.',
      'Giant Cell (Temporal) Arteritis — ภาวะฉุกเฉิน!: ผู้สูงอายุปวดตุ๊บๆ ขมับ + เส้นเลือด Temporal Artery โป่งแข็งกดเจ็บ + Jaw Claudication (ปวดเมื่อเคี้ยว) + ESR/CRP สูง ➔ รีบให้ Systemic Corticosteroid ทันทีเพื่อป้องกันตาบอด!',
    ],
    citation: {
      adaptedFrom:
        'Okeson JP. Bell’s Oral and Facial Pain (7th ed.); de Leeuw R, Klasser GD. AAOP Guidelines (7th ed.); ICOP 2020',
      license: 'Original Educational Illustration • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
  // ═══════════════════════════════════════════════════
  // PHASE 4F: PERIODONTAL PROGNOSIS TABLES (McGuire & Nunn 1996 + TAP 2025)
  // ═══════════════════════════════════════════════════
  {
    id: 'fig-perio-prognosis-tables',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'perio-prognosis-comparison',
    topicIds: ['Perio-Examination-Indices', 'Perio-Classification-2017'],
    specialtyBadge: 'Periodontology',
    title: 'ตารางสรุปพยากรณ์โรคปริทันต์: McGuire & Nunn (1996) 5 ระดับ vs TAP Guideline 2025',
    caption:
      'ตารางเทียบเกณฑ์ประเมินพยากรณ์โรคปริทันต์แบบ 2 ระบบ: ระบบเก่า McGuire & Nunn (Good, Fair, Poor, Questionable, Hopeless) และระบบใหม่ของสมาคมปริทันตวิทยาแห่งประเทศไทย TAP 2025 (Tooth-level 4 ระดับ + Patient-level 3 ระดับ & 4 Shifters)',
    keyPoints: [
      'McGuire & Nunn (1996): ระวังลำดับ “Poor ดีกว่า Questionable!” — Fair (~25%, Class I) ➔ Poor (50%, Class II ดูแลได้ยากหน่อย) ➔ Questionable (>50%, Class II เข้าถึงยาก/III, Mob II+, poor C:R, root proximity) ➔ Hopeless',
      'TAP Guideline 2025 (Tooth-level 4 ระดับ): Favorable / Questionable / Unfavorable / Hopeless (ไม่มีคำว่า Fair และ Poor ในระดับซี่ฟันแล้ว; RBL วัดเทียบกระดูกปกติที่ 2 mm ใต้ CEJ)',
      'กฎ Systemic Modifier: หากมี HbA1c ≥ 7.0% หรือสูบบุหรี่ ≥ 10 มวน/วัน ให้ปรับซี่ Questionable ➔ Unfavorable! (ยกเว้น >66% ที่มี vertical defect ≥3 mm ทำ regeneration ได้ ยังเป็น Questionable)',
      'TAP 2025 Patient-level (3 ระดับ): Good (Health/Gingivitis/Stage I–II), Fair (Stage III), Poor (Stage IV/Molar-Incisor) + 4 Shifters ลดลง 1 ขั้น (ยกเว้น Health/Gingivitis ≥ Fair และ Implant ไม่ลดระดับ)',
    ],
    citation: {
      adaptedFrom:
        'McGuire MK, Nunn ME (J Periodontol 1996); Kwok V, Caton JG (J Periodontol 2007); สมาคมปริทันตวิทยาแห่งประเทศไทย TAP Guideline 2025 (พ.ศ. 2568)',
      license: 'Original Vector Table • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราและแนวทางมาตรฐาน)',
    },
  },
  {
    id: 'fig-photo-perio-mcguire-nunn',
    type: 'photo',
    mediaKind: 'diagram',
    isTextbookDiagram: true,
    imageUrl: '/images/lecture-figures/perio-mcguire-nunn-table.png',
    topicIds: ['Perio-Examination-Indices', 'Perio-Classification-2017'],
    specialtyBadge: 'Periodontology',
    title: 'ตารางต้นฉบับ: Table 1. McGuire & Nunn Classification System (1996)',
    caption:
      'ตารางเกณฑ์มาตรฐาน McGuire & Nunn (1996) ฉบับภาษาอังกฤษสำหรับอ้างอิงเทียบคำนิยามในข้อสอบเก่า (Good, Fair, Poor, Questionable, Hopeless)',
    keyPoints: [
      'Fair = ~25% attachment loss, Class I furcation involvement (ยังดูแลได้เพียงพอ)',
      'Poor = 50% attachment loss, Class II furcation (ยังดูแลได้แม้ยาก — ลำดับนี้ “ดีกว่า Questionable” ในระบบ McGuire)',
      'Questionable = >50% attachment loss, poor crown/root ratio, Class II (not easily accessed) หรือ Class III furcation, Mobility ≥ Class II, significant root proximity',
    ],
    citation: {
      adaptedFrom:
        'McGuire MK, Nunn ME. Prognosis versus actual outcome. II. The effectiveness of clinical parameters in developing an accurate prognosis. J Periodontol 1996;67(7):658–665.',
      license: 'Educational Reference Table • ภาพตารางอ้างอิงเพื่อการศึกษา',
    },
  },
  // ═══════════════════════════════════════════════════
  // PHASE 4G: KENNEDY CLASSIFICATION & APPLEGATE'S 8 RULES
  // ═══════════════════════════════════════════════════
  {
    id: 'fig-pros-kennedy-applegate-rules',
    type: 'svg',
    mediaKind: 'diagram',
    diagramKey: 'pros-kennedy-applegate-rules',
    topicIds: [
      'Pros-RPD-Classification-Surveying',
      'Pros-RPD-Design-Biomechanics',
      'Pros-RPD-Components-Biomechanics',
    ],
    specialtyBadge: 'Removable Pros (RPD)',
    title: 'แผนภาพ Kennedy Classification (Class I–IV) & ตารางสรุป Applegate’s 8 Rules',
    caption:
      'แผนภาพซุ้มฟันแยก Kennedy Class I–IV พร้อมตารางสรุปกฎของ Applegate ทั้ง 8 ข้อตามตำรา McCracken’s สำหรับวิเคราะห์โจทย์ถอนฟันก่อน-หลังและนับช่องว่างเสริม (Modification)',
    keyPoints: [
      'Rule 1: จำแนกหลังถอนฟันที่วางแผนไว้เสมอ (เช่น ถอนซี่ 48 ที่ค้ำท้ายออก ➔ เปลี่ยนจาก Class III mod 1 เป็น Class II mod 1)',
      'Rule 2–4 (กฎฟันกรามซี่ 8 & 7): ซี่ 8 หายไม่ใส่ทดแทน = ไม่นับ (รวมฟันคุดฝังในกระดูก), ซี่ 8 อยู่และใช้เป็นฟันหลัก = นับ, ซี่ 7 หายไม่ใส่ทดแทน (เช่น ไม่มีคู่สบ) = ไม่นับ',
      'Rule 5–7: ช่องว่างที่อยู่ท้ายสุดกำหนด Class หลักเสมอ ส่วนช่องว่างที่เหลือนับเฉพาะ “จำนวนช่อง” เป็น Modification (ไม่สนใจความกว้างหรือจำนวนซี่)',
      'Rule 8: Kennedy Class IV ไม่มี Modification space เด็ดขาด (หากมีช่องว่างอื่นด้านหลัง ช่องหลังจะกำหนด Class หลักแทนตาม Rule 5)',
    ],
    citation: {
      adaptedFrom:
        'Carr AB, Brown DT. McCracken’s Removable Partial Prosthodontics, 13th/14th ed. Elsevier; Chapter 3: Classification of Partially Edentulous Arches.',
      license: 'Original Vector Diagram & Table • เพื่อการศึกษา (ดัดแปลงแนวคิดจากตำราอ้างอิง)',
    },
  },
];

const FASCIAL_SPACE_KEYWORDS = [
  'submandibular',
  'sublingual',
  'submasseteric',
  'pterygomandibular',
  'parapharyngeal',
  'ludwig',
  'buccal space',
  'vestibular space',
  'fascial space',
  'space infection',
  'cellulitis',
];

const PERIO_PROGNOSIS_KEYWORDS = [
  'prognosis',
  'พยากรณ์โรค',
  'mcguire',
  'kwok',
  'favorable',
  'unfavorable',
  'questionable',
  'hopeless',
];

const KENNEDY_APPLEGATE_KEYWORDS = [
  'kennedy',
  'kenedy',
  'applegate',
  'modification',
  'distal extension',
  'ปลายอิสระ',
];

export function getLectureFigures(guideId) {
  if (!guideId) return [];
  return LECTURE_FIGURES.filter(
    (fig) => Array.isArray(fig.topicIds) && fig.topicIds.includes(guideId)
  );
}

export function getFiguresForQuestionExplanation(guideId, question) {
  const seen = new Set();
  const out = [];
  const pushUnique = (items) => {
    for (const item of items) {
      if (!item || seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
    }
  };

  if (guideId) {
    pushUnique(getLectureFigures(guideId));
  }

  if (question) {
    const choiceText = Array.isArray(question.choices)
      ? question.choices.map((c) => c?.text || '').join(' ')
      : '';
    const hay = `${question.stem || ''} ${question.question_text || ''} ${question.proposition || ''} ${choiceText}`.toLowerCase();
    if (FASCIAL_SPACE_KEYWORDS.some((kw) => hay.includes(kw))) {
      pushUnique(getLectureFigures('OMFS-Fascial-Space-Infections'));
    }
    const isPerioContext =
      question.category === 'ปริทันตวิทยา' ||
      hay.includes('prognosis') ||
      hay.includes('พยากรณ์โรค') ||
      hay.includes('mcguire') ||
      hay.includes('kwok');
    if (isPerioContext && PERIO_PROGNOSIS_KEYWORDS.some((kw) => hay.includes(kw))) {
      pushUnique(
        LECTURE_FIGURES.filter((fig) =>
          ['fig-perio-prognosis-tables', 'fig-photo-perio-mcguire-nunn'].includes(fig.id)
        )
      );
    }
    const isKennedyContext =
      question.category === 'ทันตกรรมประดิษฐ์' ||
      hay.includes('kennedy') ||
      hay.includes('kenedy') ||
      hay.includes('applegate');
    if (isKennedyContext && KENNEDY_APPLEGATE_KEYWORDS.some((kw) => hay.includes(kw))) {
      pushUnique(
        LECTURE_FIGURES.filter((fig) => fig.id === 'fig-pros-kennedy-applegate-rules')
      );
    }
  }

  return out;
}
