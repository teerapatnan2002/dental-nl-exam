import React from 'react';

const svgBaseStyle = {
  display: 'block',
  width: '100%',
  height: 'auto',
  maxWidth: '100%',
  fontFamily: 'inherit',
};

function CommunityOttawaCpiRoseSvg({ title }) {
  const pillars = [
    { label: '1. นโยบายสาธารณะ', sub: 'เช่น ภาษีน้ำตาล/ฉลาก', color: '#0284c7', y: 66 },
    { label: '2. สิ่งแวดล้อมเอื้อ', sub: 'ฟลูออไรด์น้ำ / รร.อ่อนหวาน', color: '#059669', y: 108 },
    { label: '3. ชุมชนเข้มแข็ง', sub: 'ชาวบ้านร่วมคิด-ตัดสินใจ', color: '#7c3aed', y: 150 },
    { label: '4. ทักษะส่วนบุคคล', sub: 'สอนแปรงฟัน / Health Lit.', color: '#d97706', y: 192 },
    { label: '5. ปรับระบบบริการ', sub: 'เน้นป้องกัน > ตั้งรับรักษา', color: '#e11d48', y: 234 },
  ];

  const cpiRows = [
    { code: '0', text: 'เหงือกปกติ (Healthy)', tn: 'No TN', color: '#059669', y: 112 },
    { code: '1', text: 'Bleeding on probing', tn: 'TN 1 (OHI)', color: '#ca8a04', y: 136 },
    { code: '2', text: 'Calculus / Overhang', tn: 'TN 2 (OHI+Sc)', color: '#d97706', y: 160 },
    { code: '3', text: 'Pocket 4–5 mm (แถบดำจมครึ่ง)', tn: 'TN 2 (OHI+Sc)', color: '#ea580c', y: 184 },
    { code: '4', text: 'Pocket ≥ 6 mm (แถบดำจมมิด)', tn: 'TN 3 (Complex)', color: '#e11d48', y: 208 },
  ];

  return (
    <svg
      viewBox="0 0 760 365"
      style={svgBaseStyle}
      role="img"
      aria-label={title}
    >
      <rect width="760" height="365" rx="14" fill="var(--surface-card)" />

      {/* Title Banner */}
      <text x="380" y="25" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">
        Ottawa Charter 5 ด้าน • WHO CPI (Codes 0–4) • Rose’s Prevention Strategy
      </text>
      <text x="380" y="42" textAnchor="middle" fontSize="9.6" fill="var(--text-muted)">
        สรุปแกนหลักทันตกรรมป้องกันและการวางแผนสาธารณสุขช่องปาก (Community Dentistry)
      </text>

      {/* Left Panel: Ottawa Charter */}
      <rect x="14" y="52" width="356" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="26" y="72" fontSize="10.8" fontWeight="800" fill="#0284c7">
        Ottawa Charter (1986): 5 Action Areas
      </text>
      <line x1="26" y1="80" x2="358" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {/* Central Hub + Connecting Spokes */}
      <circle cx="80" cy="174" r="40" fill="#0284c7" fillOpacity="0.14" stroke="#0284c7" strokeWidth="1.8" />
      <text x="80" y="168" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#0284c7">
        Health
      </text>
      <text x="80" y="181" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#0284c7">
        Promotion
      </text>
      <text x="80" y="194" textAnchor="middle" fontSize="7.6" fill="var(--text-sub)">
        3 กลยุทธ์: A·E·M
      </text>

      {pillars.map((p) => (
        <g key={p.label}>
          <line x1="120" y1="174" x2="142" y2={p.y + 34} stroke={p.color} strokeWidth="1.4" strokeOpacity="0.55" />
          <rect x="142" y={p.y + 18} width="216" height="34" rx="7" fill="var(--surface-card)" stroke={p.color} strokeOpacity="0.45" />
          <text x="150" y={p.y + 32} fontSize="9.2" fontWeight="800" fill={p.color}>
            {p.label}
          </text>
          <text x="150" y={p.y + 45} fontSize="8.5" fill="var(--text-sub)">
            {p.sub}
          </text>
        </g>
      ))}

      {/* Bottom Prevention Levels */}
      <rect x="24" y="290" width="336" height="54" rx="8" fill="#059669" fillOpacity="0.09" stroke="#10b981" strokeOpacity="0.38" />
      <text x="34" y="306" fontSize="9.2" fontWeight="800" fill="#059669">
        ระดับการป้องกันโรค (Levels of Prevention):
      </text>
      <text x="34" y="321" fontSize="8.7" fill="var(--text)">
        • Primary: ก่อนเกิดโรค (แปรงฟัน/F/Sealant)
      </text>
      <text x="34" y="335" fontSize="8.7" fill="var(--text-sub)">
        • Secondary: คัดกรอง-อุดไว | Tertiary: ฟื้นฟู/ฟันเทียม
      </text>

      {/* Right Panel: WHO CPI + Rose's Strategy */}
      <rect x="386" y="52" width="360" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="398" y="72" fontSize="10.8" fontWeight="800" fill="#d97706">
        WHO CPI Probe & Codes (0–4) + Treatment Need
      </text>
      <line x1="398" y1="80" x2="734" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {/* CPI Probe Schematic on Left Side of Right Panel */}
      <rect x="396" y="92" width="52" height="126" rx="7" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="422" y="106" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="var(--text-muted)">
        CPI Probe
      </text>
      {/* Probe tip ball + bands */}
      <line x1="416" y1="114" x2="416" y2="200" stroke="#94a3b8" strokeWidth="3.2" strokeLinecap="round" />
      <rect x="414" y="156" width="4" height="16" fill="#0f172a" />
      <circle cx="416" cy="202" r="2.6" fill="#0284c7" />
      <text x="424" y="204" fontSize="7.4" fontWeight="700" fill="#0284c7">0.5</text>
      <text x="424" y="175" fontSize="7.4" fill="var(--text-sub)">3.5</text>
      <text x="424" y="158" fontSize="7.4" fill="var(--text-sub)">5.5</text>
      <text x="424" y="138" fontSize="7.4" fill="var(--text-sub)">8.5</text>
      <text x="424" y="122" fontSize="7.4" fill="var(--text-sub)">11.5</text>

      {/* CPI Codes Table */}
      {cpiRows.map((r) => (
        <g key={r.code}>
          <rect x="454" y={r.y - 14} width="282" height="20" rx="5" fill="var(--surface-card)" stroke={r.color} strokeOpacity="0.35" />
          <circle cx="466" cy={r.y - 4} r="7.5" fill={r.color} />
          <text x="466" y={r.y - 1} textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#ffffff">
            {r.code}
          </text>
          <text x="479" y={r.y - 1} fontSize="8.6" fontWeight="700" fill="var(--text)">
            {r.text}
          </text>
          <text x="730" y={r.y - 1} textAnchor="end" fontSize="8.2" fontWeight="800" fill={r.color}>
            {r.tn}
          </text>
        </g>
      ))}

      {/* Bottom Right: Rose's Strategy + Index Teeth */}
      <rect x="396" y="226" width="340" height="118" rx="8" fill="#7c3aed" fillOpacity="0.08" stroke="#7c3aed" strokeOpacity="0.35" />
      <text x="406" y="244" fontSize="9.6" fontWeight="800" fill="#7c3aed">
        Rose’s Prevention Strategy & Index Teeth
      </text>
      <text x="406" y="262" fontSize="8.9" fontWeight="700" fill="var(--text)">
        • Population Strategy: ปรับทั้งประชากร (เช่น F ในน้ำ)
      </text>
      <text x="414" y="276" fontSize="8.5" fill="var(--text-sub)">
        → เลื่อน Risk curve ทั้งเส้น ลดผู้ป่วยรวมได้มากที่สุด
      </text>
      <text x="406" y="294" fontSize="8.9" fontWeight="700" fill="var(--text)">
        • High-Risk Strategy: คัดกรองเฉพาะกลุ่มเสี่ยงสูง
      </text>
      <text x="414" y="308" fontSize="8.5" fill="var(--text-sub)">
        → คุ้มค่าต่อรายบุคคล (เช่น ทา F-varnish/Sealant)
      </text>
      <text x="406" y="328" fontSize="8.6" fontWeight="700" fill="#d97706">
        * CPI ผู้ใหญ่ (≥ 20 ปี) 10 ซี่: 17,16,11,26,27 / 47,46,31,36,37
      </text>
    </svg>
  );
}

