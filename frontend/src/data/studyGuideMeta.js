/**
 * Lightweight Study Guide Metadata & Question Matcher Index
 * Separated from heavy lecture guide payloads so Question Review / Practice views
 * do not eagerly pull 291+ KB of study guide prose into the main entry bundle.
 */

export const SPECIALTY_CATEGORIES = [
  {
    "id": "all",
    "name": "ทั้งหมด (All Disciplines)",
    "icon": "",
    "color": "#0d9488"
  },
  {
    "id": "วิทยาเอ็นโดดอนต์",
    "name": "วิทยาเอ็นโดดอนต์ (Endodontics)",
    "icon": "",
    "color": "#e11d48"
  },
  {
    "id": "ศัลยศาสตร์ช่องปาก",
    "name": "ศัลยศาสตร์ช่องปาก (Oral Surgery)",
    "icon": "",
    "color": "#d97706"
  },
  {
    "id": "ทันตกรรมประดิษฐ์",
    "name": "ทันตกรรมประดิษฐ์ (Prosthodontics)",
    "icon": "",
    "color": "#0284c7"
  },
  {
    "id": "ปริทันตวิทยา",
    "name": "ปริทันตวิทยา (Periodontology)",
    "icon": "",
    "color": "#059669"
  },
  {
    "id": "ทันตกรรมบูรณะ/หัตถการ",
    "name": "ทันตกรรมบูรณะ/หัตถการ (Operative)",
    "icon": "",
    "color": "#0d9488"
  },
  {
    "id": "ทันตกรรมสำหรับเด็ก",
    "name": "ทันตกรรมสำหรับเด็ก (Pedodontics)",
    "icon": "",
    "color": "#0ea5e9"
  },
  {
    "id": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "name": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก (Oral Med & Diag)",
    "icon": "",
    "color": "#14b8a6"
  },
  {
    "id": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "name": "บดเคี้ยวและอาการปวดใบหน้า (Occlusion & TMD)",
    "icon": "",
    "color": "#0891b2"
  },
  {
    "id": "ทันตกรรมจัดฟัน",
    "name": "ทันตกรรมจัดฟัน (Orthodontics)",
    "icon": "",
    "color": "#d97706"
  },
  {
    "id": "ทันตกรรมชุมชน",
    "name": "ทันตกรรมชุมชน (Community & Biostat)",
    "icon": "",
    "color": "#059669"
  },
  {
    "id": "กฎหมายและจรรยาบรรณ",
    "name": "กฎหมายและจรรยาบรรณวิชาชีพ (Dental Law & Ethics)",
    "icon": "",
    "color": "#e11d48"
  }
];

