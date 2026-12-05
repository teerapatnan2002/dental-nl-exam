export const CLINICAL_CONCEPT_MAPS = [
  {
    id: 'map-endo',
    specialty: 'วิทยาเอ็นโดดอนต์',
    shortName: 'Endo',
    title: 'วิทยาเอ็นโดดอนต์ (Endodontics)',
    badge: '3 เสาหลักออกสอบ',
    color: '#e11d48',
    branches: [
      {
        topic: 'AAE 2009 Pulpal & Periapical Diagnosis',
        relatedTopicId: 'Endo-Pulp-Periapical-Diagnosis',
        points: [
          'Reversible vs Asymptomatic/Symptomatic Irreversible Pulpitis: แยกที่อาการปวดเอง (Spontaneous) & ปวดค้างหลังเอาความเย็นออก (Lingering)',
          'Pulp Necrosis + เคาะเจ็บ (Percussion +) = วินิจฉัยคู่กับ Symptomatic Apical Periodontitis (SAP)',
          'Chronic Apical Abscess = มี Sinus tract (Gutta-percha tracing) | Phoenix Abscess = ฟันตายมีเงาดำที่ปะทุเฉียบพลัน',
        ],
      },
      {
        topic: 'Working Length, Irrigants & Open Apex',
        relatedTopicId: 'Endo-Instrumentation-Obturation',
        points: [
          'Working Length สิ้นสุดที่ Apical Constriction (CDJ) 0.5–1.0 mm สั้นกว่าปลายรากฟิล์ม + ขยาย MAF ≥ 3 sizes เหนือ IAF',
          'NaOCl (ละลายเนื้อเยื่อ/ฆ่าเชื้อ) + EDTA 17% (ล้าง Smear layer) • ห้ามผสม NaOCl + CHX โดยตรง (เกิดตะกอน PCA)',
          'Open Apex: ฟันมีชีวิต → Apexogenesis (Cvek / Vital pulp) | ฟันตาย → Apexification (MTA apical plug 4–5 mm) หรือ REP',
        ],
      },
      {
        topic: 'VRF, Procedural Errors & Resorption',
        relatedTopicId: 'Endo-Complications-Fractures',
        points: [
          'VRF: รังสีเป็น J-shaped / Halo RL + Isolated deep narrow pocket + Sinus tract อยู่ Coronal → พยากรณ์ Hopeless (ถอนฟัน)',
          'Ledge แก้ด้วย Pre-curved #8/#10 K-file + EDTA • Strip Perforation มักเกิดด้านใน (Danger Zone) ใกล้ Furcation',
          'Internal Resorption (ขอบคลองรากโป่งต่อเนื่อง ไม่มีรอยแบ่ง) vs External (เห็นผนังคลองรากเดิมทะลุผ่าน) → แยกด้วย SLOB rule',
        ],
      },
    ],
  },
  {
    id: 'map-perio',
    specialty: 'ปริทันตวิทยา',
    shortName: 'Perio',
    title: 'ปริทันตวิทยา (Periodontology)',
    badge: '3 เสาหลักออกสอบ',
    color: '#059669',
    branches: [
      {
        topic: 'AAP / EFP 2018 Staging & Grading',
        relatedTopicId: 'Perio-Classification-2017',
        points: [
          'Stage I (CAL 1–2 mm) | Stage II (CAL 3–4 mm) | Stage III (CAL ≥ 5 mm, เสียฟัน 1–4 ซี่) | Stage IV (CAL ≥ 5 mm, เสียฟัน ≥ 5 ซี่ / เคี้ยวล้ม)',
          'Grade วัด %Bone Loss / Age: A (< 0.25), B (0.25–1.0), C (> 1.0 หรือสูบ ≥ 10 มวน/วัน หรือ HbA1c ≥ 7.0%)',
          'Extent: Localized (< 30% ของซี่ฟันทั้งหมด) vs Generalized (≥ 30%) vs Molar/Incisor pattern',
        ],
      },
      {
        topic: 'Socransky Complexes & Gracey Curettes',
        relatedTopicId: 'Perio-Non-Surgical-Instrumentation',
        points: [
          'Red Complex (P. gingivalis, T. forsythia, T. denticola) = สัมพันธ์สูงสุดกับ BOP และ Pocket ลึก • Orange เป็นสะพานเชื่อม',
          'Gracey Curettes (Area-specific ใบมีดเอียง 70° คมด้านเดียว): 1/2, 3/4 หน้า | 5/6 หน้า-กรามน้อย | 7/8, 9/10 B/L หลัง',
          'จำแม่นทุกปี: Gracey 11/12 = Mesial ฟันหลัง | Gracey 13/14 = Distal ฟันหลัง (Universal Curette 90° คม 2 ด้าน)',
        ],
      },
      {
        topic: 'Biologic Width, Flaps & Regeneration',
        relatedTopicId: 'Perio-Biologic-Width-Crown-Lengthening',
        points: [
          'Supracrestal Tissue Attachment (Biologic Width) ≈ 2.04 mm (JE 0.97 + CT 1.07 mm) • ขอบครอบต้องห่าง Bone crest ≥ 3 mm',
          'Gingivectomy: ตัด Pseudo/Suprabony pocket ที่มี Adequate attached gingiva | Widman / Apically positioned flap: ลด pocket ลึก/ทำ CL',
          'GTR / Bone Graft เหมาะที่สุดกับ Deep narrow 3-wall infrabony defect และ Class II Mandibular furcation',
        ],
      },
    ],
  },
  {
    id: 'map-omfs',
    specialty: 'ศัลยศาสตร์ช่องปาก',
    shortName: 'OMFS',
    title: 'ศัลยศาสตร์ช่องปาก (Oral Surgery)',
    badge: '3 เสาหลักออกสอบ',
    color: '#d97706',
    branches: [
      {
        topic: 'Local Anesthesia & Medical Emergencies',
        relatedTopicId: 'OMFS-Local-Anesthesia-Pharmacology',
        points: [
          'Lidocaine 2% Max Dose: มี Epi = 7 mg/kg (≤ 500 mg) | ไม่มี Epi = 4.4 mg/kg (≤ 300 mg) • 1 หลอด 1.8 mL = 36 mg',
          'IANB ชาลึก/เข็มลึกเกินเสี่ยงอัมพาตใบหน้าชั่วคราว (Bell’s palsy จากยาเข้า Parotid gland โดน CN VII)',
          'Anaphylaxis: Epinephrine 0.3–0.5 mg IM (1:1,000) ต้นขาทันที! | Vasovagal Syncope: ท่า Trendelenburg (หัวต่ำ-ยกขา)',
        ],
      },
      {
        topic: 'Exodontia, Impaction & OAC Rules',
        relatedTopicId: 'OMFS-Oroantral-Communication',
        points: [
          'Pell & Gregory: Class I–III (สัมพันธ์ Ramus) + Position A–C (ความลึกเทียบ Occlusal/Cervical) • Winter: Mesioangular ง่ายสุด',
          'OAC: < 2 mm หายเองได้ | 2–6 mm Gelfoam + Figure-of-8 | > 6 mm หรือ OAF ปิดด้วย Buccal Advancement / BFP / Palatal Flap',
          'Sinus Precautions 2 สัปดาห์หลังเกิด OAC: ห้ามสั่งน้ำมูก ห้ามดูดหลอด และต้องอ้าปากเวลาจาม',
        ],
      },
      {
        topic: 'Fascial Space Infections & MRONJ',
        relatedTopicId: 'OMFS-Bone-Pathology-Necrosis',
        points: [
          'Ludwig’s Angina = Cellulitis รุนแรง 3 ช่องพร้อมกันทั้ง 2 ข้าง (Submandibular + Sublingual + Submental) → ระวัง Airway อุดกั้น!',
          'Masticator / Pterygomandibular / Submasseteric space infection → อาการเด่นคือ Trismus (อ้าปากไม่ขึ้น)',
          'MRONJ (กระดูกโผล่ > 8 wk + ไม่เคยฉายแสง): Stage 1 ใช้ CHX 0.12% | Stage 2 + Systemic ATB | Stage 3 ผ่าตัด Resection',
        ],
      },
    ],
  },
  {
    id: 'map-oralmed',
    specialty: 'วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก',
    shortName: 'Oral Med',
    title: 'เวชศาสตร์ช่องปาก · พยาธิ · รังสีฯ',
    badge: '3 เสาหลักออกสอบ',
    color: '#14b8a6',
    branches: [
      {
        topic: 'Medically Compromised (Bleeding, CVD, Renal)',
        relatedTopicId: 'OralMed-Medically-Compromised-Bleeding',
        points: [
          'Warfarin ถอนฟันได้เมื่อ INR ≤ 3.0–3.5 + Local hemostasis (ห้ามหยุดยาเอง!) | Plt ถอนฟัน ≥ 50,000/mm³ | DAPT ห้ามหยุด',
          'BP ≥ 180/110 งด Elective ทันที | Cardiac Epi Limit ≤ 0.04 mg (2% Lido 1:100k ≈ 2 หลอด) | Post-MI เลื่อน ≥ 4–6 wk',
          'IE Prophylaxis (AHA 2021): Amoxicillin 2 g (แพ้: Azithromycin 500 mg / Cephalexin 2 g งด Clindamycin!) | ฟอกไตทำวันรุ่งขึ้น',
        ],
      },
      {
        topic: 'Vesiculobullous & Odontogenic Lesions',
        relatedTopicId: 'OralMed-Vesiculobullous-Ulcers',
        points: [
          'Pemphigus Vulgaris: Suprabasal split + Acantholysis (Tzanck) + DIF Fish-net IgG | MMP: Subepithelial split + DIF Linear BMZ (ตรวจตา)',
          'Oral Lichen Planus: Wickham’s striae + Saw-tooth rete + Band-like T-cell + Civatte bodies + DIF Shaggy Fibrinogen ที่ BMZ',
          'Ameloblastoma (Multilocular soap-bubble, ละลายรากฟัน, ขยายกระดูก) vs OKC (โตตามยาวกระดูก มักไม่ขยาย B/L, เคยมี Recurrence สูง)',
        ],
      },
      {
        topic: 'Radiology Errors (OPG) & SLOB Rule',
        relatedTopicId: 'OralMed-Oral-Radiology-Physics',
        points: [
          'OPG ยื่นหน้าเกิน → ฟันหน้าแคบ/ผอม + Spine ซ้อนข้าง | ถอยหลังเกิน → ฟันหน้ากว้าง/อ้วน + Condyle ตกขอบ',
          'ก้มคางเกิน → V-shaped smile + ปลายรากล่างตัดขาด | เงยคางเกิน → Reverse smile + Hard palate ซ้อนทับปลายรากบน',
          'SLOB (Same Lingual, Opposite Buccal): ขยับกระบอก X-ray ไปทางใด วัตถุที่ตามทิศกระบอกอยู่ Lingual/Palatal',
        ],
      },
    ],
  },
  {
    id: 'map-pros',
    specialty: 'ทันตกรรมประดิษฐ์',
    shortName: 'Prostho',
    title: 'ทันตกรรมประดิษฐ์ (Prosthodontics)',
    badge: '3 เสาหลักออกสอบ',
    color: '#0284c7',
    branches: [
      {
        topic: 'Complete Denture (VDO, Borders & Occlusion)',
        relatedTopicId: 'Pros-Jaw-Relations-Occlusion',
        points: [
          'Freeway Space = VDR − VDO (2–4 mm) | Closest Speaking Space เสียง "S" (~1–2 mm) • ถ้า VDO สูงเกิน → ฟันกระทบกัน (Clicking) & ปวด',
          'Posterior Palatal Seal วางหน้าต่อ Vibrating line เล็กน้อยใน Soft palate (Hamular notch–Fovea palatinae) เพื่อความแน่นฐานบน',
          'Support หลักล่าง = Buccal shelf | Primary stress-bearing บน = Hard palate (Residual ridge) | Flange สบเอียงตาม Mylohyoid & Masseter',
        ],
      },
      {
        topic: 'RPD Kennedy Classification & RPI System',
        relatedTopicId: 'Pros-RPD-Design-Biomechanics',
        points: [
          'Kennedy Class I–IV: ฟันซี่หลังสุด (นอกจากไม่แทนที่) กำหนดคลาสก่อนเสมอ (Applegate Rule 8 ข้อ) และมีเฉพาะ "Modification" ไม่มีใน Class IV',
          'RPI (Kennedy Class I/II Distal Extension): Mesial rest + Distal Proximal Plate + I-bar → ลดแรงบิด (Torque) บนฟันหลักเวลาฐานทรุดตัว',
          'Major Connector บน: Palatal strap/plate | ล่าง: Lingual bar (ต้องมีพื้นที่ ≥ 7–8 mm) ถ้าไม่พอใช้ Lingual plate',
        ],
      },
      {
        topic: 'Fixed Pros: Margins, Pontics, Ferrule & Zirconia',
        relatedTopicId: 'Pros-Fixed-Tooth-Preparation',
        points: [
          'Chamfer (0.5 mm) สำหรับ Metal/PFM Lingual | Heavy Chamfer / Radial Shoulder (1.0–1.5 mm มุมในมน) สำหรับ E.max / All-Ceramic',
          'Pontic: Modified Ridge Lap (มาตรฐานสวย+ทำความสะอาดได้), Ovate (สวยสุด), Sanitary (ฟันหลังล่าง), Saddle/Full Ridge Lap (ห้ามใช้!)',
          'Ferrule สูง ≥ 1.5–2.0 mm | Ante’s Law (PDL Abutments ≥ Pontics) | Zirconia ใช้ Al₂O₃ + 10-MDP (ห้ามกัด HF!)',
        ],
      },
    ],
  },
  {
    id: 'map-operative',
    specialty: 'ทันตกรรมบูรณะ/หัตถการ',
    shortName: 'Operative',
    title: 'ทันตกรรมหัตถการ (Operative)',
    badge: '3 เสาหลักออกสอบ',
    color: '#2563eb',
    branches: [
      {
        topic: 'Deep Caries & Pulp Protection',
        relatedTopicId: 'Operative-Pulp-Protection-Deep-Caries',
        points: [
          'Selective Caries Removal: เก็บ Soft/Affected dentin ชั้นในเหนือ Pulp ไว้เล็กน้อยเพื่อป้องกัน Pulp exposure ในฟันมีชีวิต',
          'Direct Pulp Cap (ฟันแท้ Pinpoint exposure + เลือดหยุดใน 2–3 นาที): MTA / Biodentine ให้ผลสำเร็จสูงกว่า Ca(OH)₂',
          'Base vs Liner: Liner บาง ≤ 0.5 mm (Ca(OH)₂/RMGIC) กระตุ้น/กันเคมี | Base หนา ≥ 0.75–1 mm (GIC/ZnOE) กันความร้อน/รับแรงอัด',
        ],
      },
      {
        topic: 'Amalgam Cavity Prep & GIC / RMGIC',
        relatedTopicId: 'Operative-Dental-Amalgam',
        points: [
          'Amalgam Class II: ลึก ≥ 1.5–2.0 mm กัน Bulk fracture, ผนัง B/L Converge ขึ้นบน, Cavosurface 90° Butt-joint, มน Axio-pulpal',
          'Zinc-containing Amalgam + ความชื้น ➔ เกิด H₂ ทำให้ Delayed Expansion หลังอุด 3–5 วัน (เลือก Non-zinc หรือ High-copper)',
          'GIC: ยึดเคมี Ionic bond กับ Ca²⁺ + ปล่อย F⁻ สูง (ทา Varnish กันน้ำ) | RMGIC (+ HEMA) แข็งแรงขึ้นแต่ห้ามวางทับ Exposed pulp',
        ],
      },
      {
        topic: 'Adhesive Systems & C-Factor Control',
        relatedTopicId: 'Operative-Adhesive-Systems',
        points: [
          'Total-etch (Etch & Rinse): 37% H₃PO₄ กัด Enamel 15–30s, Dentin ≤ 15s + คง Moist dentin กัน Hybrid layer ล่ม',
          'Self-etch (Universal 10-MDP): ลดอาการเสียวฟันหลังอุด (ไม่ชะล้าง Smear plug ทั้งหมด) • นิยม Selective Enamel Etch เพิ่มความแน่น',
          'C-Factor (Bonded / Unbonded surfaces): Class I & V มี C-Factor สูงสุด (5/1) → อุด Composite แบบ Oblique ≤ 2 mm/ชั้น',
        ],
      },
    ],
  },
  {
    id: 'map-pedia',
    specialty: 'ทันตกรรมสำหรับเด็ก',
    shortName: 'Pedia',
    title: 'ทันตกรรมสำหรับเด็ก (Pedodontics)',
    badge: '3 เสาหลักออกสอบ',
    color: '#0ea5e9',
    branches: [
      {
        topic: 'Primary Pulp Therapy, SSC & Hall Technique',
        relatedTopicId: 'Pedia-Restorative-Techniques',
        points: [
          'ฟันน้ำนมผุทะลุเฉพาะ Coronal (ไม่มีอาการปวดเอง/ไม่มีหนอง) ➔ Pulpotomy (MTA / Biodentine / Ferric Sulfate / Formocresol)',
          'ฟันน้ำนมตาย/มีหนอง/ปวดเอง (รากยังไม่ละลาย > 1/3) ➔ Pulpectomy อุดด้วยวัสดุละลายพร้อมราก (ZnOE / Vitapex / iodoform)',
          'SSC: ลด Occlusal 1.0–1.5 mm + เก็บ Cervical bulge ไว้ Snap-fit • Hall Technique ครอบเลยไม่กรอ (ห้ามทำถ้ามีหนอง/ปวดเอง)',
        ],
      },
      {
        topic: 'Dental Traumatology (IADT 2020)',
        relatedTopicId: 'Pedia-Dental-Traumatology',
        points: [
          'Avulsion ฟันแท้ (< 60 นาที): แช่ นมเย็น/HBSS → Replant ทันที + Flexible splint 2 สัปดาห์ (Dry > 60 นาที ดาม 4 สัปดาห์)',
          'Avulsion ฟันน้ำนม: "ห้าม Replant เด็ดขาด!" ป้องกันอันตรายต่อหน่อฟันแท้ (Turner’s hypoplasia / Dilaceration)',
          'Intrusion ฟันน้ำนม: ถ้าปลายรากเบนไปทางหน่อฟันแท้ (Lingual) → ถอน! | ถ้าเบนออกหน้า (Labial) → ปล่อยงอกเองได้',
        ],
      },
      {
        topic: 'Fluoride Toxicity, Space Maintainers & Behavior',
        relatedTopicId: 'Pedia-Fluoride-Pharmacology-Toxicity',
        points: [
          'Fluoride PTD = 5 mg/kg → ส่ง รพ. ทันที (< 5 mg/kg ดื่มนม/Ca²⁺) • ยาสีฟัน 1,000–1,500 ppm (เล็กกว่า 3 ปี = เม็ดข้าว | 3–6 ปี = ถั่วเขียว)',
          'Band & Loop (เสีย E/D ซี่เดียว) | Nance / TPA (เสีย 2 ข้างบน) | Lingual Arch (เสีย 2 ข้างล่างหลังฟันหน้าแท้ขึ้นแล้ว)',
          'Tell-Show-Do ใช้ได้ผลกับเด็กทั่วไป | Non-pharmacologic มาก่อน Restraint/Sedation เสมอ',
        ],
      },
    ],
  },
  {
    id: 'map-ortho',
    specialty: 'ทันตกรรมจัดฟัน',
    shortName: 'Ortho',
    title: 'ทันตกรรมจัดฟัน (Orthodontics)',
    badge: '3 เสาหลักออกสอบ',
    color: '#f59e0b',
    branches: [
      {
        topic: 'Cephalometrics & Craniofacial Growth',
        relatedTopicId: 'Ortho-Cephalometric-Analysis',
        points: [
          'SNA (~82°) บอกตำแหน่งขากรรไกรบน | SNB (~80°) บอกขากรรไกรล่าง | ANB (2° ± 2°) แยก Skeletal Class I / II (> 4°) / III (< 0°)',
          'Scammon’s Growth Curve: Neural (สมองเกือบเต็มตอน 6 ปี), Lymphoid (สูงสุด ~12 ปี), General/Jaw (พุ่งช่วง Pubertal spurt)',
          'ขากรรไกรล่างโตช้าและหยุดหลังขากรรไกรบน (หญิง ~15–16 ปี, ชาย ~18–20 ปี) → ผ่าตัด Class III ต้องรอโตเต็มที่ก่อน',
        ],
      },
      {
        topic: 'Mixed Dentition Space & Appliances',
        relatedTopicId: 'Ortho-Space-Analysis-Appliances',
        points: [
          'Ugly Duckling Stage (ฟันหน้าห่างชั่วคราวอายุ 7–11 ปี): เกิดจากหน่อเขี้ยวแท้เบียดรากด้าน Distal ของ Lateral incisor → หายเองได้',
          'Leeway Space of Nance: บน 0.9 mm / ข้าง | ล่าง 1.7 mm / ข้าง • Flush Terminal Plane เปลี่ยนเป็น Class I เมื่อฟัน 6 ล่างเลื่อนมาหน้า',
          'Serial Extraction (C → D → 4): ทำเฉพาะ Class I + Severe crowding + หน้าสมดุล • Thumb sucking แก้ก่อนฟันแท้หน้าขึ้นสมบูรณ์',
        ],
      },
      {
        topic: 'Biomechanics, Anchorage & Retention',
        relatedTopicId: 'Ortho-Biomechanics-Tooth-Movement',
        points: [
          'แรงเคลื่อนฟันเหมาะสม (Light continuous): Intrusion 10–20 g | Tipping/Rotation/Extrusion 35–60 g | Bodily 70–120 g',
          'Heavy force เกินเส้นเลือดฝอย → เกิด Hyalinization (Cell-free zone) + Undermining resorption ทำให้ฟันไม่เดินชั่วคราว & รากละลาย',
          'TADs / Miniscrew = Absolute Anchorage • Fiberotomy (CSF) ตัด Supracrestal fibers ลด Relapse จากฟันบิดหมุน (Rotation)',
        ],
      },
    ],
  },
  {
    id: 'map-tmd',
    specialty: 'ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า',
    shortName: 'TMD/Occ',
    title: 'บดเคี้ยว & อาการปวดใบหน้า (TMD)',
    badge: '3 เสาหลักออกสอบ',
    color: '#0891b2',
    branches: [
      {
        topic: 'DC-TMD Criteria (Disc vs Muscle Disorders)',
        relatedTopicId: 'TMD-DC-TMD-Diagnostic-Criteria',
        points: [
          'Myalgia / Myofascial Pain: ปวดกล้ามเนื้อบดเคี้ยวเมื่อกด/เคี้ยว + อ้าปากลดลงแต่วัด Passive stretch ยืดออกได้อีก (+ ≥ 5 mm)',
          'DDwR (Disc Displacement with Reduction): มี Reciprocal Click (อ้า+หุบ) + Deviation กลับกลาง + อ้ากว้างปกติ',
          'DDwoR (Closed Lock): ไม่มี Click + อ้าปากจำกัด (< 35–40 mm) + Deflection เฉไปด้านที่เป็นตลอดเวลา',
        ],
      },
      {
        topic: 'Mandibular Kinetics & Posselt’s Envelope',
        relatedTopicId: 'TMD-Mandibular-Kinetics-Posselt',
        points: [
          'ระยะแรกของการอ้าปาก (~20–25 mm) = Pure Hinge Rotation ที่ Lower joint compartment | กว้างขึ้น (~40–55 mm) = Translation บน Upper compartment',
          'กล้ามเนื้อเปิดปากหลัก = Inferior Lateral Pterygoid (ดึง Condyle/Disc ไปหน้า) | ปิดปาก = Masseter, Temporalis, Medial Pterygoid',
          'ฟันธรรมชาติที่ดี: Canine Guidance (หรือ Group Function) เวลามี Lateral excursion และ Posterior disclusion เวลา Protrusion',
        ],
      },
      {
        topic: 'Occlusal Splints & Neuropathic Pain',
        relatedTopicId: 'TMD-Occlusal-Schemes-Splints',
        points: [
          'Stabilization (Michigan / Flat-plane) Splint: สบเท่ากันทุกซี่ใน CR + Anterior/Canine guidance → ปลอดภัยสุดสำหรับ Bruxism & Myalgia',
          'Anterior Repositioning Splint: ใส่ชั่วคราวเฉพาะ DDwR ที่มีเสียง/ล็อกรบกวนมาก (ห้ามใส่ตลอด 24 ชม. นานเพราะเสี่ยง Posterior open bite)',
          'Trigeminal Neuralgia: ปวดแปลบเหมือนไฟฟ้าช็อตไม่กี่วินาที กระตุ้นจาก Trigger zone → ยาอันดับแรกคือ Carbamazepine',
        ],
      },
    ],
  },
  {
    id: 'map-comm',
    specialty: 'ทันตกรรมชุมชน',
    shortName: 'Community',
    title: 'ทันตกรรมชุมชน & ชีวสถิติ',
    badge: '3 เสาหลักออกสอบ',
    color: '#10b981',
    branches: [
      {
        topic: 'Ottawa Charter & Levels of Prevention',
        relatedTopicId: 'Community-Health-Promotion-Ottawa',
        points: [
          'Ottawa Charter 5 ด้าน: 1) นโยบายสาธารณะ (ภาษีน้ำตาล) 2) สิ่งแวดล้อมเอื้อ 3) ชุมชนเข้มแข็ง 4) ทักษะส่วนบุคคล 5) ปรับระบบบริการ',
          '3 กลยุทธ์ (A·E·M): Advocate (ผลักดัน) · Enable (สร้างพลัง) · Mediate (ประสานความร่วมมือ)',
          'Primary (ก่อนเกิดโรค: แปรงฟัน/F/Sealant) | Secondary (คัดกรอง-อุดฟันผุระยะแรก) | Tertiary (รักษาราก/ใส่ฟันเทียมฟื้นฟู)',
        ],
      },
      {
        topic: 'Epidemiological Indices & Rose’s Strategy',
        relatedTopicId: 'Community-Epidemiological-Indices',
        points: [
          'WHO CPI Probe (แถบดำ 3.5–5.5 mm): Code 0 ปกติ | 1 Bleeding | 2 Calculus | 3 จมครึ่ง (4–5 mm) | 4 จมมิด (≥ 6 mm → TN 3)',
          'DMFT วัดความชุกฟันผุสะสมตลอดชีวิต (Irreversible) | Fluoridation 0.7 ppm = Population Strategy ที่ลดโรคโดยรวมสูงสุด',
          'Rose’s Strategy: Population Strategy (ลดเสี่ยงทั้งสังคม) vs High-Risk Strategy (มุ่งเฉพาะกลุ่มเสี่ยง เช่น F-varnish เด็กผุสูง)',
        ],
      },
      {
        topic: 'Study Designs & Biostatistics',
        relatedTopicId: 'Community-Biostatistics-Diagnostic-Tests',
        points: [
          'RCT (ลด Bias สูงสุดด้วย Randomization) > Cohort (วัด Incidence / Relative Risk) > Case-Control (โรคหายาก / Odds Ratio) > Cross-sectional (Prevalence)',
          'Screening Test เน้น Sensitivity สูง [TP/(TP+FN)] เพื่อไม่หลุดคนป่วย | Confirmatory Test เน้น Specificity สูง [TN/(TN+FP)]',
          'p < 0.05 = ปฏิเสธ H₀ (มีความแตกต่างจริง) • ถ้า 95% CI ของ OR หรือ RR คร่อมเลข 1.0 = ไม่มีนัยสำคัญทางสถิติ!',
        ],
      },
    ],
  },
];