function LawProfessionActScopeSvg({ title }) {
  return (
    <svg
      viewBox="0 0 760 365"
      style={svgBaseStyle}
      role="img"
      aria-label={title}
    >
      <rect width="760" height="365" rx="14" fill="var(--surface-card)" />

      {/* Title Banner */}
      <text x="380" y="25" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">
        พ.ร.บ. วิชาชีพทันตกรรม 2537 • ขอบเขตทันตาภิบาล • จรรยาบรรณ & เวชระเบียน
      </text>
      <text x="380" y="42" textAnchor="middle" fontSize="9.6" fill="var(--text-muted)">
        ประเด็นกฎหมายและจริยธรรมทันตแพทยศาสตร์ที่ออกสอบบ่อยที่สุด (Dental Law & Ethics)
      </text>

      {/* Left Panel: Dental Profession Act & Dental Nurse Scope */}
      <rect x="14" y="52" width="356" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="26" y="72" fontSize="10.6" fontWeight="800" fill="#e11d48">
        พ.ร.บ. วิชาชีพทันตกรรม 2537 & บทลงโทษ
      </text>
      <line x1="26" y1="80" x2="358" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      <rect x="24" y="88" width="336" height="44" rx="7" fill="var(--surface-card)" stroke="#0284c7" strokeOpacity="0.4" />
      <text x="34" y="105" fontSize="9.2" fontWeight="800" fill="#0284c7">
        ใบอนุญาตประกอบวิชาชีพทันตกรรม (ทพ.):
      </text>
      <text x="34" y="121" fontSize="8.8" fill="var(--text)">
        อายุตลอดชีพ (ไม่ต้องต่ออายุ) • สภาตั้งโดย พ.ร.บ. 2537
      </text>

      <rect x="24" y="138" width="164" height="54" rx="7" fill="#e11d48" fillOpacity="0.09" stroke="#e11d48" strokeOpacity="0.45" />
      <text x="32" y="155" fontSize="9.2" fontWeight="800" fill="#e11d48">
        ม.28 หมอฟันเถื่อน
      </text>
      <text x="32" y="170" fontSize="8.6" fontWeight="700" fill="var(--text)">
        จำคุก ≤ 3 ปี
      </text>
      <text x="32" y="183" fontSize="8.4" fill="var(--text-sub)">
        หรือปรับ ≤ 30,000 บาท
      </text>

      <rect x="196" y="138" width="164" height="54" rx="7" fill="#d97706" fillOpacity="0.09" stroke="#d97706" strokeOpacity="0.45" />
      <text x="204" y="155" fontSize="9.2" fontWeight="800" fill="#d97706">
        ม.29 แอบอ้างใช้คำ ทพ.
      </text>
      <text x="204" y="170" fontSize="8.6" fontWeight="700" fill="var(--text)">
        จำคุก ≤ 1 ปี
      </text>
      <text x="204" y="183" fontSize="8.4" fill="var(--text-sub)">
        หรือปรับ ≤ 10,000 บาท
      </text>

      {/* Dental Nurse Scope */}
      <rect x="24" y="200" width="336" height="144" rx="8" fill="var(--surface-card)" stroke="#059669" strokeOpacity="0.45" />
      <text x="34" y="218" fontSize="9.8" fontWeight="800" fill="#059669">
        ขอบเขต "เจ้าพนักงานทันตสาธารณสุข" (กฎกระทรวง)
      </text>
      <text x="34" y="236" fontSize="8.8" fontWeight="700" fill="#059669">
        ✓ ทำได้ (ในภาครัฐ / ตามคำสั่งควบคุม ทพ.):
      </text>
      <text x="42" y="251" fontSize="8.6" fill="var(--text)">
        • ขูดหินปูน / เคลือบหลุมร่องฟัน / ทาฟลูออไรด์
      </text>
      <text x="42" y="266" fontSize="8.6" fill="var(--text)">
        • ถอนฟันน้ำนม / อุดฟัน Simple Class I, V (ไม่ถึง Pulp)
      </text>
      <text x="34" y="286" fontSize="8.8" fontWeight="700" fill="#e11d48">
        ✕ ห้ามทำเด็ดขาด (เกินขอบเขต = ผิด ม.28):
      </text>
      <text x="42" y="301" fontSize="8.6" fill="var(--text)">
        • ถอนฟันแท้ / ผ่าฟันคุด / รักษารากฟัน / ครอบ-ฟันปลอม
      </text>
      <text x="42" y="316" fontSize="8.6" fill="var(--text-sub)">
        • สั่งจ่ายยาอันตรายหรือยาควบคุมพิเศษด้วยตนเอง
      </text>
      <text x="42" y="334" fontSize="8.2" fontWeight="700" fill="#d97706">
        * คลินิกเอกชน: ไม่มีสิทธิเปิดให้บริการหัตถการแทน ทพ.
      </text>

      {/* Right Panel: Advertising, Disciplinary, Medical Record, Consent */}
      <rect x="386" y="52" width="360" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="398" y="72" fontSize="10.6" fontWeight="800" fill="#7c3aed">
        จรรยาบรรณ • โฆษณา • เวชระเบียน & Consent
      </text>
      <line x1="398" y1="80" x2="734" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {/* Disciplinary Ladder */}
      <rect x="396" y="88" width="340" height="68" rx="8" fill="var(--surface-card)" stroke="#7c3aed" strokeOpacity="0.4" />
      <text x="406" y="105" fontSize="9.4" fontWeight="800" fill="#7c3aed">
        โทษทางจรรยาบรรณ 4 ระดับ (เบา ➔ หนัก):
      </text>
      <rect x="404" y="114" width="66" height="22" rx="5" fill="#0284c7" fillOpacity="0.16" />
      <text x="437" y="128" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#0284c7">1. ว่ากล่าว</text>
      <rect x="476" y="114" width="66" height="22" rx="5" fill="#ca8a04" fillOpacity="0.18" />
      <text x="509" y="128" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#ca8a04">2. ภาคทัณฑ์</text>
      <rect x="548" y="114" width="90" height="22" rx="5" fill="#ea580c" fillOpacity="0.18" />
      <text x="593" y="128" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#ea580c">3. พักใช้ ≤ 2 ปี</text>
      <rect x="644" y="114" width="84" height="22" rx="5" fill="#e11d48" fillOpacity="0.18" />
      <text x="686" y="128" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#e11d48">4. เพิกถอน</text>
      <text x="406" y="149" fontSize="8.2" fill="var(--text-sub)">
        * ถูกเพิกถอนขอขึ้นทะเบียนใหม่ได้หลังพ้นกำหนด 2 ปี
      </text>

      {/* Advertising Box */}
      <rect x="396" y="164" width="340" height="82" rx="8" fill="#d97706" fillOpacity="0.08" stroke="#d97706" strokeOpacity="0.4" />
      <text x="406" y="182" fontSize="9.4" fontWeight="800" fill="#d97706">
        ข้อบังคับโฆษณา & พ.ร.บ. สถานพยาบาล
      </text>
      <text x="406" y="199" fontSize="8.6" fill="var(--text)">
        • ห้าม: โอ้อวดเกินจริง / รับประกันหาย 100% / ลด-ชิงโชค
      </text>
      <text x="406" y="214" fontSize="8.6" fill="var(--text)">
        • ห้าม: อ้างรีวิว Before-After เพื่อจูงใจชักชวน
      </text>
      <text x="406" y="229" fontSize="8.6" fill="var(--text-sub)">
        • แจ้งชื่อ-วุฒิบัตร-เวลาทำการ-อัตราค่ารักษาจริง = ทำได้
      </text>

      {/* Medical Record & Consent */}
      <rect x="396" y="254" width="340" height="90" rx="8" fill="#059669" fillOpacity="0.09" stroke="#10b981" strokeOpacity="0.4" />
      <text x="406" y="272" fontSize="9.4" fontWeight="800" fill="#059669">
        เวชระเบียน (Medical Record) & Informed Consent
      </text>
      <text x="406" y="289" fontSize="8.7" fontWeight="700" fill="var(--text)">
        • เวชระเบียน: เก็บอย่างน้อย 5 ปี (ผู้ป่วยมีสิทธิขอสำเนา)
      </text>
      <text x="406" y="305" fontSize="8.6" fill="var(--text)">
        • ความยินยอมเด็ก &lt; 18 ปี: ผู้ปกครองลงนาม + เด็กให้ Assent
      </text>
      <text x="406" y="321" fontSize="8.6" fill="var(--text-sub)">
        • ฉุกเฉินถึงชีวิต: รักษาทันทีตาม Implied Consent
      </text>
      <text x="406" y="336" fontSize="8.2" fontWeight="700" fill="#0284c7">
        * เปิดเผยความลับผู้ป่วยได้เฉพาะกฎหมายสั่ง หรือป้องกันอันตราย
      </text>
    </svg>
  );
}