export const GUIDE_MATCH_INDEX = [
  {
    "id": "Endo-Pulp-Periapical-Diagnosis",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "AAE 2009 Diagnostic Terminology (เกณฑ์เฉลยข้อสอบ NL)",
      "Pulpal & Periapical Diagnosis",
      "Cold Test & EPT (A-delta vs C Fibers)",
      "อัปเดตเปรียบเทียบ: AAE/ESE Proposed Update 2025–2026"
    ]
  },
  {
    "id": "Endo-Vital-Pulp-Therapy",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "VPT",
      "Apexogenesis",
      "Apexification",
      "Cvek Pulpotomy",
      "MTA"
    ]
  },
  {
    "id": "Endo-Canal-Anatomy-Irrigants",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "Root Canal Anatomy",
      "MB2 Canal",
      "Radix Entomolaris",
      "NaOCl Accident",
      "Irrigation Protocol"
    ]
  },
  {
    "id": "OMFS-Local-Anesthesia-Pharmacology",
    "category": "ศัลยศาสตร์ช่องปาก",
    "specialty": "ศัลยศาสตร์ช่องปาก",
    "must_know_topics": [
      "Local Anesthesia MRD",
      "Lidocaine",
      "Articaine",
      "LAST Management",
      "Vasoconstrictors"
    ]
  },
  {
    "id": "OMFS-Fascial-Space-Infections",
    "category": "ศัลยศาสตร์ช่องปาก",
    "specialty": "ศัลยศาสตร์ช่องปาก",
    "must_know_topics": [
      "Fascial Space Infections",
      "Ludwigs Angina",
      "Mylohyoid Line",
      "Cavernous Sinus Thrombosis"
    ]
  },
  {
    "id": "OMFS-Medical-Emergencies",
    "category": "ศัลยศาสตร์ช่องปาก",
    "specialty": "ศัลยศาสตร์ช่องปาก",
    "must_know_topics": [
      "Medical Emergencies",
      "Vasovagal Syncope",
      "Anaphylaxis Protocol",
      "LAST Management",
      "Hypoglycemia"
    ]
  },
  {
    "id": "Pros-Complete-Denture-Anatomy",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "Complete Denture Anatomy",
      "Buccal Shelf Area",
      "Primary Stress Bearing",
      "Relief Areas",
      "Posterior Palatal Seal"
    ]
  },
  {
    "id": "Pros-RPD-Design-Biomechanics",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "Kennedy Classification",
      "RPI System",
      "Indirect Retainer",
      "Major Connectors",
      "Applegates Rules"
    ]
  },
  {
    "id": "Pros-Fixed-Ferrule-Preparation",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "Ferrule Effect",
      "Supracrestal Tissue Attachment (STA / Biologic Width)",
      "Total Occlusal Convergence",
      "Finish Line Margins",
      "Post and Core"
    ]
  },
  {
    "id": "Perio-Classification-2017",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "AAP/EFP 2018 & TAP E-book 2023 (Case Definition & 5 Exceptions)",
      "Periodontitis Staging (Severity & Complexity) & Grading",
      "CAL Measurement & Normal Bone Level (2 mm below CEJ)",
      "TAP 2025 Tooth-level (4 ระดับ) & Patient-level Prognosis (3 ระดับ + 4 Shifters)",
      "BOP ≥ 10% (Gingivitis on Intact vs Reduced Periodontium)"
    ]
  },
  {
    "id": "Perio-Surgical-Crown-Lengthening",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "Biologic Width",
      "Supracrestal Tissue Attachment",
      "Crown Lengthening Surgery",
      "Ostectomy",
      "Gingivectomy"
    ]
  },
  {
    "id": "Operative-Composite-Resins",
    "category": "ทันตกรรมบูรณะ/หัตถการ",
    "specialty": "ทันตกรรมบูรณะ/หัตถการ",
    "must_know_topics": [
      "C-Factor",
      "Polymerization Shrinkage",
      "Camphorquinone",
      "Composite Layering",
      "Adhesive Systems"
    ]
  },
  {
    "id": "Operative-Pulp-Protection-Adhesive",
    "category": "ทันตกรรมบูรณะ/หัตถการ",
    "specialty": "ทันตกรรมบูรณะ/หัตถการ",
    "must_know_topics": [
      "Remaining Dentin Thickness",
      "Pulp Protection",
      "Selective Caries Removal",
      "10-MDP",
      "Infected vs Affected Dentin"
    ]
  },
  {
    "id": "Pedia-Primary-Pulp-Therapy",
    "category": "ทันตกรรมสำหรับเด็ก",
    "specialty": "ทันตกรรมสำหรับเด็ก",
    "must_know_topics": [
      "Indirect Pulp Treatment (IPT/IPC > 90% Success)",
      "AAPD 2024–2025 Pulpotomy: MTA / Biodentine Preferred over Formocresol",
      "DPC Contraindication in Carious Primary Teeth",
      "Pulpectomy Contraindications: Acute Facial Cellulitis & >1/3 Root Resorption"
    ]
  },
  {
    "id": "Pedia-Space-Maintenance",
    "category": "ทันตกรรมสำหรับเด็ก",
    "specialty": "ทันตกรรมสำหรับเด็ก",
    "must_know_topics": [
      "Primate Space & Leeway Space of Nance",
      "Band & Loop vs Distal Shoe vs LLHA vs Nance",
      "Distal Shoe Contraindications (Hemophilia, IE Risk, Immunocompromised)",
      "Lingual Eruption of Mandibular Incisors (Observe if Mobile)"
    ]
  },
  {
    "id": "Pedia-Dental-Traumatology",
    "category": "ทันตกรรมสำหรับเด็ก",
    "specialty": "ทันตกรรมสำหรับเด็ก",
    "must_know_topics": [
      "Primary Avulsion: Never Replant",
      "Primary Lateral Luxation & Crown Discoloration (Monitor First per IADT 2020)",
      "Primary Intrusion (Labial vs Palatal Apex)",
      "Permanent Avulsion (< 60 Min HBSS/Cold Milk + 2 Weeks Flexible Splint)"
    ]
  },
  {
    "id": "OralMed-Premalignant-Malignancy",
    "category": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "specialty": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "must_know_topics": [
      "WHO 2020/2021 OPMD 11 Conditions",
      "Erythroplakia",
      "Leukoplakia & PVL",
      "Oral Squamous Cell Carcinoma",
      "Incisional Biopsy & 2-Week Rule"
    ]
  },
  {
    "id": "OralMed-Medically-Compromised-CVD",
    "category": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "specialty": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "must_know_topics": [
      "AHA 2021 IE Prophylaxis",
      "Clindamycin Removed",
      "Hypertension Limits",
      "Warfarin INR Cutoff",
      "Antiplatelet Bleeding"
    ]
  },
  {
    "id": "OralMed-Odontogenic-Cysts-Tumors",
    "category": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "specialty": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "must_know_topics": [
      "Odontogenic Keratocyst",
      "OKC PTCH1 Gene",
      "Gorlin Goltz Syndrome",
      "Ameloblastoma",
      "Dentigerous Cyst"
    ]
  },
  {
    "id": "TMD-DC-TMD-Diagnostic-Criteria",
    "category": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "specialty": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "must_know_topics": [
      "DC/TMD Criteria",
      "Disc Displacement with Reduction",
      "Closed Lock",
      "Myalgia vs Myofascial",
      "Stabilization Splint"
    ]
  },
  {
    "id": "Ortho-Biomechanics-Tooth-Movement",
    "category": "ทันตกรรมจัดฟัน",
    "specialty": "ทันตกรรมจัดฟัน",
    "must_know_topics": [
      "Center of Resistance",
      "Center of Rotation",
      "Moment to Force Ratio",
      "Frontal vs Undermining Resorption",
      "Scammons Growth Curve"
    ]
  },
  {
    "id": "Community-Biostatistics-Diagnostic-Tests",
    "category": "ทันตกรรมชุมชน",
    "specialty": "ทันตกรรมชุมชน",
    "must_know_topics": [
      "Sensitivity and Specificity",
      "PPV and Prevalence",
      "DMFT Index",
      "CPI Index",
      "Spaulding Classification"
    ]
  },
  {
    "id": "Law-Sanatorium-Act",
    "category": "กฎหมายและจรรยาบรรณ",
    "specialty": "กฎหมายและจรรยาบรรณ",
    "must_know_topics": [
      "Sanatorium Act",
      "Licensee vs Operator",
      "Clinic Advertising Section 38",
      "Unlicensed Clinic Penalty",
      "Medical Records Retention"
    ]
  },
  {
    "id": "Law-Dental-Council-Ethics-DVI",
    "category": "กฎหมายและจรรยาบรรณ",
    "specialty": "กฎหมายและจรรยาบรรณ",
    "must_know_topics": [
      "Dental Ethics Section 39",
      "Patient Confidentiality",
      "DVI Interpol Guidelines",
      "Gustafson Criteria",
      "Demirjian Method"
    ]
  },
  {
    "id": "Law-Dental-Nurses-MOPH-Scope",
    "category": "กฎหมายและจรรยาบรรณ",
    "specialty": "กฎหมายและจรรยาบรรณ",
    "must_know_topics": [
      "Dental Nurses MOPH Scope",
      "Clause 4.3.3 Written Assignment",
      "Dental Act Section 28",
      "Private Clinic Prohibition"
    ]
  },
  {
    "id": "Endo-Instrumentation-Obturation",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "Apical Constriction (0.5–1.0 mm จาก Radiographic Apex)",
      "Electronic Apex Locator (EAL) + Radiograph",
      "Master Apical File (MAF) & Tug-back",
      "Bioceramic / Calcium Silicate vs Resin Sealer",
      "Coronal Orifice Barrier (1–2 mm)"
    ]
  },
  {
    "id": "Endo-Complications-Fractures",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "Vertical Root Fracture (VRF): J-shaped Radiolucency & Narrow Deep Pocket",
      "Furcation & Strip Perforation Repair (MTA / Biodentine)",
      "Ledge Formation & Zipping",
      "Separated File Management & Danger Zone"
    ]
  },
  {
    "id": "Endo-Resorption",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "SLOB Rule (Clark's Rule) แยก Internal vs External",
      "Internal Inflammatory Resorption & Pink Tooth of Mummery",
      "External Replacement Resorption (Ankylosis — Metallic Percussion Sound)",
      "External Cervical Invasive Resorption"
    ]
  },
  {
    "id": "Endo-Canal-Anatomy-Access",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "Krasner & Rankow Laws (Centrality, Concentricity, Color Change)",
      "MB2 Localization ใน Maxillary First Molar (60–80%)",
      "Vertucci Classification & C-shaped Canal (Asian Mandibular 2nd Molar)",
      "Conservation of Pericervical Dentin (PCD)"
    ]
  },
  {
    "id": "Endo-Open-Apex-Management",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "Hertwig's Epithelial Root Sheath (HERS)",
      "Apexogenesis (Vital Pulp ➔ VPT / Cvek)",
      "Apexification (Non-Vital ➔ Ca(OH)2 vs MTA Apical Plug)",
      "Regenerative Endodontics / Revascularization"
    ]
  },
  {
    "id": "Endo-Microbiology-Infection",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "Primary Infection (Polymicrobial Obligate Anaerobes)",
      "Secondary / Persistent Infection (Enterococcus faecalis & Candida)",
      "Extra-radicular Biofilm (Actinomyces israelii / Propionibacterium)",
      "RDU: ข้อบ่งชี้ Systemic Antibiotic ทางเอ็นโดดอนต์"
    ]
  },
  {
    "id": "Endo-Pulp-Biology-Neurophysiology",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "Brännström's Hydrodynamic Theory",
      "A-delta Fibers vs Unmyelinated C-Fibers",
      "Tertiary Dentin (Reactionary vs Reparative)",
      "Referred Pain & Convergence Theory"
    ]
  },
  {
    "id": "Endo-Irrigants-Intracanal-Medication",
    "category": "วิทยาเอ็นโดดอนต์",
    "specialty": "วิทยาเอ็นโดดอนต์",
    "must_know_topics": [
      "NaOCl: ละลายเนื้อเยื่ออินทรีย์ & ฆ่าเชื้อ (Saponification)",
      "17% EDTA: กำจัด Smear Layer ส่วนอนินทรีย์",
      "2% CHX: Substantivity (ต้าน E. faecalis, ไม่ละลายเนื้อเยื่อ)",
      "Ca(OH)2 Mechanism & Endotoxin Neutralization"
    ]
  },
  {
    "id": "OMFS-Exodontia-Biomechanics",
    "category": "ศัลยศาสตร์ช่องปาก",
    "specialty": "ศัลยศาสตร์ช่องปาก",
    "must_know_topics": [
      "Lever, Wedge & Wheel-and-Axle Principles of Elevators",
      "Forceps Selection (#150, #151, #17, #23 Cowhorn, #88R/L) & Dry Socket",
      "AHA 2021 Infective Endocarditis Prophylaxis (No Clindamycin!) & ADA 2015 PJI",
      "SDCEP 2022 Anticoagulants/Antiplatelets & ADA 2019/2023 Antibiotics/Pain"
    ]
  },
  {
    "id": "OMFS-Impacted-Teeth",
    "category": "ศัลยศาสตร์ช่องปาก",
    "specialty": "ศัลยศาสตร์ช่องปาก",
    "must_know_topics": [
      "Winter's Angulation (Mesioangular ง่ายสุด vs Distoangular ยากสุด)",
      "Pell & Gregory Class I–III & Position A–C",
      "White Lines of Winter & Nerve Proximity Signs (OPG Red Flags)",
      "Flap Design (Envelope vs Triangular) & Coronectomy"
    ]
  },
  {
    "id": "OMFS-Anesthesia-Techniques",
    "category": "ศัลยศาสตร์ช่องปาก",
    "specialty": "ศัลยศาสตร์ช่องปาก",
    "must_know_topics": [
      "IANB (Pterygomandibular Space) & Long Buccal Nerve",
      "Gow-Gates vs Vazirani-Akinosi Closed-Mouth Block",
      "PSA Block & Pterygoid Venous Plexus Hematoma",
      "Facial Nerve Palsy (Parotid Injection), Trismus & Needle Breakage"
    ]
  },
  {
    "id": "OMFS-Oroantral-Communication",
    "category": "ศัลยศาสตร์ช่องปาก",
    "specialty": "ศัลยศาสตร์ช่องปาก",
    "must_know_topics": [
      "Nose-Blowing Test (ความแม่นและข้อควรระวัง)",
      "ขนาดรูทะลุ (< 2 mm vs 2–6 mm vs > 6 mm)",
      "Rehrmann Buccal Advancement Flap & Buccal Fat Pad",
      "Sinus Precautions & RDU Antibiotics/Decongestants"
    ]
  },
  {
    "id": "OMFS-Bone-Pathology-Necrosis",
    "category": "ศัลยศาสตร์ช่องปาก",
    "specialty": "ศัลยศาสตร์ช่องปาก",
    "must_know_topics": [
      "AAOMS 2022 MRONJ Criteria (Exposed Bone > 8 Weeks)",
      "IV Zoledronate / Denosumab (3–4 Mo Surgical Window) vs Oral Alendronate",
      "Bisphosphonate Drug Holiday Controversy (Insufficient Evidence 2022) & Early Stage 1–3 Surgery",
      "Osteoradionecrosis (ORN > 60 Gy) & PENTOCLO"
    ]
  },
  {
    "id": "OMFS-Maxillofacial-Trauma",
    "category": "ศัลยศาสตร์ช่องปาก",
    "specialty": "ศัลยศาสตร์ช่องปาก",
    "must_know_topics": [
      "ATLS Primary Survey (ABCDE & Airway with C-Spine Protection)",
      "Mandibular Fracture Sites (Condyle > Angle > Body > Symphysis) & Muscle Pull",
      "Le Fort I, II, III Landmarks & CSF Rhinorrhea",
      "Zygomaticomaxillary Complex (ZMC) Tripod Fracture & Diplopia"
    ]
  },
  {
    "id": "Perio-Examination-Indices",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "สูตรคำนวณ Clinical Attachment Loss (CAL) จาก CEJ",
      "Miller Mobility, Hamp vs Glickman Furcation & Probing Force (20–25 g)",
      "Tooth-level Prognosis 4 ระดับ (TAP Guideline 2025 / Kwok & Caton)",
      "Patient-level Prognosis 3 ระดับ & 4 Prognosis Shifters (TAP 2025)"
    ]
  },
  {
    "id": "Perio-Etiology-Microbiology",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "Socransky Microbial Complexes (Red vs Orange)",
      "Aggregatibacter actinomycetemcomitans (JP2/Grade C)",
      "Page & Schroeder 4 Histologic Stages (Initial–Advanced)",
      "MMPs, RANKL/OPG & Systemic Links (DM / Smoking)"
    ]
  },
  {
    "id": "Perio-Non-Surgical-Instrumentation",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "Universal vs Area-Specific (Gracey Curettes #1-2 ถึง #17-18)",
      "มุมขูดเครื่องมือ (Angulation: 45°–90° Optimal ~70°)",
      "Modified Pen Grasp & Intraoral Finger Rest",
      "Critical Probing Depth & Limitations of SRP"
    ]
  },
  {
    "id": "Perio-Drug-Induced-Enlargement",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "3 กลุ่มยาหลัก: Anticonvulsant (Phenytoin), CCB (Nifedipine/Amlodipine), Immunosuppressant (Cyclosporine)",
      "ลักษณะคลินิก: Interdental Papilla แข็งชมพู + Pseudopocket",
      "กลไก Fibroblast Inhibition of Collagenase",
      "การจัดการ: OHI/SRP ➔ ปรึกษาแพทย์เปลี่ยนยา ➔ Gingivectomy"
    ]
  },
  {
    "id": "Perio-Mucogingival-Root-Coverage",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "Miller Class I–IV vs Cairo 2018 (RT1, RT2, RT3)",
      "FGG (Free Gingival Graft: เพิ่ม Keratinized Tissue) vs SCTG (Root Coverage Gold Standard)",
      "Lateral / Coronally Positioned Flap",
      "Tension Test & Adequate Width of Attached Gingiva"
    ]
  },
  {
    "id": "Perio-Biologic-Width-Crown-Lengthening",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "Supracrestal Tissue Attachment (STA) = JE (0.97 mm) + CT (1.07 mm) ≈ 2.04 mm",
      "กฎ 3 mm ระหว่าง Crown Margin ถึง Alveolar Crest",
      "การละเมิด STA: Gingival Inflammation vs Bone Resorption",
      "Functional Crown Lengthening (Ostectomy + Apically Positioned Flap) vs Orthodontic Extrusion"
    ]
  },
  {
    "id": "Perio-Acute-Conditions-Abscess",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "Periodontal Abscess vs Periapical Abscess (Vitality & Bone Loss)",
      "Necrotizing Ulcerative Gingivitis (NUG: Punched-out Papillae, Pseudomembrane)",
      "Endo-Perio Lesion Classification (Primary Endo vs Primary Perio)",
      "Emergency Drainage + Debridement + RDU Antibiotics"
    ]
  },
  {
    "id": "Perio-Regeneration-GTR",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "Intrabony Defects (1-Wall, 2-Wall, 3-Wall — ดีที่สุด!)",
      "Guided Tissue Regeneration (GTR): Epithelial Exclusion Principle",
      "Osteogenesis vs Osteoinduction vs Osteoconduction",
      "Autograft vs Allograft (DFDBA/FDBA) vs Xenograft vs Biologics (EMD)"
    ]
  },
  {
    "id": "Perio-Periodontal-Surgery-Flaps",
    "category": "ปริทันตวิทยา",
    "specialty": "ปริทันตวิทยา",
    "must_know_topics": [
      "3 Basic Incisions of Flap (Internal Bevel, Crevicular, Interdental)",
      "Modified Widman Flap (MWF) vs Apically Positioned Flap (APF) vs Undisplaced Flap",
      "Ostectomy (ตัดกระดูกยึดฟัน) vs Osteoplasty (แต่งสันกระดูกไม่ยึดฟัน)",
      "External Bevel Gingivectomy (Indications & Contraindications)"
    ]
  },
  {
    "id": "Operative-Cariology-Pathology",
    "category": "ทันตกรรมบูรณะ/หัตถการ",
    "specialty": "ทันตกรรมบูรณะ/หัตถการ",
    "must_know_topics": [
      "Critical pH: Enamel (5.5) vs Dentin/Cementum (6.2–6.7) vs Fluorapatite (4.5)",
      "Stephan Curve & Ecological Plaque Hypothesis (S. mutans / Lactobacillus / Actinomyces)",
      "ICDAS II (0–6) & ICCMS Radiographic Score (RA1–RA3, RB4, RC5–RC6)",
      "ADA 2018 Nonrestorative (38% SDF, 5% NaF, 5000 ppm NaF) & ADA 2023 Selective Removal"
    ]
  },
  {
    "id": "Operative-Dental-Amalgam",
    "category": "ทันตกรรมบูรณะ/หัตถการ",
    "specialty": "ทันตกรรมบูรณะ/หัตถการ",
    "must_know_topics": [
      "Low-Copper vs High-Copper Amalgam (Elimination of Gamma-2 Phase Sn7-8Hg)",
      "Zinc-Containing Amalgam + Moisture = Delayed Expansion",
      "Resistance Form & Retention Form (90° Cavosurface Margin, Slot Grooves)",
      "Minamata Convention (COP-5 <15 ปี/ตั้งครรภ์ & COP-6 2034 Global Phase-out)"
    ]
  },
  {
    "id": "Operative-GIC-RMGIC",
    "category": "ทันตกรรมบูรณะ/หัตถการ",
    "specialty": "ทันตกรรมบูรณะ/หัตถการ",
    "must_know_topics": [
      "Acid-Base Reaction (Polyacrylic Acid + Fluoroaluminosilicate Glass)",
      "Chemical Bond: Carboxyl (COO-) Chelation with Ca2+ in Hydroxyapatite",
      "Water Balance Vulnerability (Syneresis & Imbibition / Varnish Coat)",
      "RMGIC Dual Setting & Fluoride Recharge Mechanism"
    ]
  },
  {
    "id": "Operative-NCCL-Hypersensitivity",
    "category": "ทันตกรรมบูรณะ/หัตถการ",
    "specialty": "ทันตกรรมบูรณะ/หัตถการ",
    "must_know_topics": [
      "Abrasion (V-shaped/Notched จากแปรงฟัน) vs Erosion (Saucer/Cupped จากกรด) vs Abfraction (Wedge จากแรงเค้น)",
      "Intrinsic Erosion (GERD/Bulimia — Palatal ฟันบน) vs Extrinsic Erosion (น้ำอัดลม — Buccal ฟันหน้า)",
      "Brännström's Hydrodynamic Theory & Desensitizing Agents",
      "KNO3 (Depolarize Nerve) vs Oxalate/Glutaraldehyde/Fluoride (Occlude Tubules)"
    ]
  },
  {
    "id": "Operative-Adhesive-Systems",
    "category": "ทันตกรรมบูรณะ/หัตถการ",
    "specialty": "ทันตกรรมบูรณะ/หัตถการ",
    "must_know_topics": [
      "Enamel Bonding (Micromechanical Tags) vs Dentin Bonding (Hybrid Layer — Nakabayashi)",
      "Etch-and-Rinse (Total-Etch: 3-Step vs 2-Step)",
      "Self-Etch (1-Step vs 2-Step Mild) & Selective Enamel Etching",
      "10-MDP (Chemical Bond to Ca2+ / Zirconia) & MMPs"
    ]
  },
  {
    "id": "Operative-Pulp-Protection-Deep-Caries",
    "category": "ทันตกรรมบูรณะ/หัตถการ",
    "specialty": "ทันตกรรมบูรณะ/หัตถการ",
    "must_know_topics": [
      "Remaining Dentin Thickness (RDT ≥ 2.0 mm vs 0.5–<2.0 mm vs < 0.5 mm)",
      "1-Step Selective Caries Removal (ADA 2023 / ESE 2019 Preferred) vs Stepwise",
      "Liners: MTA / Biodentine / Ca(OH)2 vs Bases: RMGIC / GIC",
      "ทฤษฎีการป้องกัน Microleakage vs Thermal Insulation"
    ]
  },
  {
    "id": "Operative-Bleaching-Esthetics",
    "category": "ทันตกรรมบูรณะ/หัตถการ",
    "specialty": "ทันตกรรมบูรณะ/หัตถการ",
    "must_know_topics": [
      "Hydrogen Peroxide (In-Office 30–38%) vs Carbamide Peroxide (10% = ~3.5% HP) vs Sodium Perborate",
      "Delayed Composite Bonding หลังฟอกสีฟัน (Wait 1–2 Weeks!)",
      "External Cervical Resorption in Non-Vital Walking Bleach (Barrier 2 mm ที่ CEJ)",
      "Porcelain Veneers Depth (0.3–0.5 mm) & Hydrofluoric Acid + Silane"
    ]
  },
  {
    "id": "TMD-Masticatory-Muscle-Anatomy",
    "category": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "specialty": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "must_know_topics": [
      "Elevators (Masseter, Temporalis, Medial Pterygoid) vs Depressors (Digastric, Geniohyoid, Mylohyoid)",
      "Inferior Lateral Pterygoid (Opening/Protrusion) vs Superior Lateral Pterygoid (Clenching/Power Stroke)",
      "5 Primary Muscles Innervated by CN V3 vs Digastric Posterior (CN VII)",
      "TMJ Histology: Fibrocartilage (Avascular/Non-innervated Center) vs Retrodiscal Tissue"
    ]
  },
  {
    "id": "TMD-Mandibular-Kinetics-Posselt",
    "category": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "specialty": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "must_know_topics": [
      "Rotation (~20–25 mm in Lower Compartment) vs Translation (Upper Compartment)",
      "Centric Relation (CR) vs Maximum Intercuspation (CO/MI) & Postural Rest Position",
      "Posselt's Envelope of Motion (Sagittal Border Path Points)",
      "Working vs Non-Working Condyle Movements (Bennett Shift & Condylar Guidance)"
    ]
  },
  {
    "id": "TMD-Occlusal-Schemes-Splints",
    "category": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "specialty": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "must_know_topics": [
      "Mutually Protected Occlusion (Canine Guidance) vs Group Function vs Bilateral Balanced",
      "Stabilization Splint (Michigan / Hard Acrylic Flat-Plane) vs ARS",
      "Anterior Repositioning Splint (ARS) Posterior Open Bite Risk",
      "DC/TMD: DDwR (Reciprocal Click) vs DDwoR (Closed Lock)"
    ]
  },
  {
    "id": "TMD-Orofacial-Pain-Neuropathic",
    "category": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "specialty": "ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า",
    "must_know_topics": [
      "Trigeminal Neuralgia (Electric Shock, ≤2 min, Trigger Zone) & Carbamazepine",
      "HLA-B*1502 Pharmacogenomic Screening & CYP3A4 Interactions (Amitriptyline)",
      "Giant Cell (Temporal) Arteritis (Jaw Claudication + ESR/CRP Emergency)",
      "PIFP / PDAP (Atypical Odontalgia), Myofascial Referred Pain & Allodynia vs Hyperalgesia"
    ]
  },
  {
    "id": "Pros-Jaw-Relations-Occlusion",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "VDR (Rest) − VDO (Occluding) = Freeway Space (2–4 mm) & Ala-Tragus (Camper's) Line",
      "Sibilant Test (/s/ Closest Speaking Space 1–2 mm) & Excessive/Insufficient VDO Signs",
      "Primary vs Secondary Stress-Bearing Areas (Maxilla & Mandible)",
      "Complete Denture Occlusion (Bilateral Balanced, Lingualized & Monoplane)"
    ]
  },
  {
    "id": "Pros-RPD-Classification-Surveying",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "Kennedy Class I–IV + Applegate's 8 Rules (Always Most Posterior Area Governs!)",
      "Modification Spaces (จำนวนช่องว่างเสริม — Class IV ไม่มี Mod!)",
      "5 Parts of Ney Surveyor (Analyzing Rod, Carbon Marker, Undercut Gauges 0.01/0.02/0.03\", Wax Trimmer)",
      "4 Determinants of Path of Insertion (Guiding Planes, Retentive Areas, Interferences, Esthetics)"
    ]
  },
  {
    "id": "Pros-Fixed-Tooth-Preparation",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "Total Occlusal Convergence (TOC: Ideal 6° หรือ 10°–20° ทางคลินิก)",
      "Retention (ต้านหลุดตามแนวใส่) vs Resistance Form (ต้านแรงเฉือนเอียง — Wall Height & Diameter)",
      "Finish Lines: Feather-edge vs Chamfer (Cast/PFM Lingual) vs Heavy Chamfer/Radial Shoulder (All-Ceramic)",
      "Occlusal Reduction: Functional Cusp Bevel (1.5 mm) vs Non-Functional (1.0 mm) & Zirconia/E.max"
    ]
  },
  {
    "id": "Pros-Fixed-Provisional-Impression",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "Double-Cord Retraction Technique & Hemostatic Agents (AlCl3 vs Ferric Sulfate)",
      "PVS (Addition Silicone) Latex Glove Sulfur Inhibition Trap",
      "Polyether Hydrophilicity & Rigidity vs Polysulfide vs Condensation Silicone",
      "Pouring Time Windows & Non-Eugenol Temporary Cements"
    ]
  },
  {
    "id": "Pros-Dental-Implants",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "3D Safety Distances (Tooth-Implant 1.5 mm, Implant-Implant 3.0 mm, IAN ≥ 2.0 mm)",
      "Primary vs Secondary Stability (Osseointegration Stability Dip สัปดาห์ที่ 2–4)",
      "Biological Differences: No PDL / No Shock Absorption / Circular Fibers",
      "Screw-Retained vs Cement-Retained & Mucositis vs Peri-implantitis"
    ]
  },
  {
    "id": "Pros-RPD-Components-Biomechanics",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "Kennedy Class I/II Dual Support & Fulcrum Line Rotation",
      "RPI System (Mesial Rest + Proximal Plate + I-Bar 0.01\" @ Mid-B/MB) vs RPA",
      "Indirect Retainer (ต้านฐานฟันเทียมยกห่างสันเหงือก)",
      "Major Connectors: Lingual Bar (≥ 7–8 mm Space from Marginal Gingiva) vs Lingual Plate (< 7–8 mm, e.g. 6 mm)"
    ]
  },
  {
    "id": "Pros-Pontic-Design",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "Ante's Law (PDL Area of Abutments ≥ Pontics) & Crown-to-Root Ratio",
      "Modified Ridge Lap (Esthetic Standard) vs Ovate (Socket Esthetics) vs Sanitary/Hygienic",
      "Why Full Ridge Lap / Saddle is Contraindicated",
      "Pier Abutment & Non-Rigid Connector Placement"
    ]
  },
  {
    "id": "Pros-Fixed-Cements-Post-Core",
    "category": "ทันตกรรมประดิษฐ์",
    "specialty": "ทันตกรรมประดิษฐ์",
    "must_know_topics": [
      "Purpose of Post (Retain Core Only — Does NOT Strengthen Root!)",
      "Ferrule Effect (สูง ≥ 1.5–2.0 mm, หนา ≥ 1.0 mm 360°) & Apical Seal ≥ 4–5 mm GP",
      "Fiber Post vs Custom Cast Post & Core",
      "Cement Pairing: Resin vs RMGIC vs Glass vs Zirconia (HF+Silane vs Al2O3+MDP)"
    ]
  },
  {
    "id": "Pedia-Behavior-Guidance",
    "category": "ทันตกรรมสำหรับเด็ก",
    "specialty": "ทันตกรรมสำหรับเด็ก",
    "must_know_topics": [
      "Frankl (1–4) & Wright's Classification: Lacking Cooperative (<3 yrs) vs Potentially Cooperative",
      "Voice Control Ineffective in Lacking Cooperative Toddlers; Ban on HOME (AAPD 2024)",
      "Pediatric LA MRD: Lidocaine/Mepivacaine 4.4 mg/kg & Articaine 7.0 mg/kg (>4 yrs)",
      "AHA 2021 Pediatric IE Prophylaxis: Amoxicillin 50 mg/kg; Azithromycin 15 mg/kg / Cephalexin 50 mg/kg (No Clindamycin!)"
    ]
  },
  {
    "id": "Pedia-Fluoride-Pharmacology-Toxicity",
    "category": "ทันตกรรมสำหรับเด็ก",
    "specialty": "ทันตกรรมสำหรับเด็ก",
    "must_know_topics": [
      "1,000–1,500 ppm Toothpaste (0.22% NaF / 0.76% SMFP = 1000 ppm, NEVER 10% SMFP!)",
      "Thai Supplement Tablets: 0.55 mg NaF (= 0.25 mg F⁻) / 1.1 mg NaF (= 0.50 mg F⁻)",
      "5% NaF Varnish (22,600 ppm) vs 38% SDF vs 1.23% APF vs 0.05% Daily / 0.2% Weekly MW",
      "PTD = 5 mg F/kg & Emergency Calcium Gluconate / Milk Rescue"
    ]
  },
  {
    "id": "Pedia-Restorative-Techniques",
    "category": "ทันตกรรมสำหรับเด็ก",
    "specialty": "ทันตกรรมสำหรับเด็ก",
    "must_know_topics": [
      "Anterior S-ECC: Strip Crown / Zirconia (NOT Molar SSC!)",
      "SSC Adaptation Pliers: Howe #110 (M-D Width), Abell #112 (Contact), Johnson #114, Crimping #417",
      "Hall Technique (No LA/No Drilling) & 38% SDF",
      "Minamata COP-5 Amalgam Restriction (< 15 yrs) & Sealant Selection"
    ]
  },
  {
    "id": "Pedia-Young-Permanent-Teeth",
    "category": "ทันตกรรมสำหรับเด็ก",
    "specialty": "ทันตกรรมสำหรับเด็ก",
    "must_know_topics": [
      "Immature Open Apex: Cvek Partial Pulpotomy (Apexogenesis) vs Apexification / Regenerative Endo",
      "MIH (Demarcated Opacities + PEB) vs Fluorosis MID (Microabrasion / Resin Infiltration / Bleaching)",
      "Mesiodens Surgical Timing (Remove when 11/21 Root 2/3 Formed vs Immediate if Obstructing)",
      "Ectopic Eruption 6 & Reactive Gingival Lesions (PG / PGCG = Chronic Irritation)"
    ]
  },
  {
    "id": "OralMed-Oral-Radiology-Physics",
    "category": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "specialty": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "must_know_topics": [
      "kVp (Beam Quality / Penetrability / Contrast) vs mAs (Quantity / Density)",
      "Stochastic (No Threshold: Cancer/Genetic) vs Deterministic (Threshold: Cataract/Mucositis)",
      "ADA Feb 2024 Shielding Update, Rectangular Collimator, ALADAIP & AAPD Pediatric Imaging",
      "Panoramic Errors (Too Far Forward vs Back / Chin Up vs Down), Film Processing Faults & SLOB"
    ]
  },
  {
    "id": "OralMed-Vesiculobullous-Ulcers",
    "category": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "specialty": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "must_know_topics": [
      "Pemphigus Vulgaris (Intraepithelial/Suprabasal + Fish-net IgG + Desmoglein 3)",
      "Mucous Membrane Pemphigoid (Subepithelial + Linear IgG/C3 + Eye Symblepharon)",
      "Oral Lichen Planus (Wickham Striae + Saw-tooth + Band-like T-cell + Shaggy Fibrinogen)",
      "HSV / Herpes Zoster (VZV Unilateral) vs RAU vs Candida Denture Stomatitis (IDSA)"
    ]
  },
  {
    "id": "OralMed-Medically-Compromised-Endo-Renal",
    "category": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "specialty": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "must_know_topics": [
      "Diabetes Mellitus (ADA 2025/2026: HbA1c < 7%, Level 1 < 70 / Level 2 < 54 mg/dL, Rule of 15)",
      "Hyperthyroidism / Thyrotoxicosis (Avoid Epinephrine!)",
      "Chronic Kidney Disease (Non-Dialysis Day, Avoid AV Fistula Arm, No NSAIDs)",
      "Pediatric ALL Chemotherapy (Oral Mucositis #1 / ANC < 1,000) & MRONJ (AAOMS 2022)"
    ]
  },
  {
    "id": "OralMed-Salivary-Gland-Pathology",
    "category": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "specialty": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "must_know_topics": [
      "Mucocele (Extravasation — No Epithelial Lining) vs Ranula (Floor of Mouth / Sublingual)",
      "Sialolithiasis (Wharton's Submandibular Duct > 80% — Mandibular Occlusal Film)",
      "Pleomorphic Adenoma vs Mucoepidermoid vs Adenoid Cystic (Perineural) & Sialometaplasia",
      "Hyposalivation Thresholds, Snyder Test (Lactobacillus 24/48/72h) & Buffer Capacity (HCl)"
    ]
  },
  {
    "id": "OralMed-Medically-Compromised-Bleeding",
    "category": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "specialty": "วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก",
    "must_know_topics": [
      "Coagulation Tests: PT/INR (Extrinsic/Warfarin), aPTT (Intrinsic/Heparin/Hemophilia), Platelet/PFA-100",
      "Safe Warfarin Dental Window: INR ≤ 3.5 (ไม่หยุดยา! ใช้ Local Hemostatic Measures)",
      "Antiplatelets (Aspirin/Clopidogrel Dual Therapy — DO NOT Stop!) & DOACs",
      "Local Hemostasis (Gelfoam, Surgicel, Tranexamic Acid Mouthwash), DDAVP & CYP2C9 Interactions"
    ]
  },
  {
    "id": "Ortho-Cephalometric-Analysis",
    "category": "ทันตกรรมจัดฟัน",
    "specialty": "ทันตกรรมจัดฟัน",
    "must_know_topics": [
      "Cranial & Skeletal Landmarks (S, N, Po, Or, A, B, Go, Me, Gn)",
      "SNA (~82°), SNB (~80°), ANB (~2° ± 2°) & Wits Appraisal",
      "Vertical Dimension: SN-MP (~32°) & FMA (~25°) — Hyper vs Hypodivergent",
      "Dental Inclination: U1-SN (~104°), U1-NA (22°/4mm), L1-NB (25°/4mm), IMPA (~90°)"
    ]
  },
  {
    "id": "Ortho-Craniofacial-Growth",
    "category": "ทันตกรรมจัดฟัน",
    "specialty": "ทันตกรรมจัดฟัน",
    "must_know_topics": [
      "Scammon's Growth Curves (Neural, General/Somatic, Lymphoid, Genital)",
      "Intramembranous (Vault/Maxilla/Mandible Surface) vs Endochondral (Cranial Base Synchondroses & Condylar Cartilage)",
      "Spheno-occipital Synchondrosis (ปิดช้าสุด ~15–20 ปี) & Displacement vs Remodeling",
      "Growth Completion Order: Transverse ➔ AP ➔ Vertical & Optimal Intervention Windows"
    ]
  },
  {
    "id": "Ortho-Space-Analysis-Appliances",
    "category": "ทันตกรรมจัดฟัน",
    "specialty": "ทันตกรรมจัดฟัน",
    "must_know_topics": [
      "Tanaka-Johnston Formula (4 Mandibular Incisors / 2 + 11.0 บน / + 10.5 ล่าง)",
      "Leeway Space of Nance (บน 0.9 / ล่าง 1.7 mm/ข้าง) vs E-space (2.0–2.5 mm) & Incisor Liability",
      "Palatally Displaced Canine (Ericson & Kurol Sector 1–2 = ~91% หลังถอน C อายุ 10–13 ปี)",
      "Catlan's Lower Inclined Plane (1–3 wks), Z-spring, Lingual Holding Arch & Sealant vs PRR"
    ]
  },
  {
    "id": "Ortho-Retention-Relapse",
    "category": "ทันตกรรมจัดฟัน",
    "specialty": "ทันตกรรมจัดฟัน",
    "must_know_topics": [
      "PDL Reorganization (3–4 เดือน) vs Supracrestal Gingival Elastic Fibers (> 1 ปี)",
      "Full-Time (3–6 เดือนแรก) ➔ Part-Time Nighttime Retention",
      "Circumferential Supracrestal Fiberotomy (CSF / Edwards Procedure)",
      "Hawley (Allows Settling) vs Vacuum-Formed / Essix vs Bonded Lingual Retainer"
    ]
  },
  {
    "id": "Ortho-Anchorage-TADs",
    "category": "ทันตกรรมจัดฟัน",
    "specialty": "ทันตกรรมจัดฟัน",
    "must_know_topics": [
      "Optimal Light Continuous Force (Tipping 35–60g, Bodily 70–120g, Intrusion 10–20g)",
      "Anchorage Classification: Group A (Max ≥75% Retraction), B (50:50), C (Protraction)",
      "Center of Resistance (CRe) vs Moment-to-Force Ratio (M/F Ratio)",
      "TADs / Miniscrews Indications, Stability & Safe Interradicular Zones"
    ]
  },
  {
    "id": "Community-Epidemiological-Indices",
    "category": "ทันตกรรมชุมชน",
    "specialty": "ทันตกรรมชุมชน",
    "must_know_topics": [
      "DMFT (32/28 ซี่, กฎอายุ < 30 vs ≥ 30 ปี ของ WHO 5th ed.) & dmft (20 ซี่)",
      "SiC Index (Significant Caries Index — ค่าเฉลี่ย DMFT ของ 1/3 ที่ผุสูงสุด)",
      "CPI / CPITN Index (Codes 0–4 & 10 Index Teeth / WHO Probe 0.5 mm Ball Tip)",
      "Dean's Fluorosis Index (Worst Two Teeth ➔ Lesser Score Rule) & OHI-S (Greene-Vermillion)"
    ]
  },
  {
    "id": "Community-Health-Promotion-Ottawa",
    "category": "ทันตกรรมชุมชน",
    "specialty": "ทันตกรรมชุมชน",
    "must_know_topics": [
      "5 Action Areas of Ottawa Charter (1986)",
      "Leavell & Clark 3 Levels of Prevention (Primary, Secondary, Tertiary)",
      "Geoffrey Rose: Whole-Population Strategy vs High-Risk Strategy",
      "Behavior Change Models (HBM, Transtheoretical Stages of Change, PRECEDE-PROCEED)"
    ]
  },
  {
    "id": "Community-Health-Systems-Insurance",
    "category": "ทันตกรรมชุมชน",
    "specialty": "ทันตกรรมชุมชน",
    "must_know_topics": [
      "3 กองทุนไทย: บัตรทอง (UCS/สปสช.), ประกันสังคม (SSS/สปส.), ข้าราชการ (CSMBS)",
      "การจ่ายเงิน: Capitation (เหมาจ่ายรายหัว) vs DRGs (ผู้ป่วยใน) vs Fee-for-Service",
      "สิทธิทันตกรรมเฉพาะ: ประกันสังคม 900 บ./ปี (ขูด-อุด-ถอน) + แยกวงเงินผ่าฟันคุด 1,500–2,500 บ./ซี่ (มีผล 1 พ.ค. 2569) | บัตรทอง 30 บาทรักษาทุกที่ 3 ครั้ง/ปี",
      "สำรวจครั้งที่ 9 (พ.ศ. 2566): 12 ปี DMFT=1.2 | 60–74 ปี มีฟัน ≥20 ซี่ 60.9% | 80–85 ปี 27.7% | ยาสีฟัน 5,000 ppm เป็นยาอันตราย (2569)"
    ]
  },
  {
    "id": "Community-Study-Designs-Hypothesis",
    "category": "ทันตกรรมชุมชน",
    "specialty": "ทันตกรรมชุมชน",
    "must_know_topics": [
      "Study Designs: Cross-sectional (Prevalence) vs Case-Control (OR) vs Cohort (RR) vs RCT",
      "Types of Bias (Recall, Selection, Loss to Follow-up, Hawthorne, Confounding)",
      "95% CI Interpretation (คลุม 1 สำหรับ OR/RR vs คลุม 0 สำหรับ Mean Difference)",
      "Choosing Parametric vs Non-Parametric Tests (t-test, ANOVA, Chi-square, Mann-Whitney U, Kruskal-Wallis)"
    ]
  },
  {
    "id": "Law-Dental-Profession-Act",
    "category": "กฎหมายและจรรยาบรรณ",
    "specialty": "กฎหมายและจรรยาบรรณ",
    "must_know_topics": [
      "องค์ประกอบ & อำนาจหน้าที่คณะกรรมการทันตแพทยสภา (สมาชิก vs กรรมการแต่งตั้ง/เลือกตั้ง)",
      "มาตรา 28 & 50: ความผิดฐานประกอบวิชาชีพโดยไม่ได้ขึ้นทะเบียนและรับใบอนุญาต",
      "ข้อยกเว้นมาตรา 29 (นักศึกษาในความควบคุม, ปฐมพยาบาลฉุกเฉิน, บุคลากร มอบหมาย ม.29)",
      "การต่ออายุใบอนุญาตทุก 5 ปี (CME/CE Credits ตาม พ.ร.บ. ฉบับที่ 2 พ.ศ. 2559)"
    ]
  },
  {
    "id": "Law-Forensic-Odontology-DVI",
    "category": "กฎหมายและจรรยาบรรณ",
    "specialty": "กฎหมายและจรรยาบรรณ",
    "must_know_topics": [
      "INTERPOL DVI 3 Primary Identifiers (Dental, Fingerprints, DNA)",
      "Antemortem (AM: สีเหลือง) vs Postmortem (PM: สีชมพู) & Non-Explainable Discrepancy",
      "Child/Adolescent Age Estimation (Schour & Massler, Demirjian 8-Stage < 18 ปี)",
      "Adult Age Estimation (Gustafson 6 Criteria / Root Translucency ดีที่สุด & Kvaal's Radiograph)"
    ]
  },
  {
    "id": "Law-Ethics-Code-Advertising",
    "category": "กฎหมายและจรรยาบรรณ",
    "specialty": "กฎหมายและจรรยาบรรณ",
    "must_know_topics": [
      "หลักปฏิบัติต่อผู้ป่วย (มาตรฐานวิชาชีพ, ไม่ปฏิเสธผู้ป่วยฉุกเฉิน, ไม่เรียกสินจ้างเกินควร)",
      "จรรยาบรรณต่อเพื่อนร่วมวิชาชีพ (ไม่วิจารณ์ทับถม, ไม่แย่งผู้ป่วย)",
      "ข้อห้ามการโฆษณา: โอ้อวดเกินจริง, Before-After/รีวิวชักจูง, ลดแลกแจกแถม, คำขวัญชวนเชื่อ",
      "ขั้นตอนขออนุญาตโฆษณาสถานพยาบาล (พ.ร.บ. สถานพยาบาล — สบส.)"
    ]
  },
  {
    "id": "Law-Health-Acts-PDPA-Consent",
    "category": "กฎหมายและจรรยาบรรณ",
    "specialty": "กฎหมายและจรรยาบรรณ",
    "must_know_topics": [
      "พ.ร.บ. สุขภาพแห่งชาติ มาตรา 7 (ความลับ/สิทธิขอข้อมูล), มาตรา 8 (Informed Consent), มาตรา 12 (Living Will)",
      "ประมวลกฎหมายอาญา มาตรา 323 (ความผิดฐานเปิดเผยความลับวิชาชีพ)",
      "PDPA มาตรา 26 (Sensitive Data — ข้อมูลสุขภาพ/รูปใบหน้า/ฟิล์มต้องขอ Explicit Consent)",
      "อายุการเก็บรักษาเวชระเบียน (พ.ร.บ. สถานพยาบาล ≥ 5 ปี) & ผู้แทนผู้เยาว์ (< 20 ปี)"
    ]
  }
];

