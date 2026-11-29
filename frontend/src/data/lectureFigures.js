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
];

export function getLectureFigures(guideId) {
  if (!guideId) return [];
  return LECTURE_FIGURES.filter(
    (fig) => Array.isArray(fig.topicIds) && fig.topicIds.includes(guideId)
  );
}