function EndoApicalVrfErrorsSvg({ title }) {
  return (
    <svg
      viewBox="0 0 760 365"
      style={svgBaseStyle}
      role="img"
      aria-label={title}
    >
      <defs>
        <marker id="p4-endo-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M 0 0 L 6 3 L 0 6 z" fill="#0284c7" />
        </marker>
      </defs>
      <rect width="760" height="365" rx="14" fill="var(--surface-card)" />

      {/* Title Banner */}
      <text x="380" y="25" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">
        กายวิภาคปลายราก & Working Length • Open Apex • VRF vs Procedural Errors
      </text>
      <text x="380" y="42" textAnchor="middle" fontSize="9.6" fill="var(--text-muted)">
        จุดตัดสินใจสำคัญในการขยายคลองราก ฟันรากยังไม่ปิด และวินิจฉัยแยกฟันร้าวแนวดิ่ง (Endodontics)
      </text>

      {/* Left Panel: Apical Anatomy & Open Apex */}
      <rect x="14" y="52" width="356" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="26" y="72" fontSize="10.6" fontWeight="800" fill="#0284c7">
        Apical Terminus & Open Apex Management
      </text>
      <line x1="26" y1="80" x2="358" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {/* Root Apex Cross-Section */}
      <rect x="24" y="88" width="144" height="148" rx="8" fill="var(--surface-card)" stroke="var(--border)" />
      {/* Outer Dentin/Cementum */}
      <path d="M 52 98 L 68 186 Q 94 218 118 186 L 134 98" fill="#fef3c7" fillOpacity="0.65" stroke="#d97706" strokeWidth="1.8" />
      {/* Canal converging to constriction then flaring to foramen */}
      <path d="M 78 98 L 88 164 L 82 200 L 106 200 L 100 164 L 110 98 Z" fill="#f43f5e" fillOpacity="0.26" stroke="#e11d48" strokeWidth="1.4" />
      {/* Horizontal Landmark Lines */}
      <line x1="42" y1="164" x2="150" y2="164" stroke="#059669" strokeWidth="1.8" strokeDasharray="3 2" />
      <line x1="42" y1="196" x2="150" y2="196" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="2 2" />
      <line x1="42" y1="210" x2="150" y2="210" stroke="#64748b" strokeWidth="1.2" />
      <text x="96" y="148" textAnchor="middle" fontSize="8" fontWeight="800" fill="#059669">
        Minor (CDJ)
      </text>
      <text x="96" y="184" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#0284c7">
        Major Foramen
      </text>
      <text x="96" y="226" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="var(--text-muted)">
        Anatomic Apex
      </text>

      {/* WL Rules next to Apex Diagram */}
      <rect x="174" y="88" width="186" height="148" rx="8" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="182" y="106" fontSize="9.4" fontWeight="800" fill="#059669">
        Working Length (WL):
      </text>
      <text x="182" y="122" fontSize="8.6" fontWeight="700" fill="var(--text)">
        • จุดสิ้นสุด: Apical Constriction
      </text>
      <text x="182" y="136" fontSize="8.4" fill="var(--text-sub)">
        (0.5–1.0 mm สั้นกว่าปลายรากฟิล์ม)
      </text>
      <text x="182" y="155" fontSize="8.6" fontWeight="700" fill="var(--text)">
        • Apex Locator: แม่นยำกว่าฟิล์ม!
      </text>
      <text x="182" y="173" fontSize="8.6" fill="var(--text)">
        • MAF ≥ 3 sizes เหนือ IAF
      </text>
      <text x="182" y="191" fontSize="8.6" fill="var(--text-sub)">
        • Tug-back: รู้สึกหนืดเบาๆ ที่ WL
      </text>
      <text x="182" y="212" fontSize="8.2" fontWeight="700" fill="#0284c7">
        • NaOCl ละลายเนื้อเยื่อ; EDTA ล้าง Smear
      </text>
      <text x="182" y="226" fontSize="8.2" fontWeight="700" fill="#e11d48">
        ✕ ห้ามผสม NaOCl + CHX (ตะกอน PCA)
      </text>

      {/* Open Apex Management */}
      <rect x="24" y="244" width="336" height="100" rx="8" fill="#0284c7" fillOpacity="0.08" stroke="#0284c7" strokeOpacity="0.38" />
      <text x="34" y="262" fontSize="9.6" fontWeight="800" fill="#0284c7">
        ฟันแท้ปลายรากเปิด (Open Apex / Blunderbuss):
      </text>
      <text x="34" y="280" fontSize="8.8" fontWeight="700" fill="#059669">
        • Vital Pulp ➔ Apexogenesis (Cvek / Direct Cap)
      </text>
      <text x="42" y="294" fontSize="8.4" fill="var(--text-sub)">
        ใช้ MTA/Biodentine → รากยาวและผนังหนาตัวต่อตามธรรมชาติ
      </text>
      <text x="34" y="312" fontSize="8.8" fontWeight="700" fill="#e11d48">
        • Necrotic ➔ Apexification (MTA Plug 4–5 mm)
      </text>
      <text x="42" y="326" fontSize="8.4" fill="var(--text-sub)">
        หรือ Ca(OH)₂ / Revascularization (REP คุมเชื้อ + เลือดคลั่ง)
      </text>

      {/* Right Panel: Procedural Errors & VRF */}
      <rect x="386" y="52" width="360" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="398" y="72" fontSize="10.6" fontWeight="800" fill="#e11d48">
        Procedural Errors & Vertical Root Fracture (VRF)
      </text>
      <line x1="398" y1="80" x2="734" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {/* Card 1: Ledge / Zipping / Strip */}
      <rect x="396" y="88" width="166" height="120" rx="8" fill="var(--surface-card)" stroke="#d97706" strokeOpacity="0.45" />
      <text x="404" y="105" fontSize="9.2" fontWeight="800" fill="#d97706">
        Ledge • Zip • Strip Perf
      </text>
      {/* Curved root schematic */}
      <path d="M 424 114 Q 422 152 448 186" fill="none" stroke="#94a3b8" strokeWidth="10" strokeLinecap="round" />
      <path d="M 424 114 L 424 150 L 434 148" fill="none" stroke="#e11d48" strokeWidth="2.2" />
      <circle cx="448" cy="186" r="5" fill="none" stroke="#d97706" strokeWidth="1.8" />
      <text x="458" y="124" fontSize="8" fontWeight="700" fill="var(--text)">• Ledge: ขั้นบันได</text>
      <text x="458" y="138" fontSize="7.7" fill="var(--text-sub)">แก้ด้วย Pre-curve</text>
      <text x="458" y="150" fontSize="7.7" fill="var(--text-sub)">#8/#10 K-file</text>
      <text x="458" y="168" fontSize="8" fontWeight="700" fill="var(--text)">• Zipping: ปลายบาน</text>
      <text x="458" y="182" fontSize="8" fontWeight="700" fill="#e11d48">• Strip: ทะลุด้านใน</text>
      <text x="458" y="196" fontSize="7.6" fill="var(--text-sub)">@ Danger Zone</text>

      {/* Card 2: Broken Instrument */}
      <rect x="570" y="88" width="166" height="120" rx="8" fill="var(--surface-card)" stroke="#7c3aed" strokeOpacity="0.45" />
      <text x="578" y="105" fontSize="9.2" fontWeight="800" fill="#7c3aed">
        Separated Instrument
      </text>
      <text x="578" y="124" fontSize="8.3" fontWeight="700" fill="var(--text)">
        • Coronal/Mid (เห็นตรง):
      </text>
      <text x="584" y="137" fontSize="8" fill="var(--text-sub)">
        Ultrasonic เอาออก / Bypass
      </text>
      <text x="578" y="154" fontSize="8.3" fontWeight="700" fill="var(--text)">
        • Apical third (พ้นโค้ง):
      </text>
      <text x="584" y="167" fontSize="8" fill="var(--text-sub)">
        อุดทับถึงรอยหัก + Follow-up
      </text>
      <text x="578" y="186" fontSize="8.1" fontWeight="700" fill="#e11d48">
        * Prognosis แย่ลงถ้ามีหนอง/
      </text>
      <text x="584" y="198" fontSize="8" fill="var(--text-sub)">
        Apical lesion เดิมก่อนหัก!
      </text>

      {/* Card 3: VRF Focus */}
      <rect x="396" y="216" width="340" height="128" rx="8" fill="#e11d48" fillOpacity="0.09" stroke="#e11d48" strokeOpacity="0.45" />
      <text x="406" y="234" fontSize="9.8" fontWeight="800" fill="#e11d48">
        Vertical Root Fracture (VRF) — ออกสอบบ่อยมาก!
      </text>
      {/* VRF Tooth Visual */}
      <rect x="406" y="244" width="64" height="90" rx="6" fill="#090d16" stroke="var(--border)" />
      {/* J-shaped RL */}
      <path d="M 420 264 Q 416 322 438 326 Q 456 324 456 290" fill="#e11d48" fillOpacity="0.35" stroke="#fb7185" strokeWidth="1.2" strokeDasharray="2 2" />
      {/* Root + Crack */}
      <path d="M 426 254 L 450 254 L 444 316 L 432 316 Z" fill="#cbd5e1" />
      <path d="M 438 256 L 436 286 L 440 314" fill="none" stroke="#e11d48" strokeWidth="1.8" />
      <text x="438" y="331" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#fda4af">
        J-Shape / Halo
      </text>

      <text x="480" y="256" fontSize="8.8" fontWeight="700" fill="var(--text)">
        • รังสี: J-shaped / Halo RL รอบรากฟัน
      </text>
      <text x="480" y="274" fontSize="8.8" fontWeight="700" fill="var(--text)">
        • คลินิก: Isolated Deep Narrow Pocket
      </text>
      <text x="480" y="292" fontSize="8.6" fill="var(--text)">
        • Sinus tract อยู่สูงใกล้ขอบเหงือก (Coronal)
      </text>
      <text x="480" y="310" fontSize="8.6" fill="var(--text-sub)">
        • สาเหตุ: ขยายรากใหญ่เกิน / Post คับ / กัดรุนแรง
      </text>
      <text x="480" y="328" fontSize="8.8" fontWeight="800" fill="#e11d48">
        ➔ การรักษา: Hopeless → ถอน (หรือ Hemisection)
      </text>
    </svg>
  );
}