export const TOTAL_STUDY_GUIDES = GUIDE_MATCH_INDEX.length;

/**
 * Find matching lightweight study guide metadata by must-know topic, stem/topic keywords, or category.
 */
export function findGuideForQuestion(q) {
  if (!q) return null;
  const topic = q.must_know_topic || "";
  const cat = q.category || "";
  const stem = (q.stem || "") + " " + (q.question_text || "");
  const topicLower = topic.toLowerCase();
  const stemLower = stem.toLowerCase();

  // 1. Direct match on must_know_topics array (or exact ID match)
  if (topic) {
    const exactId = GUIDE_MATCH_INDEX.find((g) => g.id === topic);
    if (exactId) return exactId;
    for (const guide of GUIDE_MATCH_INDEX) {
      if (
        guide.must_know_topics &&
        guide.must_know_topics.some(
          (t) => topicLower.includes(t.toLowerCase()) || t.toLowerCase().includes(topicLower)
        )
      ) {
        return guide;
      }
    }
  }

  // 2. Keyword heuristic match in stem / topic within the same category
  for (const guide of GUIDE_MATCH_INDEX) {
    if (guide.category === cat) {
      if (
        guide.must_know_topics &&
        guide.must_know_topics.some(
          (t) => stemLower.includes(t.toLowerCase()) || (topic && topicLower.includes(t.toLowerCase()))
        )
      ) {
        return guide;
      }
    }
  }

  // 3. Category fallback
  for (const guide of GUIDE_MATCH_INDEX) {
    if (guide.category === cat) {
      return guide;
    }
  }

  return null;
}