function OralmedSystemicCoagulationSvg({ title }) {
  return (
    <svg
      viewBox="0 0 760 365"
      style={svgBaseStyle}
      role="img"
      aria-label={title}
    >
      <rect width="760" height="365" rx="14" fill="var(--surface-card)" />

      {/* Title Banner */}
      <text x="380" y="25" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">
        การดูแลผู้ป่วยโรคระบบ: เลือดออกง่าย (Platelet/INR) • หัวใจ/ความดัน • เบาหวาน/ไต
      </text>
      <text x="380" y="42" textAnchor="middle" fontSize="9.6" fill="var(--text-muted)">
        เกณฑ์ตัวเลข Lab และข้อห้ามสำคัญในผู้ป่วย Medically Compromised (Oral Medicine & Surgery)
      </text>

      {/* Left Panel: Bleeding & Coagulation */}
      <rect x="14" y="52" width="356" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="26" y="72" fontSize="10.6" fontWeight="800" fill="#e11d48">
        ภาวะเลือดออกง่าย & ยาต้านการแข็งตัวของเลือด
      </text>
      <line x1="26" y1="80" x2="358" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {/* Primary vs Secondary */}
      <rect x="24" y="88" width="164" height="106" rx="8" fill="var(--surface-card)" stroke="#d97706" strokeOpacity="0.45" />
      <text x="32" y="105" fontSize="9.2" fontWeight="800" fill="#d97706">
        1. Primary Hemostasis
      </text>
      <text x="32" y="121" fontSize="8.3" fill="var(--text)">
        • เกล็ดเลือด / หลอดเลือด
      </text>
      <text x="32" y="135" fontSize="8.3" fontWeight="700" fill="#e11d48">
        • Petechiae / Purpura ทันที
      </text>
      <text x="32" y="151" fontSize="8.3" fontWeight="700" fill="var(--text)">
        • Plt ถอนฟัน: ≥ 50,000
      </text>
      <text x="32" y="165" fontSize="8.1" fill="var(--text-sub)">
        • Major Sx: ≥ 100,000
      </text>
      <text x="32" y="179" fontSize="8.1" fontWeight="700" fill="#e11d48">
        • &lt; 20,000: เลือดออกเอง!
      </text>

      <rect x="196" y="88" width="164" height="106" rx="8" fill="var(--surface-card)" stroke="#0284c7" strokeOpacity="0.45" />
      <text x="204" y="105" fontSize="9.2" fontWeight="800" fill="#0284c7">
        2. Secondary (Factors)
      </text>
      <text x="204" y="121" fontSize="8.3" fill="var(--text)">
        • Delayed bleeding / ข้อบวม
      </text>
      <text x="204" y="135" fontSize="8.3" fontWeight="700" fill="#0284c7">
        • aPTT ยาว = Hemophilia A/B
      </text>
      <text x="204" y="149" fontSize="8.3" fontWeight="700" fill="#7c3aed">
        • PT/INR สูง = Warfarin / ตับ
      </text>
      <text x="204" y="165" fontSize="8.2" fill="var(--text)">
        • Hemophilia A: ขาด F.VIII
      </text>
      <text x="204" y="179" fontSize="8.1" fill="var(--text-sub)">
        • vWD: vWF ต่ำ → ทั้ง Plt+VIII
      </text>

      {/* Warfarin & Antiplatelet & DOACs */}
      <rect x="24" y="202" width="336" height="142" rx="8" fill="#059669" fillOpacity="0.09" stroke="#10b981" strokeOpacity="0.4" />
      <text x="34" y="220" fontSize="9.5" fontWeight="800" fill="#059669">
        แนวทางถอนฟันผู้ป่วยกินยาละลายลิ่มเลือด / ต้านเกล็ดเลือด:
      </text>
      <text x="34" y="238" fontSize="8.7" fontWeight="700" fill="var(--text)">
        • Warfarin: ถอนได้ถ้า INR ≤ 3.0–3.5 (ห้ามหยุดยาเอง!)
      </text>
      <text x="42" y="253" fontSize="8.4" fill="var(--text-sub)">
        + Local hemostasis (Surgicel, Gelfoam, Suture, TXA บ้วน)
      </text>
      <text x="34" y="271" fontSize="8.7" fontWeight="700" fill="var(--text)">
        • Aspirin / Clopidogrel (DAPT): ห้ามหยุดยา! ทำต่อได้
      </text>
      <text x="34" y="289" fontSize="8.7" fontWeight="700" fill="var(--text)">
        • DOACs (Apixaban/Rivaroxaban): ถอน 1–3 ซี่มักไม่ต้องหยุด
      </text>
      <text x="34" y="309" fontSize="8.5" fontWeight="700" fill="#e11d48">
        ✕ ระวัง Drug Interaction: NSAIDs, Metronidazole, Azole
      </text>
      <text x="42" y="324" fontSize="8.3" fill="var(--text-sub)">
        เพิ่มฤทธิ์ Warfarin จน INR พุ่ง / กดการแข็งตัวเลือด!
      </text>

      {/* Right Panel: CVD / HT / IE / Renal / DM */}
      <rect x="386" y="52" width="360" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="398" y="72" fontSize="10.6" fontWeight="800" fill="#0284c7">
        ความดันโลหิต • หัวใจ • IE Prophylaxis • DM • ไตวาย
      </text>
      <line x1="398" y1="80" x2="734" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {/* HT Cutoffs */}
      <rect x="396" y="88" width="340" height="72" rx="8" fill="var(--surface-card)" stroke="#e11d48" strokeOpacity="0.4" />
      <text x="406" y="105" fontSize="9.3" fontWeight="800" fill="#e11d48">
        ความดันโลหิต (BP Cutoffs) & Epinephrine Limit
      </text>
      <text x="406" y="122" fontSize="8.6" fill="var(--text)">
        • &lt; 160/100: ทำได้ | 160–179/100–109: วัดซ้ำ/ลดเครียด
      </text>
      <text x="406" y="137" fontSize="8.7" fontWeight="800" fill="#e11d48">
        • ≥ 180/110 mmHg: งด Elective ทันที ส่งพบแพทย์!
      </text>
      <text x="406" y="152" fontSize="8.5" fontWeight="700" fill="#0284c7">
        • Cardiac/HT Limit: Epi ≤ 0.04 mg (1:100k ≈ 2 หลอด)
      </text>

      {/* IE Prophylaxis */}
      <rect x="396" y="166" width="340" height="84" rx="8" fill="#7c3aed" fillOpacity="0.08" stroke="#7c3aed" strokeOpacity="0.4" />
      <text x="406" y="183" fontSize="9.3" fontWeight="800" fill="#7c3aed">
        IE Prophylaxis (AHA): ให้เฉพาะกลุ่มเสี่ยงสูงมาก + มีเลือดออก
      </text>
      <text x="406" y="199" fontSize="8.4" fill="var(--text)">
        • Prosthetic valve, เคยเป็น IE, Cyanotic CHD, Post-transplant
      </text>
      <text x="406" y="215" fontSize="8.7" fontWeight="800" fill="#059669">
        • มาตรฐาน: Amoxicillin 2 g PO 30–60 นาทีก่อนทำ
      </text>
      <text x="406" y="231" fontSize="8.4" fontWeight="700" fill="#d97706">
        • แพ้ Penicillin: Azithromycin 500 mg / Cephalexin 2 g
      </text>
      <text x="406" y="244" fontSize="8" fill="#e11d48">
        (AHA 2021 ยกเลิก Clindamycin แล้วเพราะเสี่ยง C. diff!)
      </text>

      {/* DM, Post-MI, CKD */}
      <rect x="396" y="256" width="340" height="88" rx="8" fill="var(--surface-card)" stroke="#059669" strokeOpacity="0.4" />
      <text x="406" y="274" fontSize="9.3" fontWeight="800" fill="#059669">
        เบาหวาน • หลังกล้ามเนื้อหัวใจตาย (MI) • ฟอกไต (CKD)
      </text>
      <text x="406" y="291" fontSize="8.5" fill="var(--text)">
        • DM: นัดเช้า กินข้าว-ฉีดยาปกติ | ระวัง Hypoglycemia!
      </text>
      <text x="406" y="307" fontSize="8.5" fill="var(--text)">
        • Post-MI: เลื่อน Elective ≥ 4–6 สัปดาห์ (หลังอาการคงที่)
      </text>
      <text x="406" y="323" fontSize="8.5" fontWeight="700" fill="#0284c7">
        • ฟอกไต (HD): ทำวันรุ่งขึ้นหลังฟอก + ห้ามวัด BP แขน Fistula
      </text>
      <text x="406" y="337" fontSize="8.1" fill="var(--text-sub)">
        • Adrenal crisis: ใช้ Steroid นาน → สังเกต BP ตก/สับสน
      </text>
    </svg>
  );
}

function OmfsOacMronjStagingSvg({ title }) {
  const mronjStages = [
    { st: 'At-Risk', color: '#64748b', desc: 'เคยได้ยา Antiresorptive ยังไม่มีกระดูกโผล่', tx: 'สอน OHI / เตรียมเคลียร์ช่องปากก่อนเริ่มยา', y: 92 },
    { st: 'Stage 0', color: '#ca8a04', desc: 'ไม่เห็นกระดูกโผล่ แต่ปวด/ฟันโยก/รังสีผิดปกติ', tx: 'แก้ปวด / ATB ตามอาการ + เฝ้าระวังใกล้ชิด', y: 126 },
    { st: 'Stage 1', color: '#0284c7', desc: 'กระดูกโผล่/คลำถึง ไม่มีอาการ ไม่มีติดเชื้อ', tx: 'บ้วน CHX 0.12% + Follow-up ทุก 3 เดือน', y: 160 },
    { st: 'Stage 2', color: '#ea580c', desc: 'กระดูกโผล่ + ปวด/บวม/มีหนองติดเชื้อ', tx: 'CHX + Systemic ATB + Grasp/Debride ผิวตื้น', y: 194 },
    { st: 'Stage 3', color: '#e11d48', desc: 'ติดเชื้อลุกลาม (Sinus/Skin fistula/Pathologic fx)', tx: 'ATB + Surgical Resection / Debridement', y: 228 },
  ];

  return (
    <svg
      viewBox="0 0 760 365"
      style={svgBaseStyle}
      role="img"
      aria-label={title}
    >
      <rect width="760" height="365" rx="14" fill="var(--surface-card)" />

      {/* Title Banner */}
      <text x="380" y="25" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">
        Oroantral Communication (OAC) • MRONJ Staging (AAOMS) • ภาวะฉุกเฉินทางศัลยศาสตร์
      </text>
      <text x="380" y="42" textAnchor="middle" fontSize="9.6" fill="var(--text-muted)">
        เกณฑ์ปิดรูทะลุโพรงอากาศแมกซิลลา การแบ่งระยะกระดูกตายจากยา และยาช่วยชีวิตฉุกเฉิน
      </text>

      {/* Left Panel: OAC Defect Rules & Sinus Precautions */}
      <rect x="14" y="52" width="356" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="26" y="72" fontSize="10.6" fontWeight="800" fill="#0284c7">
        OAC (รูทะลุ Maxillary Sinus) ตามขนาด Defect
      </text>
      <line x1="26" y1="80" x2="358" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {/* Cross-section Sinus Schematic */}
      <rect x="24" y="88" width="136" height="114" rx="8" fill="var(--surface-card)" stroke="var(--border)" />
      <path d="M 34 100 Q 92 94 148 106 L 146 154 L 108 154 L 108 188 L 76 188 L 76 154 L 36 154 Z" fill="#38bdf8" fillOpacity="0.16" stroke="#0284c7" strokeWidth="1.5" />
      <text x="92" y="130" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#0284c7">
        Maxillary Sinus
      </text>
      <text x="92" y="144" textAnchor="middle" fontSize="7.6" fill="var(--text-sub)">
        (Air + Mucosa)
      </text>
      {/* Socket opening + air bubbles */}
      <circle cx="88" cy="168" r="2.2" fill="#0284c7" />
      <circle cx="96" cy="176" r="2.8" fill="#0284c7" />
      <circle cx="90" cy="184" r="2" fill="#0284c7" />
      <text x="92" y="197" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#e11d48">
        Nose-Blowing: ฟองอากาศซึม
      </text>

      {/* Size Rules beside Schematic */}
      <rect x="166" y="88" width="194" height="34" rx="7" fill="#059669" fillOpacity="0.12" stroke="#059669" strokeOpacity="0.45" />
      <text x="174" y="103" fontSize="9" fontWeight="800" fill="#059669">&lt; 2 mm: หายเองได้</text>
      <text x="174" y="116" fontSize="8" fill="var(--text)">Clot + Sinus Precautions</text>

      <rect x="166" y="128" width="194" height="34" rx="7" fill="#d97706" fillOpacity="0.12" stroke="#d97706" strokeOpacity="0.45" />
      <text x="174" y="143" fontSize="9" fontWeight="800" fill="#d97706">2–6 mm: Figure-of-8</text>
      <text x="174" y="156" fontSize="8" fill="var(--text)">Gelfoam + Suture + ATB/Decong.</text>

      <rect x="166" y="168" width="194" height="34" rx="7" fill="#e11d48" fillOpacity="0.12" stroke="#e11d48" strokeOpacity="0.45" />
      <text x="174" y="183" fontSize="9" fontWeight="800" fill="#e11d48">&gt; 6 mm / OAF: ผ่าตัด Flap</text>
      <text x="174" y="196" fontSize="8" fill="var(--text)">Buccal Adv. / BFP / Palatal Flap</text>

      {/* Sinus Precautions Box */}
      <rect x="24" y="210" width="336" height="134" rx="8" fill="var(--surface-card)" stroke="#0284c7" strokeOpacity="0.38" />
      <text x="34" y="228" fontSize="9.5" fontWeight="800" fill="#0284c7">
        Sinus Precautions (งด 2 สัปดาห์ หลังเกิด OAC):
      </text>
      <text x="34" y="246" fontSize="8.7" fontWeight="700" fill="#e11d48">
        ✕ ห้ามสั่งน้ำมูก / ห้ามดูดหลอด / ห้ามเป่าลมปี่
      </text>
      <text x="34" y="263" fontSize="8.7" fill="var(--text)">
        ✓ เวลาจามให้ "อ้าปาก" เพื่อลดแรงดันในโพรงไซนัส
      </text>
      <text x="34" y="280" fontSize="8.6" fill="var(--text)">
        • ยาเสริม: Amoxicillin/Augmentin + Pseudoephedrine / Nasal spray
      </text>
      <text x="34" y="299" fontSize="8.6" fontWeight="700" fill="#d97706">
        * Buccal Advancement Flap (Rehrmann) → ดึงง่ายสุด
      </text>
      <text x="34" y="315" fontSize="8.3" fill="var(--text-sub)">
        (ข้อเสีย: Vestibule ตื้นลง) | BFP = ปิดรูใหญ่/ไม่ต้องเสีย Vestibule
      </text>
      <text x="34" y="331" fontSize="8.3" fill="var(--text-sub)">
        * ถ้า OAC เกิด &gt; 3–4 สัปดาห์ ➔ กลายเป็น OAF (ต้องลอก Epithelium!)
      </text>

      {/* Right Panel: MRONJ Staging + Emergency */}
      <rect x="386" y="52" width="360" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="398" y="72" fontSize="10.6" fontWeight="800" fill="#ea580c">
        MRONJ (AAOMS): กระดูกโผล่ &gt; 8 wk + ไม่เคยฉายแสง
      </text>
      <line x1="398" y1="80" x2="734" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {mronjStages.map((m) => (
        <g key={m.st}>
          <rect x="396" y={m.y} width="340" height="30" rx="6" fill="var(--surface-card)" stroke={m.color} strokeOpacity="0.4" />
          <rect x="401" y={m.y + 4} width="56" height="22" rx="5" fill={m.color} />
          <text x="429" y={m.y + 18} textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#ffffff">
            {m.st}
          </text>
          <text x="464" y={m.y + 13} fontSize="8.3" fontWeight="700" fill="var(--text)">
            {m.desc}
          </text>
          <text x="464" y={m.y + 25} fontSize="7.9" fill={m.color} fontWeight="700">
            ➔ {m.tx}
          </text>
        </g>
      ))}

      {/* Bottom Emergency Strip */}
      <rect x="396" y="266" width="340" height="78" rx="8" fill="#e11d48" fillOpacity="0.09" stroke="#e11d48" strokeOpacity="0.45" />
      <text x="406" y="284" fontSize="9.4" fontWeight="800" fill="#e11d48">
        ภาวะฉุกเฉินในคลินิก (Medical Emergencies):
      </text>
      <text x="406" y="301" fontSize="8.6" fontWeight="700" fill="var(--text)">
        • Anaphylaxis: Epinephrine 0.3–0.5 mg IM (1:1,000) ต้นขา
      </text>
      <text x="406" y="317" fontSize="8.6" fill="var(--text)">
        • Syncope (เป็นลม): ท่านอน Trendelenburg (หัวต่ำ-ยกขา)
      </text>
      <text x="406" y="333" fontSize="8.4" fill="var(--text-sub)">
        • Asthma พ่น Albuterol | Angina อม Nitroglycerin 0.4 mg
      </text>
    </svg>
  );
}

function PediaSscAmalgamCavitySvg({ title }) {
  return (
    <svg
      viewBox="0 0 760 365"
      style={svgBaseStyle}
      role="img"
      aria-label={title}
    >
      <rect width="760" height="365" rx="14" fill="var(--surface-card)" />

      {/* Title Banner */}
      <text x="380" y="25" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">
        การเตรียมฟันครอบ SSC & Hall Technique • Amalgam Class II Prep & GIC / RMGIC
      </text>
      <text x="380" y="42" textAnchor="middle" fontSize="9.6" fill="var(--text-muted)">
        จุดต่างของฟันน้ำนม (Pediatric Restorative) และหลักการกรอฟันอุดอมัลกัมที่ออกสอบ (Operative)
      </text>

      {/* Left Panel: SSC Prep & Hall Technique */}
      <rect x="14" y="52" width="356" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="26" y="72" fontSize="10.6" fontWeight="800" fill="#0284c7">
        Stainless Steel Crown (SSC) ในฟันกรามน้ำนม
      </text>
      <line x1="26" y1="80" x2="358" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {/* Primary Molar Prep Schematic */}
      <rect x="24" y="88" width="150" height="148" rx="8" fill="var(--surface-card)" stroke="var(--border)" />
      {/* Original outline (dashed) */}
      <path d="M 48 186 Q 42 152 50 118 L 146 118 Q 154 152 148 186" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
      {/* Prepped tooth showing cervical bulge + occlusal reduction */}
      <path d="M 52 192 Q 46 168 58 140 L 138 140 Q 150 168 144 192 Z" fill="#fef3c7" fillOpacity="0.85" stroke="#d97706" strokeWidth="1.8" />
      {/* SSC outline snapping over cervical bulge */}
      <path d="M 50 184 Q 44 156 56 128 L 140 128 Q 152 156 146 184" fill="none" stroke="#0284c7" strokeWidth="2.4" />
      {/* Occlusal 1-1.5 mm bracket */}
      <line x1="98" y1="118" x2="98" y2="140" stroke="#e11d48" strokeWidth="1.8" />
      <text x="98" y="112" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#e11d48">
        ลด Occlusal 1–1.5 mm
      </text>
      <text x="98" y="168" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0284c7">
        เก็บ Cervical Bulge
      </text>
      <text x="98" y="180" textAnchor="middle" fontSize="7.4" fill="var(--text-sub)">
        = Snap-fit Retention!
      </text>
      <text x="98" y="210" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#059669">
        Proximal: Vertical Slice ขาด Ledge
      </text>
      <text x="98" y="224" textAnchor="middle" fontSize="7.6" fill="var(--text-muted)">
        Finish: Feather-edge ใต้เหงือก
      </text>

      {/* SSC Key Rules */}
      <rect x="180" y="88" width="180" height="148" rx="8" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="188" y="106" fontSize="9.3" fontWeight="800" fill="#0284c7">
        ขั้นตอนกรอฟัน SSC:
      </text>
      <text x="188" y="124" fontSize="8.4" fill="var(--text)">
        1. Occlusal: 1.0–1.5 mm
      </text>
      <text x="188" y="140" fontSize="8.4" fill="var(--text)">
        2. Proximal: ตัดตรงไม่ให้มี Ledge
      </text>
      <text x="188" y="156" fontSize="8.4" fontWeight="700" fill="#059669">
        3. ห้ามกรอ Cervical Bulge ออก!
      </text>
      <text x="188" y="172" fontSize="8.2" fill="var(--text-sub)">
        (เฉพาะลบมุมคม line angles)
      </text>
      <text x="188" y="190" fontSize="8.4" fill="var(--text)">
        4. ยาวเข้าใต้เหงือก ~0.5–1 mm
      </text>
      <text x="188" y="208" fontSize="8.2" fontWeight="700" fill="#e11d48">
        * เหงือกซีดมาก = ขอบยาวเกิน!
      </text>
      <text x="188" y="224" fontSize="8.1" fill="var(--text-sub)">
        • ยึดด้วย GIC (RMGIC / Polycarb.)
      </text>

      {/* Hall Technique Box */}
      <rect x="24" y="244" width="336" height="100" rx="8" fill="#059669" fillOpacity="0.09" stroke="#10b981" strokeOpacity="0.4" />
      <text x="34" y="262" fontSize="9.6" fontWeight="800" fill="#059669">
        Hall Technique (Biological Caries Sealing):
      </text>
      <text x="34" y="280" fontSize="8.6" fontWeight="700" fill="var(--text)">
        • ครอบ SSC ทับรอยผุโดย ไม่กรอฟันผุ & ไม่ฉีดยาชา!
      </text>
      <text x="34" y="296" fontSize="8.5" fill="var(--text)">
        • ใส่ Elastomeric separator ก่อน 3–5 วัน + ยึดด้วย GIC
      </text>
      <text x="34" y="313" fontSize="8.5" fontWeight="700" fill="#e11d48">
        ✕ ข้อห้าม: ปวดเอง (Irreversible pulpitis) / มีหนอง / รากละลาย
      </text>
      <text x="34" y="330" fontSize="8.1" fill="var(--text-sub)">
        * หลังใส่ Occlusion อาจสูงชั่วคราว → จะปรับตัวได้เองใน 2–4 สัปดาห์
      </text>

      {/* Right Panel: Amalgam Class II Prep & GIC / RMGIC */}
      <rect x="386" y="52" width="360" height="302" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="398" y="72" fontSize="10.6" fontWeight="800" fill="#7c3aed">
        Amalgam Class II Prep & GIC vs RMGIC
      </text>
      <line x1="398" y1="80" x2="734" y2="80" stroke="var(--border)" strokeDasharray="3 3" />

      {/* Amalgam Class II Cross-section Schematic */}
      <rect x="396" y="88" width="152" height="134" rx="8" fill="var(--surface-card)" stroke="var(--border)" />
      {/* Enamel + Dentin */}
      <path d="M 412 110 L 442 110 L 446 146 L 478 146 L 478 182 L 528 182 L 528 202 L 412 202 Z" fill="#fef3c7" fillOpacity="0.8" stroke="#d97706" strokeWidth="1.6" />
      {/* Amalgam Restoration inside prep */}
      <path d="M 442 110 L 478 110 L 528 130 L 528 182 L 478 182 L 478 146 L 446 146 Z" fill="#94a3b8" fillOpacity="0.55" stroke="#475569" strokeWidth="1.6" />
      {/* Rounded axio-pulpal line angle highlight */}
      <circle cx="478" cy="146" r="4.5" fill="none" stroke="#e11d48" strokeWidth="1.8" />
      {/* Convergence arrow */}
      <text x="472" y="103" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#7c3aed">
        90° Butt-joint + สอบบน
      </text>
      <text x="472" y="214" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#e11d48">
        Axio-pulpal มน! | ลึก 1.5–2 mm
      </text>

      {/* Amalgam Design Points */}
      <rect x="554" y="88" width="182" height="134" rx="8" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="562" y="106" fontSize="9.2" fontWeight="800" fill="#7c3aed">
        หลักเตรียมฟัน Amalgam:
      </text>
      <text x="562" y="124" fontSize="8.3" fontWeight="700" fill="var(--text)">
        • หนา ≥ 1.5–2.0 mm กันแตก!
      </text>
      <text x="562" y="140" fontSize="8.3" fill="var(--text)">
        • B & L walls: Converge (สอบบน)
      </text>
      <text x="562" y="156" fontSize="8.3" fill="var(--text)">
        • Cavosurface margin: 90°
      </text>
      <text x="562" y="172" fontSize="8.3" fontWeight="700" fill="#e11d48">
        • Axio-pulpal มน (ลด Stress)
      </text>
      <text x="562" y="188" fontSize="8.2" fill="var(--text-sub)">
        • Isthmus ≤ 1/4–1/3 Intercuspal
      </text>
      <text x="562" y="204" fontSize="8.1" fontWeight="700" fill="#059669">
        • Retention Groove: B & L Axial
      </text>

      {/* Bottom GIC vs RMGIC Box */}
      <rect x="396" y="230" width="340" height="114" rx="8" fill="#d97706" fillOpacity="0.08" stroke="#d97706" strokeOpacity="0.4" />
      <text x="406" y="248" fontSize="9.5" fontWeight="800" fill="#d97706">
        GIC vs RMGIC (Glass Ionomer Cement):
      </text>
      <text x="406" y="266" fontSize="8.6" fontWeight="700" fill="var(--text)">
        • GIC แท้ (Acid-Base): Ionic bond กับ Ca²⁺ ฟัน + ปล่อย F⁻ สูง
      </text>
      <text x="414" y="281" fontSize="8.3" fill="var(--text-sub)">
        (ไวต่อน้ำ/ความแห้งช่วงแรก → ต้องทา Varnish/Resin คลุมทันที!)
      </text>
      <text x="406" y="299" fontSize="8.6" fontWeight="700" fill="var(--text)">
        • RMGIC (+ HEMA): ฉายแสงแข็งเร็ว แรงยึดและแรงต้านแตกสูงขึ้น
      </text>
      <text x="406" y="316" fontSize="8.5" fontWeight="700" fill="#e11d48">
        ✕ ห้ามวาง RMGIC บน Exposed Pulp (HEMA เป็นพิษต่อ Pulp!)
      </text>
      <text x="406" y="333" fontSize="8.2" fill="#0284c7" fontWeight="700">
        * Delayed Expansion (Amalgam): โดนความชื้นใน Zn-containing!
      </text>
    </svg>
  );
}