/**
 * Lightweight count index synchronized with lectureFigures.js so Question views
 * can show the "ภาพประกอบทบทวน" toggle without eagerly bundling lectureFigures.js.
 */
export const TOPIC_FIGURE_COUNTS = {
  "Operative-Cariology-Pathology": 2,
  "Operative-Pulp-Protection-Deep-Caries": 1,
  "Pedia-Fluoride-Pharmacology-Toxicity": 2,
  "Perio-Biologic-Width-Crown-Lengthening": 1,
  "Perio-Surgical-Crown-Lengthening": 1,
  "Pros-Fixed-Ferrule-Preparation": 1,
  "Pros-Fixed-Cements-Post-Core": 1,
  "Perio-Classification-2017": 3,
  "Perio-Examination-Indices": 3,
  "Endo-Resorption": 1,
  "OralMed-Oral-Radiology-Physics": 2,
  "Endo-Canal-Anatomy-Access": 2,
  "TMD-Mandibular-Kinetics-Posselt": 1,
  "TMD-Occlusal-Schemes-Splints": 1,
  "Pros-Jaw-Relations-Occlusion": 1,
  "Pros-Complete-Denture-Anatomy": 1,
  "Community-Biostatistics-Diagnostic-Tests": 1,
  "Community-Study-Designs-Hypothesis": 1,
  "OralMed-Premalignant-Malignancy": 2,
  "OralMed-Vesiculobullous-Ulcers": 3,
  "OralMed-Odontogenic-Cysts-Tumors": 2,
  "OralMed-Salivary-Gland-Pathology": 1,
  "OMFS-Impacted-Teeth": 1,
  "Endo-Pulp-Periapical-Diagnosis": 2,
  "Perio-Drug-Induced-Enlargement": 1,
  "Pedia-Young-Permanent-Teeth": 1,
  "Operative-NCCL-Hypersensitivity": 1,
  "Ortho-Cephalometric-Analysis": 1,
  "Ortho-Craniofacial-Growth": 1,
  "Ortho-Biomechanics-Tooth-Movement": 1,
  "Pros-RPD-Design-Biomechanics": 2,
  "Pros-RPD-Classification-Surveying": 2,
  "Pros-RPD-Components-Biomechanics": 2,
  "Pros-Dental-Implants": 1,
  "Pros-Fixed-Tooth-Preparation": 2,
  "OMFS-Maxillofacial-Trauma": 1,
  "Pedia-Space-Maintenance": 1,
  "Ortho-Space-Analysis-Appliances": 1,
  "Perio-Mucogingival-Root-Coverage": 1,
  "Perio-Regeneration-GTR": 1,
  "Law-Forensic-Odontology-DVI": 1,
  "Law-Dental-Council-Ethics-DVI": 1,
  "Law-Health-Acts-PDPA-Consent": 1,
  "Law-Sanatorium-Act": 1,
  "TMD-DC-TMD-Diagnostic-Criteria": 1,
  "TMD-Masticatory-Muscle-Anatomy": 1,
  "Perio-Etiology-Microbiology": 1,
  "Perio-Non-Surgical-Instrumentation": 1,
  "Pedia-Dental-Traumatology": 1,
  "Pedia-Primary-Pulp-Therapy": 1,
  "OMFS-Anesthesia-Techniques": 2,
  "OMFS-Exodontia-Biomechanics": 1,
  "Operative-Composite-Resins": 1,
  "Operative-Adhesive-Systems": 1,
  "Operative-Pulp-Protection-Adhesive": 1,
  "Pros-Pontic-Design": 1,
  "Community-Health-Promotion-Ottawa": 1,
  "Community-Epidemiological-Indices": 1,
  "Community-Health-Systems-Insurance": 1,
  "Law-Dental-Profession-Act": 1,
  "Law-Ethics-Code-Advertising": 1,
  "Law-Dental-Nurses-MOPH-Scope": 1,
  "Endo-Instrumentation-Obturation": 1,
  "Endo-Complications-Fractures": 1,
  "Endo-Open-Apex-Management": 1,
  "Endo-Vital-Pulp-Therapy": 1,
  "OralMed-Medically-Compromised-Bleeding": 1,
  "OralMed-Medically-Compromised-CVD": 1,
  "OralMed-Medically-Compromised-Endo-Renal": 1,
  "OMFS-Oroantral-Communication": 1,
  "OMFS-Bone-Pathology-Necrosis": 1,
  "OMFS-Medical-Emergencies": 1,
  "Pedia-Restorative-Techniques": 1,
  "Operative-Dental-Amalgam": 1,
  "Operative-GIC-RMGIC": 1,
  "OMFS-Fascial-Space-Infections": 3,
  "Endo-Canal-Anatomy-Irrigants": 1,
  "Endo-Pulp-Biology-Neurophysiology": 1,
  "Endo-Irrigants-Intracanal-Medication": 1,
  "Endo-Microbiology-Infection": 1,
  "OMFS-Local-Anesthesia-Pharmacology": 1,
  "Perio-Periodontal-Surgery-Flaps": 1,
  "Perio-Acute-Conditions-Abscess": 1,
  "TMD-Orofacial-Pain-Neuropathic": 1
};