function PerioPrognosisComparisonSvg({ title }) {
  const mcguireRows = [
    {
      grade: 'Good',
      color: '#059669',
      criteria: 'ควบคุมปัจจัยสาเหตุได้ • กระดูกและเนื้อเยื่อรองรับฟันเพียงพอ • คงสภาพได้ดีด้วยการดูแลปกติและ Maintenance',
    },
    {
      grade: 'Fair',
      color: '#0284c7',
      criteria: 'Attachment loss ~25% • Class I furcation (ความรุนแรงน้อย สามารถดูแลทำความสะอาดได้เพียงพอ)',
    },
    {
      grade: 'Poor',
      color: '#d97706',
      criteria: 'Attachment loss 50% • Class II furcation (ตำแหน่ง/ระดับยังพอดูแลได้ แม้ยากกว่า Fair)',
    },
    {
      grade: 'Questionable',
      color: '#ea580c',
      criteria: 'Attachment loss >50% • C:R ratio แย่ • Class II (เข้าถึงยาก) หรือ Class III furcation • โยก Class II+ • รากชิดกัน',
    },
    {
      grade: 'Hopeless',
      color: '#e11d48',
      criteria: 'Severe attachment loss จนไม่สามารถคงสภาพ/ใช้งานได้ • แนะนำให้ถอนฟัน (Extraction suggested)',
    },
  ];

  const tapRows = [
    {
      grade: 'Favorable',
      color: '#059669',
      rbl: '< 33% (Coronal ⅓)',
      rblSub: '',
      pdMob: 'PD ≤ 5 mm • Mob 0–1',
      hamp: 'Class 0–1 (<3 mm)',
      local: 'คุม Non-surg ได้ • Restorable',
      localSub: 'ไม่มี Endo-perio lesion',
    },
    {
      grade: 'Questionable',
      color: '#d97706',
      rbl: '33–66% (Middle ⅓) หรือ >66%',
      rblSub: '*(ถ้า Vertical ≥3 mm ทำ Regen ได้)',
      pdMob: 'PD ≥ 6 mm • Mob 1–2',
      hamp: 'Class 2 (≥3 mm)',
      local: 'ต้องทำ Surg / มี Occlusal trauma',
      localSub: 'ไม่มี Root damage',
    },
    {
      grade: 'Unfavorable',
      color: '#ea580c',
      rbl: '> 66% (Apical ⅓)',
      rblSub: '*(ทำ Regeneration ไม่ได้)',
      pdMob: 'PD ≥ 6 mm • Mob 2–3',
      hamp: 'Class 3 (ทะลุ)',
      local: 'แก้ร่วมหลายสาขา • Endo-perio',
      localSub: 'มี Root damage ต้องตรวจเพิ่ม',
    },
    {
      grade: 'Hopeless',
      color: '#e11d48',
      rbl: 'ถึงปลายราก (ถึง Apex)',
      rblSub: '',
      pdMob: 'Mob Grade 3 (กดจม)',
      hamp: 'Class 3 / ลุกลาม',
      local: 'Unrestorable / Root fracture',
      localSub: 'Endo-perio รุนแรง • แนะนำถอน',
    },
  ];

  return (
    <svg
      viewBox="0 0 780 562"
      style={svgBaseStyle}
      role="img"
      aria-label={title}
    >
      <rect width="780" height="562" rx="14" fill="var(--surface-card)" />

      {/* Title Banner */}
      <text x="390" y="24" textAnchor="middle" fontSize="12.8" fontWeight="800" fill="var(--text)">
        ตารางพยากรณ์โรคปริทันต์ (Periodontal Prognosis): McGuire & Nunn (1996) vs TAP Guideline 2025
      </text>
      <text x="390" y="41" textAnchor="middle" fontSize="9.4" fill="var(--text-muted)">
        เทียบระบบ 5 ระดับเดิม (ใช้ในข้อสอบปีเก่า) กับเกณฑ์ปัจจุบัน TAP 2025 (พ.ศ. 2568) ระดับซี่ฟัน 4 ขั้น + ระดับผู้ป่วย 3 ขั้น
      </text>

      {/* ── TABLE 1: McGuire & Nunn (1996) ── */}
      <rect x="16" y="51" width="748" height="190" rx="8" fill="var(--surface-subtle)" stroke="var(--border)" />
      <path d="M 24 51 H 756 Q 764 51 764 59 V 73 H 16 V 59 Q 16 51 24 51 Z" fill="#991b1b" />
      <text x="26" y="66" fontSize="10" fontWeight="800" fill="#ffffff">
        TABLE 1. McGuire & Nunn (1996) — เกณฑ์เก่า 5 ระดับ (Tooth-level)
      </text>
      <text x="754" y="66" textAnchor="end" fontSize="9" fontWeight="800" fill="#fde047">
        ⚠️ ระวังลำดับ: Poor ดีกว่า Questionable!
      </text>

      {/* Table 1 Sub-header */}
      <rect x="16" y="73" width="748" height="19" fill="#b91c1c" />
      <text x="26" y="86" fontSize="8.8" fontWeight="800" fill="#ffffff">Prognosis</text>
      <line x1="136" y1="73" x2="136" y2="241" stroke="var(--border)" />
      <text x="146" y="86" fontSize="8.8" fontWeight="800" fill="#ffffff">
        เกณฑ์การจำแนกทางคลินิกและภาพรังสี (อย่างน้อย 1 ข้อในแต่ละระดับ)
      </text>

      {mcguireRows.map((row, idx) => {
        const ry = 92 + idx * 29.6;
        return (
          <g key={row.grade}>
            {idx % 2 === 1 && (
              <rect x="17" y={ry} width="746" height="29.6" fill="var(--surface-card)" fillOpacity="0.55" />
            )}
            <line x1="16" y1={ry} x2="764" y2={ry} stroke="var(--border)" strokeOpacity="0.7" />
            <rect x="24" y={ry + 6} width="102" height="18" rx="5" fill={row.color} fillOpacity="0.14" stroke={row.color} strokeOpacity="0.45" />
            <text x="75" y={ry + 18.5} textAnchor="middle" fontSize="9" fontWeight="800" fill={row.color}>
              {row.grade}
            </text>
            <text x="146" y={ry + 18.5} fontSize="8.5" fontWeight="600" fill="var(--text)">
              {row.criteria}
            </text>
          </g>
        );
      })}

      {/* ── TABLE 2: TAP Guideline 2025 / Kwok & Caton ── */}
      <rect x="16" y="251" width="748" height="176" rx="8" fill="var(--surface-subtle)" stroke="var(--border)" />
      <path d="M 24 251 H 756 Q 764 251 764 259 V 273 H 16 V 259 Q 16 251 24 251 Z" fill="#065f46" />
      <text x="26" y="266" fontSize="10" fontWeight="800" fill="#ffffff">
        TABLE 2. TAP Guideline 2025 (พ.ศ. 2568) / Kwok & Caton (2007) — Tooth-level 4 ระดับ
      </text>
      <text x="754" y="266" textAnchor="end" fontSize="8.8" fontWeight="800" fill="#a7f3d0">
        ใช้ตอบข้อสอบ NL ยุคใหม่ (ไม่มี Fair / Poor ระดับซี่ฟันแล้ว!)
      </text>

      {/* Table 2 Columns */}
      <rect x="16" y="273" width="748" height="19" fill="#047857" />
      <text x="25" y="286" fontSize="8.6" fontWeight="800" fill="#ffffff">ระดับ (4 ขั้น)</text>
      <line x1="126" y1="273" x2="126" y2="427" stroke="var(--border)" />
      <text x="134" y="286" fontSize="8.6" fontWeight="800" fill="#ffffff">% RBL (เทียบ 2 mm ใต้ CEJ)</text>
      <line x1="302" y1="273" x2="302" y2="427" stroke="var(--border)" />
      <text x="310" y="286" fontSize="8.6" fontWeight="800" fill="#ffffff">PD & Mobility</text>
      <line x1="444" y1="273" x2="444" y2="427" stroke="var(--border)" />
      <text x="452" y="286" fontSize="8.6" fontWeight="800" fill="#ffffff">Hamp Furc.</text>
      <line x1="556" y1="273" x2="556" y2="427" stroke="var(--border)" />
      <text x="564" y="286" fontSize="8.6" fontWeight="800" fill="#ffffff">Local / Restorable / Endo-Perio</text>

      {tapRows.map((row, idx) => {
        const ry = 292 + idx * 33.5;
        return (
          <g key={row.grade}>
            {idx % 2 === 1 && (
              <rect x="17" y={ry} width="746" height="33.5" fill="var(--surface-card)" fillOpacity="0.55" />
            )}
            <line x1="16" y1={ry} x2="764" y2={ry} stroke="var(--border)" strokeOpacity="0.7" />
            <rect x="23" y={ry + 7.5} width="95" height="18.5" rx="5" fill={row.color} fillOpacity="0.14" stroke={row.color} strokeOpacity="0.45" />
            <text x="70.5" y={ry + 20} textAnchor="middle" fontSize="8.8" fontWeight="800" fill={row.color}>
              {row.grade}
            </text>

            <text x="134" y={row.rblSub ? ry + 14.5 : ry + 20} fontSize="8.3" fontWeight="700" fill="var(--text)">
              {row.rbl}
            </text>
            {row.rblSub && (
              <text x="134" y={ry + 26.5} fontSize="7.6" fontWeight="600" fill="#d97706">
                {row.rblSub}
              </text>
            )}

            <text x="310" y={ry + 20} fontSize="8.3" fontWeight="700" fill="var(--text)">
              {row.pdMob}
            </text>

            <text x="452" y={ry + 20} fontSize="8.3" fontWeight="700" fill="var(--text)">
              {row.hamp}
            </text>

            <text x="564" y={ry + 14.5} fontSize="8.2" fontWeight="700" fill="var(--text)">
              {row.local}
            </text>
            <text x="564" y={ry + 26.5} fontSize="7.7" fill="var(--text-sub)">
              {row.localSub}
            </text>
          </g>
        );
      })}

      {/* Systemic Modifier Alert Strip */}
      <rect x="16" y="434" width="748" height="25" rx="6" fill="#f59e0b" fillOpacity="0.14" stroke="#f59e0b" strokeOpacity="0.5" />
      <text x="390" y="450" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#d97706">
        ⚠️ Systemic Modifier (Tooth-level): เบาหวาน HbA1c ≥ 7.0% หรือ สูบบุหรี่ ≥ 10 มวน/วัน ➔ ปรับซี่ระดับ Questionable เป็น Unfavorable ทันที!
      </text>

      {/* ── Bottom Box: Patient-level Prognosis + 4 Shifters ── */}
      <rect x="16" y="466" width="748" height="86" rx="8" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="26" y="484" fontSize="9.3" fontWeight="800" fill="#0284c7">
        TAP 2025 Patient-level (3 ระดับ — เชื่อม AAP/EFP 2018):
      </text>
      <rect x="336" y="472" width="166" height="17" rx="4" fill="#059669" fillOpacity="0.14" stroke="#059669" strokeOpacity="0.4" />
      <text x="419" y="484" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#059669">
        Good: Health / Gingivitis / Stage I–II
      </text>
      <rect x="510" y="472" width="90" height="17" rx="4" fill="#d97706" fillOpacity="0.14" stroke="#d97706" strokeOpacity="0.4" />
      <text x="555" y="484" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#d97706">
        Fair: Stage III
      </text>
      <rect x="608" y="472" width="146" height="17" rx="4" fill="#e11d48" fillOpacity="0.14" stroke="#e11d48" strokeOpacity="0.4" />
      <text x="681" y="484" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#e11d48">
        Poor: Stage IV / Molar-Incisor
      </text>

      <text x="26" y="505" fontSize="8.4" fontWeight="700" fill="var(--text)">
        • 4 Prognosis Shifters (มีปัจจัยลบ ➔ ปรับลดลง 1 ขั้น: Good→Fair, Fair→Poor):
      </text>
      <text x="36" y="520" fontSize="8.2" fill="var(--text-sub)">
        1) Systemic (HbA1c ≥ 7.0% / สูบบุหรี่ ≥ 10 มวน)   2) Compliance / SPT   3) Parafunction   4) Occlusal stability (&lt;20 ซี่ หรือ &lt;10 คู่สบ)
      </text>
      <text x="26" y="538" fontSize="8.2" fontWeight="700" fill="#059669">
        • ข้อยกเว้น: Health / Gingivitis มักไม่ต่ำกว่า Fair • รากเทียม (Implant) ไม่ทำให้ Patient-level แย่ลง และนับเป็นคู่สบได้หากยังใช้งานได้ดี
      </text>
    </svg>
  );
}