const FASCIAL_SPACE_SIGNAL_KEYWORDS = [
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

const PERIO_PROGNOSIS_SIGNAL_KEYWORDS = [
  'prognosis',
  'พยากรณ์โรค',
  'mcguire',
  'kwok',
  'favorable',
  'unfavorable',
  'questionable',
  'hopeless',
];

const KENNEDY_APPLEGATE_SIGNAL_KEYWORDS = [
  'kennedy',
  'kenedy',
  'applegate',
];

export function hasFiguresForQuestion(guideId, q) {
  if (guideId && TOPIC_FIGURE_COUNTS[guideId] > 0) return true;
  if (!q) return false;
  const choiceText = Array.isArray(q.choices)
    ? q.choices.map((c) => c?.text || '').join(' ')
    : '';
  const hay = `${q.stem || ''} ${q.question_text || ''} ${q.proposition || ''} ${choiceText}`.toLowerCase();
  if (FASCIAL_SPACE_SIGNAL_KEYWORDS.some((kw) => hay.includes(kw))) return true;
  if (KENNEDY_APPLEGATE_SIGNAL_KEYWORDS.some((kw) => hay.includes(kw))) return true;
  const isPerioContext =
    q.category === 'ปริทันตวิทยา' ||
    hay.includes('prognosis') ||
    hay.includes('พยากรณ์โรค') ||
    hay.includes('mcguire') ||
    hay.includes('kwok');
  return isPerioContext && PERIO_PROGNOSIS_SIGNAL_KEYWORDS.some((kw) => hay.includes(kw));
}