function KennedyApplegateRulesSvg({ title }) {
  // 14 lower arch positions relative to card arch center (cx, cy=120):
  // Left side (patient's right Q4: 47..41) & Right side (patient's left Q3: 31..37)
  const archSlots = [
    { id: '47', dx: -40, dy: 28, r: 5.2 },
    { id: '46', dx: -39, dy: 16, r: 5.2 },
    { id: '45', dx: -36, dy: 4, r: 4.5 },
    { id: '44', dx: -32, dy: -7, r: 4.4 },
    { id: '43', dx: -25, dy: -17, r: 4.2 },
    { id: '42', dx: -16, dy: -24, r: 3.8 },
    { id: '41', dx: -6, dy: -27, r: 3.6 },
    { id: '31', dx: 6, dy: -27, r: 3.6 },
    { id: '32', dx: 16, dy: -24, r: 3.8 },
    { id: '33', dx: 25, dy: -17, r: 4.2 },
    { id: '34', dx: 32, dy: -7, r: 4.4 },
    { id: '35', dx: 36, dy: 4, r: 4.5 },
    { id: '36', dx: 39, dy: 16, r: 5.2 },
    { id: '37', dx: 40, dy: 28, r: 5.2 },
  ];

  const classes = [
    {
      code: 'Class I',
      sub: 'ปลายอิสระ 2 ข้าง',
      color: '#e11d48',
      x: 16,
      missing: new Set(['47', '46', '45', '35', '36', '37']),
      zones: [
        { type: 'ellipse', dx: -38.5, dy: 16, rx: 10, ry: 20 },
        { type: 'ellipse', dx: 38.5, dy: 16, rx: 10, ry: 20 },
      ],
      tag: { text: 'Free-end 2 ข้าง', dx: 0, dy: 18 },
      footer1: 'Tooth-tissue supported',
      footer2: 'RPI + Indirect Retainer',
    },
    {
      code: 'Class II',
      sub: 'ปลายอิสระ 1 ข้าง',
      color: '#d97706',
      x: 205,
      missing: new Set(['47', '46', '45']),
      zones: [{ type: 'ellipse', dx: -38.5, dy: 16, rx: 10, ry: 20 }],
      tag: { text: 'Free-end 1 ข้าง', dx: -6, dy: 18 },
      footer1: 'Tooth-tissue supported',
      footer2: 'ด้านว่างใช้ RPI + Indirect',
    },
    {
      code: 'Class III',
      sub: 'มีฟันขนาบหัว-ท้าย',
      color: '#0284c7',
      x: 394,
      missing: new Set(['46', '45']),
      zones: [{ type: 'ellipse', dx: -37.5, dy: 10, rx: 9.5, ry: 13.5 }],
      distalAnchor: { dx: -40, dy: 28, label: 'ฟันหลักท้าย' },
      tag: { text: 'Bounded 100%', dx: -2, dy: 8 },
      footer1: 'Tooth supported 100%',
      footer2: 'ใช้ Cast / Akers Clasp ได้',
    },
    {
      code: 'Class IV',
      sub: 'ด้านหน้าข้ามกลาง',
      color: '#7c3aed',
      x: 583,
      missing: new Set(['43', '42', '41', '31', '32', '33']),
      zones: [{ type: 'ellipse', dx: 0, dy: -22, rx: 32, ry: 11.5 }],
      badge: 'ห้ามมี Mod!',
      footer1: 'Single anterior space',
      footer2: 'ห้ามมี Modification เด็ดขาด',
    },
  ];

  const rules = [
    {
      num: 'Rule 1',
      color: '#e11d48',
      title: 'จำแนกหลังถอนฟันเสมอ',
      en: 'Follows extractions',
      desc1: 'วางแผนถอนฟันที่เก็บไม่ได้ให้เสร็จก่อนจัด Class',
      desc2: 'เช่น ถอนซี่ 48 ที่ค้ำท้าย ➔ เปลี่ยนจาก Class III mod 1 เป็น Class II mod 1',
    },
    {
      num: 'Rule 2',
      color: '#0284c7',
      title: 'ซี่ 8 หาย ไม่ใส่ = ไม่นับ',
      en: 'Missing 3rd molar ignored',
      desc1: 'ฟันกรามซี่ที่ 3 หายไปและไม่ใส่ฟันปลอมทดแทน ไม่นำมาคิด',
      desc2: '(รวมถึงฟันคุดฝังในกระดูก เช่น 38 horizontal impaction ไม่นับเป็นปลายอิสระ)',
    },
    {
      num: 'Rule 3',
      color: '#0284c7',
      title: 'ซี่ 8 อยู่ ใช้เป็นหลัก = นับ',
      en: '3rd molar abutment counted',
      desc1: 'ฟันกรามซี่ที่ 3 ยังอยู่และใช้เป็นฟันหลัก ให้นำมาคิดในการจำแนก',
      desc2: '(ปิดท้ายช่องว่าง ทำให้ฝั่งนั้นเป็น Tooth-bounded / Class III)',
    },
    {
      num: 'Rule 4',
      color: '#0284c7',
      title: 'ซี่ 7 หาย ไม่ใส่ = ไม่นับ',
      en: 'Missing 2nd molar ignored',
      desc1: 'ฟันกรามซี่ที่ 2 หายและไม่ใส่ทดแทน ไม่นำมาคิดในการจำแนก',
      desc2: '(เช่น ไม่มีคู่สบซี่ 7 ทั้งบน-ล่าง ไม่มี 27 & 37 ➔ ไม่นับ 37 เป็นปลายอิสระ)',
    },
    {
      num: 'Rule 5',
      color: '#059669',
      title: 'ช่องว่างหลังสุดกำหนด Class',
      en: 'Most posterior governs',
      desc1: 'ช่องว่างไร้ฟันที่อยู่ด้านท้ายสุดเสมอที่เป็นตัวกำหนด Class หลัก',
      desc2: '(ลำดับความสำคัญจากหลังไปหน้า: Class I ➔ Class II ➔ Class III ➔ Class IV)',
    },
    {
      num: 'Rule 6',
      color: '#d97706',
      title: 'ช่องว่างอื่น = Modification',
      en: 'Additional spaces = Mod',
      desc1: 'ช่องว่างอื่นๆ นอกเหนือจากช่องที่กำหนด Class หลัก เรียกว่า Modification',
      desc2: '(ระบุเป็นตัวเลข เช่น ช่อง tooth-bounded 2 ช่อง ➔ Class III mod 1 ไม่ใช่ mod 2)',
    },
    {
      num: 'Rule 7',
      color: '#d97706',
      title: 'นับ “จำนวนช่อง” ไม่นับซี่',
      en: 'Number only, not extent',
      desc1: 'ไม่สนใจความกว้างหรือจำนวนซี่ฟันที่หาย สนใจเฉพาะจำนวนช่องว่างเสริม',
      desc2: '(หาย 1 ซี่ หรือหายติดกัน 4 ซี่ ในช่องเดียว นับเป็น Modification 1 เท่ากัน)',
    },
    {
      num: 'Rule 8',
      color: '#7c3aed',
      title: 'Class IV ห้ามมี Mod',
      en: 'No mod in Class IV',
      desc1: 'Class IV ไม่มี Modification space เด็ดขาด',
      desc2: '(หากมีช่องว่างด้านหลังเพิ่ม ช่องหลังจะแย่งกำหนด Class หลักแทนตาม Rule 5)',
    },
  ];

  return (
    <svg
      viewBox="0 0 780 616"
      style={svgBaseStyle}
      role="img"
      aria-label={title}
    >
      <rect width="780" height="616" rx="14" fill="var(--surface-card)" />

      {/* Title Banner */}
      <text x="390" y="24" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">
        แผนภาพ Kennedy Classification (Class I–IV) & ตาราง Applegate’s 8 Rules
      </text>
      <text x="390" y="41" textAnchor="middle" fontSize="9.4" fill="var(--text-muted)">
        หลักการจำแนกช่องว่างไร้ฟันและกฎ 8 ข้อสำหรับการสอบ NL ทันตกรรมประดิษฐ์ (McCracken’s Ch. 3)
      </text>

      {/* ── SECTION 1: 4 Kennedy Arch Diagram Cards ── */}
      {classes.map((cls) => {
        const cardW = 181;
        const cx = cls.x + cardW / 2;
        const cy = 121;
        return (
          <g key={cls.code}>
            <rect
              x={cls.x}
              y="52"
              width={cardW}
              height="148"
              rx="10"
              fill="var(--surface-subtle)"
              stroke="var(--border)"
            />
            <rect
              x={cls.x + 8}
              y="58"
              width={cardW - 16}
              height="21"
              rx="6"
              fill={cls.color}
            />
            <text x={cls.x + 16} y="72" fontSize="9.4" fontWeight="800" fill="#ffffff">
              {cls.code}
            </text>
            <text x={cls.x + cardW - 16} y="72" textAnchor="end" fontSize="8.4" fontWeight="700" fill="#ffffff">
              {cls.sub}
            </text>

            {/* Midline */}
            <line
              x1={cx}
              y1="86"
              x2={cx}
              y2="156"
              stroke="var(--border)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Highlighted Edentulous Zones */}
            {cls.zones.map((z, zi) => (
              <ellipse
                key={zi}
                cx={cx + z.dx}
                cy={cy + z.dy}
                rx={z.rx}
                ry={z.ry}
                fill={cls.color}
                fillOpacity="0.18"
                stroke={cls.color}
                strokeWidth="1.4"
                strokeDasharray="3 2"
              />
            ))}

            {/* Teeth */}
            {archSlots.map((slot) => {
              const isMiss = cls.missing.has(slot.id);
              return (
                <circle
                  key={slot.id}
                  cx={cx + slot.dx}
                  cy={cy + slot.dy}
                  r={slot.r}
                  fill={isMiss ? 'none' : 'var(--surface-card)'}
                  stroke={isMiss ? cls.color : 'var(--text-sub)'}
                  strokeOpacity={isMiss ? 0.55 : 0.9}
                  strokeWidth={isMiss ? 1 : 1.4}
                  strokeDasharray={isMiss ? '2 2' : undefined}
                />
              );
            })}

            {/* Optional distal anchor emphasis in Class III */}
            {cls.distalAnchor && (
              <g>
                <circle
                  cx={cx + cls.distalAnchor.dx}
                  cy={cy + cls.distalAnchor.dy}
                  r="6"
                  fill={cls.color}
                  fillOpacity="0.22"
                  stroke={cls.color}
                  strokeWidth="1.6"
                />
                <text
                  x={cx + cls.distalAnchor.dx + 12}
                  y={cy + cls.distalAnchor.dy + 3}
                  fontSize="7.6"
                  fontWeight="800"
                  fill={cls.color}
                >
                  {cls.distalAnchor.label}
                </text>
              </g>
            )}

            {/* Center / Zone Tag */}
            {cls.tag && (
              <text
                x={cx + cls.tag.dx}
                y={cy + cls.tag.dy}
                textAnchor="middle"
                fontSize="8.2"
                fontWeight="800"
                fill={cls.color}
              >
                {cls.tag.text}
              </text>
            )}

            {/* Class IV No-Mod Warning Pill */}
            {cls.badge && (
              <g>
                <rect
                  x={cx - 34}
                  y="124"
                  width="68"
                  height="18"
                  rx="9"
                  fill="#e11d48"
                  fillOpacity="0.14"
                  stroke="#e11d48"
                  strokeOpacity="0.6"
                />
                <text x={cx} y="136" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#e11d48">
                  {cls.badge}
                </text>
              </g>
            )}

            {/* Footer */}
            <line x1={cls.x + 8} y1="163" x2={cls.x + cardW - 8} y2="163" stroke="var(--border)" strokeOpacity="0.7" />
            <text x={cx} y="177" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="var(--text)">
              {cls.footer1}
            </text>
            <text x={cx} y="191" textAnchor="middle" fontSize="7.8" fontWeight="600" fill="var(--text-muted)">
              {cls.footer2}
            </text>
          </g>
        );
      })}

      {/* ── SECTION 2: Applegate's 8 Rules Table ── */}
      <rect x="16" y="210" width="748" height="328" rx="8" fill="var(--surface-subtle)" stroke="var(--border)" />
      <path d="M 24 210 H 756 Q 764 210 764 218 V 233 H 16 V 218 Q 16 210 24 210 Z" fill="#0c4a6e" />
      <text x="26" y="225" fontSize="10" fontWeight="800" fill="#ffffff">
        TABLE. Applegate’s 8 Rules — กฎ 8 ข้อในการประยุกต์ใช้ Kennedy Classification
      </text>
      <text x="754" y="225" textAnchor="end" fontSize="8.6" fontWeight="700" fill="#bae6fd">
        McCracken’s Removable Partial Prosthodontics (13th/14th ed.)
      </text>

      {/* Column Headers */}
      <rect x="16" y="233" width="748" height="21" fill="#0369a1" />
      <text x="49" y="247" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#ffffff">
        กฎข้อ
      </text>
      <line x1="82" y1="233" x2="82" y2="538" stroke="var(--border)" />
      <text x="92" y="247" fontSize="8.6" fontWeight="800" fill="#ffffff">
        หลักการ (Textbook Rule)
      </text>
      <line x1="282" y1="233" x2="282" y2="538" stroke="var(--border)" />
      <text x="292" y="247" fontSize="8.6" fontWeight="800" fill="#ffffff">
        ความหมาย & ตัวอย่างออกสอบ NL
      </text>

      {rules.map((r, idx) => {
        const rowH = 35.5;
        const ry = 254 + idx * rowH;
        return (
          <g key={r.num}>
            {idx % 2 === 1 && (
              <rect x="17" y={ry} width="746" height={rowH} fill="var(--surface-card)" fillOpacity="0.58" />
            )}
            <line x1="16" y1={ry} x2="764" y2={ry} stroke="var(--border)" strokeOpacity="0.7" />
            <rect
              x="22"
              y={ry + 8}
              width="54"
              height="19.5"
              rx="5"
              fill={r.color}
              fillOpacity="0.14"
              stroke={r.color}
              strokeOpacity="0.45"
            />
            <text x="49" y={ry + 21} textAnchor="middle" fontSize="8.5" fontWeight="800" fill={r.color}>
              {r.num}
            </text>

            <text x="92" y={ry + 14.5} fontSize="8.6" fontWeight="800" fill="var(--text)">
              {r.title}
            </text>
            <text x="92" y={ry + 27.5} fontSize="7.7" fontWeight="600" fill="var(--text-muted)">
              {r.en}
            </text>

            <text x="292" y={ry + 14.5} fontSize="8.4" fontWeight="700" fill="var(--text)">
              {r.desc1}
            </text>
            <text x="292" y={ry + 27.5} fontSize="7.9" fill="var(--text-sub)">
              {r.desc2}
            </text>
          </g>
        );
      })}

      {/* ── SECTION 3: Bottom Quick-Recall Strip ── */}
      <rect x="16" y="546" width="748" height="58" rx="8" fill="#0284c7" fillOpacity="0.09" stroke="#0284c7" strokeOpacity="0.38" />
      <text x="28" y="564" fontSize="9.2" fontWeight="800" fill="#0284c7">
        🎯 สูตรจำเร็วเข้าห้องสอบ NL (3 กลุ่มกฎ):
      </text>
      <text x="28" y="580" fontSize="8.4" fontWeight="700" fill="var(--text)">
        • [Rule 1] ถอนก่อนจัด Class เสมอ   • [Rule 2–4] กฎฟันกรามซี่ 8 &amp; 7: ซี่ 8 หาย/ไม่ใส่ = ไม่นับ | ซี่ 8 อยู่เป็นหลัก = นับ | ซี่ 7 ไม่มีคู่สบ = ไม่นับ
      </text>
      <text x="28" y="595" fontSize="8.4" fontWeight="700" fill="var(--text-sub)">
        • [Rule 5–8] ช่องว่างหลังสุดตั้ง Class ➔ ที่เหลือ &quot;นับจำนวนช่อง&quot; เป็น Mod (ไม่สนกว้างแคบ) ➔ Class IV ห้ามมี Mod เด็ดขาด!
      </text>
    </svg>
  );
}

export default function LectureSvgDiagramPart4({ diagramKey, title = 'Textbook Diagram' }) {
  switch (diagramKey) {
    case 'community-ottawa-cpi-rose':
      return <CommunityOttawaCpiRoseSvg title={title} />;
    case 'law-profession-act-scope':
      return <LawProfessionActScopeSvg title={title} />;
    case 'endo-apical-vrf-errors':
      return <EndoApicalVrfErrorsSvg title={title} />;
    case 'oralmed-systemic-coagulation':
      return <OralmedSystemicCoagulationSvg title={title} />;
    case 'omfs-oac-mronj-staging':
      return <OmfsOacMronjStagingSvg title={title} />;
    case 'pedia-ssc-amalgam-cavity':
      return <PediaSscAmalgamCavitySvg title={title} />;
    case 'perio-prognosis-comparison':
      return <PerioPrognosisComparisonSvg title={title} />;
    case 'pros-kennedy-applegate-rules':
      return <KennedyApplegateRulesSvg title={title} />;
    default:
      return null;
  }
}
