import React from 'react';
import LectureSvgDiagramPart4 from './LectureSvgDiagramsPart4';

const svgBaseStyle = {
  display: 'block',
  width: '100%',
  height: 'auto',
  maxWidth: '100%',
  fontFamily: 'inherit',
};

function TmdDiscDisplacementSvg({ title }) {
  const panels = [
    {
      x: 16,
      badge: '1. Normal TMJ',
      color: '#059669',
      discPath: 'M 102 98 Q 134 86 164 102 Q 134 108 102 98 Z',
      discCx: 134,
      note1: 'หุบปาก: Intermediate zone',
      note2: 'รับแรงพอดีบนหัว Condyle',
      note3: 'อ้าปาก: เลื่อนไปด้วยกันลื่นไหล',
    },
    {
      x: 262,
      badge: '2. DDwR (Reciprocal Click)',
      color: '#d97706',
      discPath: 'M 380 120 Q 410 106 432 126 Q 406 132 380 120 Z',
      discCx: 406,
      note1: 'หุบปาก: Disc ปลิ้นไปด้านหน้า',
      note2: 'อ้า: Condyle กระโดดเข้า ➔ Click!',
      note3: 'Deviation กลับกลาง | อ้ากว้างปกติ',
    },
    {
      x: 508,
      badge: '3. DDwoR (Closed Lock)',
      color: '#e11d48',
      discPath: 'M 632 124 Q 662 110 682 132 Q 656 136 632 124 Z',
      discCx: 656,
      note1: 'Disc ค้างด้านหน้าไม่กลับเข้าที่',
      note2: 'อ้าปากจำกัด (< 35–40 mm) ไม่มี Click',
      note3: 'Deflection เฉไปด้านที่เป็นตลอด!',
    },
  ];

  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {panels.map((p) => {
        const cx = p.x + 118;
        return (
          <g key={p.badge}>
            <rect x={p.x} y="12" width="236" height="248" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
            <rect x={p.x + 10} y="22" width="216" height="24" rx="6" fill={p.color} />
            <text x={cx} y="38" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
              {p.badge}
            </text>

            {/* Glenoid Fossa & Articular Eminence */}
            <path
              d={`M ${p.x + 28} 78 Q ${cx - 26} 62 ${cx + 6} 84 Q ${cx + 46} 112 ${p.x + 206} 86`}
              fill="none"
              stroke="var(--text-muted)"
              strokeWidth="2.4"
            />
            <text x={p.x + 168} y="74" fontSize="8.8" fontWeight="700" fill="var(--text-muted)">
              Eminence
            </text>

            {/* Condyle Head */}
            <path
              d={`M ${cx - 28} 174 L ${cx - 20} 130 Q ${cx} 108 ${cx + 22} 130 L ${cx + 16} 174 Z`}
              fill="#fbbf24"
              fillOpacity="0.28"
              stroke="#d97706"
              strokeWidth="1.8"
            />
            <text x={cx - 4} y="156" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#d97706">
              Condyle
            </text>

            {/* Articular Disc */}
            <path d={p.discPath} fill={p.color} fillOpacity="0.72" stroke={p.color} strokeWidth="1.6" />
            <text x={p.discCx} y="114" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#ffffff">
              Disc
            </text>

            {/* Text Notes Box */}
            <rect x={p.x + 12} y="186" width="212" height="64" rx="8" fill={p.color} fillOpacity="0.09" stroke={p.color} strokeOpacity="0.38" />
            <text x={cx} y="203" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="var(--text)">
              {p.note1}
            </text>
            <text x={cx} y="221" textAnchor="middle" fontSize="9.4" fill="var(--text-sub)">
              {p.note2}
            </text>
            <text x={cx} y="239" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={p.color}>
              {p.note3}
            </text>
          </g>
        );
      })}

      {/* Bottom Masticatory Muscles Strip */}
      <rect x="16" y="272" width="728" height="80" rx="12" fill="var(--surface-subtle)" stroke="var(--border)" />
      <rect x="28" y="284" width="342" height="56" rx="8" fill="#0284c7" fillOpacity="0.1" stroke="#0284c7" strokeOpacity="0.4" />
      <text x="40" y="303" fontSize="10.4" fontWeight="800" fill="#0284c7">
        Lateral Pterygoid 2 หัว (CN V3)
      </text>
      <text x="40" y="320" fontSize="9.4" fill="var(--text)">
        • Inf. head: อ้าปาก / ยื่นคาง (ดึง Condyle หน้า-ล่าง)
      </text>
      <text x="40" y="334" fontSize="9.4" fill="var(--text-sub)">
        • Sup. head: ดึง Disc ขณะกัดแน่น (Clenching)
      </text>

      <rect x="382" y="284" width="350" height="56" rx="8" fill="#6366f1" fillOpacity="0.1" stroke="#6366f1" strokeOpacity="0.4" />
      <text x="394" y="303" fontSize="10.4" fontWeight="800" fill="#6366f1">
        กล้ามเนื้อบดเคี้ยว &amp; การจำแนก DC/TMD
      </text>
      <text x="394" y="320" fontSize="9.4" fill="var(--text)">
        • หุบปาก: Masseter, Temporalis, Medial Pterygoid (V3)
      </text>
      <text x="394" y="334" fontSize="9.4" fill="var(--text-sub)">
        • Stabilization Splint (Michigan): Hard Acrylic จุดสบสม่ำเสมอ
      </text>
    </svg>
  );
}

function PerioSocranskyGraceySvg({ title }) {
  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left: Socransky Microbial Complexes Pyramid */}
      <rect x="14" y="14" width="356" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="26" y="24" width="332" height="24" rx="6" fill="#e11d48" />
      <text x="192" y="40" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
        Socransky Microbial Complexes (Subgingival Biofilm)
      </text>

      {/* Peak: Red Complex */}
      <polygon points="192,62 126,126 258,126" fill="#e11d48" fillOpacity="0.85" stroke="#e11d48" strokeWidth="1.5" />
      <text x="192" y="101" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        RED Complex
      </text>
      <text x="192" y="117" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">
        P. gingivalis, T. forsythia, T. denticola
      </text>

      {/* Middle: Orange Complex */}
      <polygon points="122,134 262,134 294,194 90,194" fill="#f97316" fillOpacity="0.82" stroke="#ea580c" strokeWidth="1.5" />
      <text x="192" y="158" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        ORANGE Complex (Bridge Species)
      </text>
      <text x="192" y="177" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#ffffff">
        F. nucleatum, P. intermedia, P. micros, C. rectus
      </text>

      {/* Base: Early Colonizers */}
      <polygon points="84,202 300,202 330,258 54,258" fill="#eab308" fillOpacity="0.22" stroke="#ca8a04" strokeWidth="1.5" />
      <text x="192" y="224" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#d97706">
        Early Colonizers (Yellow / Green / Purple)
      </text>
      <text x="192" y="242" textAnchor="middle" fontSize="9.2" fill="var(--text)">
        Streptococcus spp., Actinomyces, Veillonella, Capnocytophaga
      </text>

      {/* Side Callout: A.a. */}
      <rect x="28" y="272" width="328" height="66" rx="9" fill="#6366f1" fillOpacity="0.1" stroke="#6366f1" strokeOpacity="0.4" />
      <text x="38" y="293" fontSize="10.2" fontWeight="800" fill="#6366f1">
        ★ เชื้อเด่นนอกพีระมิด: A. actinomycetemcomitans (A.a.)
      </text>
      <text x="38" y="311" fontSize="9.4" fill="var(--text)">
        • JP2 clone สร้าง Leukotoxin ➔ Molar-Incisor Grade C
      </text>
      <text x="38" y="327" fontSize="9.2" fill="var(--text-sub)">
        • กลุ่ม Red พบร่วมกับ BOP (+), ร่องลึก &amp; Bone loss รุนแรง
      </text>

      {/* Right: Gracey Curette Angulation & Numbering */}
      <rect x="386" y="14" width="360" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="398" y="24" width="336" height="24" rx="6" fill="#059669" />
      <text x="566" y="40" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
        Gracey Curettes (70° Cutting Edge &amp; การเลือกเบอร์)
      </text>

      {/* Root Surface + Angulation Box */}
      <rect x="402" y="58" width="328" height="126" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
      {/* Tooth wall */}
      <rect x="424" y="72" width="26" height="98" rx="4" fill="#fbbf24" fillOpacity="0.35" stroke="#d97706" strokeWidth="1.6" />
      <text x="437" y="124" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#d97706" transform="rotate(-90 437 124)">
        Root Surface
      </text>
      {/* Calculus */}
      <circle cx="454" cy="132" r="7" fill="#64748b" />
      {/* Gracey Blade at ~70 degrees */}
      <line x1="452" y1="126" x2="508" y2="106" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
      <path d="M 452 96 A 30 30 0 0 1 478 117" fill="none" stroke="#059669" strokeWidth="2" />
      <text x="498" y="92" fontSize="10.5" fontWeight="800" fill="#059669">
        Optimal ≈ 70° (45°–90°)
      </text>
      <text x="530" y="122" fontSize="9.4" fill="var(--text)">
        • &lt; 45° ➔ Burnishing (ไถลลื่นหินน้ำลาย)
      </text>
      <text x="530" y="140" fontSize="9.4" fill="var(--text)">
        • 45°–90° ➔ Scaling &amp; Root Planing
      </text>
      <text x="530" y="158" fontSize="9.2" fill="#e11d48">
        • &gt; 90° ➔ Gingival Curettage (บาดเหงือก)
      </text>

      {/* Gracey Number Guide */}
      <rect x="402" y="196" width="328" height="142" rx="10" fill="#059669" fillOpacity="0.08" stroke="#10b981" strokeOpacity="0.38" />
      <text x="414" y="217" fontSize="10.4" fontWeight="800" fill="#059669">
        Area-Specific Gracey (ใบเอียง 70°, คมด้านเดียว!)
      </text>
      <text x="414" y="237" fontSize="9.6" fontWeight="700" fill="var(--text)">
        • #1–2, #3–4: Anterior teeth | #5–6: Anterior &amp; PM
      </text>
      <text x="414" y="256" fontSize="9.6" fontWeight="700" fill="var(--text)">
        • #7–8, #9–10: Posterior Buccal / Lingual
      </text>
      <text x="414" y="275" fontSize="9.8" fontWeight="800" fill="#0284c7">
        • #11–12: Posterior MESIAL surfaces
      </text>
      <text x="414" y="294" fontSize="9.8" fontWeight="800" fill="#d97706">
        • #13–14: Posterior DISTAL surfaces
      </text>
      <text x="414" y="314" fontSize="9.2" fill="var(--text-sub)">
        • #15–16 / #17–18: โค้งเพิ่มสำหรับ Mesial/Distal ฟันกราม
      </text>
      <text x="414" y="330" fontSize="9" fill="var(--text-muted)">
        (Universal Curette: 90° ต่อก้าน, คม 2 ด้าน ใช้ได้ทุกด้าน)
      </text>
    </svg>
  );
}

function PediaTraumaPulpSvg({ title }) {
  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left: Primary Intrusion & Avulsion */}
      <rect x="14" y="14" width="356" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="26" y="24" width="332" height="24" rx="6" fill="#0284c7" />
      <text x="192" y="40" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
        Primary Intrusion (IADT 2020) &amp; Avulsion Rules
      </text>

      {/* Panel 1A: Apex Labial (Monitor) */}
      <rect x="28" y="58" width="158" height="156" rx="9" fill="#059669" fillOpacity="0.09" stroke="#10b981" strokeOpacity="0.4" />
      <text x="107" y="77" textAnchor="middle" fontSize="10" fontWeight="800" fill="#059669">
        Apex ดันไป Labial
      </text>
      {/* Deciduous Root tilted labial (left) away from permanent bud (right) */}
      <path d="M 88 148 L 62 102 L 76 102 L 106 146 Z" fill="#fbbf24" fillOpacity="0.4" stroke="#d97706" strokeWidth="1.5" />
      <ellipse cx="132" cy="112" rx="14" ry="18" fill="#0284c7" fillOpacity="0.25" stroke="#0284c7" strokeWidth="1.5" />
      <text x="132" y="116" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0284c7">
        หน่อแท้
      </text>
      <text x="107" y="172" textAnchor="middle" fontSize="9.2" fill="var(--text)">
        ห่างหน่อฟันแท้ (รากสั้นลง)
      </text>
      <text x="107" y="190" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#059669">
        ➔ รอขึ้นเอง (Spontaneous)!
      </text>

      {/* Panel 1B: Apex Palatal (Extract) */}
      <rect x="198" y="58" width="158" height="156" rx="9" fill="#e11d48" fillOpacity="0.09" stroke="#e11d48" strokeOpacity="0.4" />
      <text x="277" y="77" textAnchor="middle" fontSize="10" fontWeight="800" fill="#e11d48">
        Apex ชนหน่อ (Palatal)
      </text>
      <path d="M 244 148 L 274 108 L 284 114 L 260 152 Z" fill="#fbbf24" fillOpacity="0.4" stroke="#d97706" strokeWidth="1.5" />
      <ellipse cx="294" cy="112" rx="14" ry="18" fill="#e11d48" fillOpacity="0.25" stroke="#e11d48" strokeWidth="1.6" />
      <text x="294" y="116" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#e11d48">
        ชนหน่อ!
      </text>
      <text x="277" y="172" textAnchor="middle" fontSize="9.2" fill="var(--text)">
        รากดูยาวขึ้นบนภาพรังสี
      </text>
      <text x="277" y="190" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#e11d48">
        ➔ ถอนออกทันที (Extract)!
      </text>

      {/* Avulsion Bottom Left */}
      <rect x="28" y="224" width="328" height="114" rx="9" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="38" y="245" fontSize="10.4" fontWeight="800" fill="#e11d48">
        กฎ Avulsion (ฟันหลุดทั้งซี่):
      </text>
      <text x="38" y="264" fontSize="9.5" fontWeight="800" fill="var(--text)">
        • Primary Avulsion: ห้ามใส่กลับเด็ดขาด! (อันตรายต่อหน่อแท้)
      </text>
      <text x="38" y="282" fontSize="9.4" fill="var(--text-sub)">
        • Permanent Avulsion: ใส่กลับใน &lt; 60 นาที (HBSS / นมเย็น)
      </text>
      <text x="38" y="300" fontSize="9.4" fill="var(--text-sub)">
        • ยึด Flexible Splint นาน 2 สัปดาห์ + ถ้าพ้น 60 นาทีให้ทำ RCT
      </text>
      <text x="38" y="318" fontSize="9.2" fill="var(--text-muted)">
        • ฟันน้ำนมเปลี่ยนสีหลังกระแทก (ไม่มีปวด/หนอง) ➔ เฝ้าสังเกต!
      </text>

      {/* Right: Primary Pulp Therapy AAPD 2024-2025 */}
      <rect x="386" y="14" width="360" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="398" y="24" width="336" height="24" rx="6" fill="#059669" />
      <text x="566" y="40" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
        Primary Pulp Therapy Ladder (AAPD 2024–2025)
      </text>

      {[
        {
          y: 60,
          color: '#059669',
          title: '1. Deep Caries, Vital Pulp (ไม่ทะลุโพรง)',
          l1: '• Indirect Pulp Treatment (IPT / IPC): Success > 90%',
          l2: '• Selective Caries Removal (เหลือ Affected dentin) + ปิดขอบแน่น',
        },
        {
          y: 132,
          color: '#0284c7',
          title: '2. Vital Caries Exposure (ทะลุขณะกรอ, เลือดหยุด ≤ 5 นาที)',
          l1: '• Pulpotomy: MTA หรือ Biodentine (Preferred over Formocresol!)',
          l2: '• Direct Pulp Cap (DPC): ห้ามทำในฟันน้ำนมผุ! (ยกเว้น Mechanicalเล็ก)',
        },
        {
          y: 204,
          color: '#d97706',
          title: '3. Irreversible Pulpitis / Necrosis (ปวดเอง, หนอง, ละลาย)',
          l1: '• Pulpectomy: ใช้วัสดุอุดละลายได้ (Vitapex / ZOE / Metapex)',
          l2: '• ข้อห้าม Pulpectomy: Acute Facial Cellulitis, รากละลาย > 1/3!',
        },
        {
          y: 276,
          color: '#e11d48',
          title: '4. ฟันแท้รากเปิด (Immature Permanent Tooth)',
          l1: '• Vital ➔ Apexogenesis (Cvek Partial Pulpotomy ด้วย MTA)',
          l2: '• Non-Vital ➔ Apexification (MTA Apical Plug) / Regenerative Endo',
        },
      ].map((b) => (
        <g key={b.title}>
          <rect x="400" y={b.y} width="332" height="63" rx="9" fill={b.color} fillOpacity="0.09" stroke={b.color} strokeOpacity="0.38" />
          <text x="410" y={b.y + 19} fontSize="10" fontWeight="800" fill={b.color}>
            {b.title}
          </text>
          <text x="410" y={b.y + 37} fontSize="9.3" fill="var(--text)">
            {b.l1}
          </text>
          <text x="410" y={b.y + 53} fontSize="9.2" fill="var(--text-sub)">
            {b.l2}
          </text>
        </g>
      ))}
    </svg>
  );
}

function OmfsAnesthesiaExodontiaSvg({ title }) {
  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left: Mandibular Nerve Blocks */}
      <rect x="14" y="14" width="356" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="26" y="24" width="332" height="24" rx="6" fill="#d97706" />
      <text x="192" y="40" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
        Mandibular Nerve Blocks &amp; Complication Landmarks
      </text>

      {/* Stylized Medial Ramus & Condyle */}
      <path
        d="M 88 86 Q 108 66 130 90 L 146 120 L 182 96 L 194 148 L 190 226 L 84 226 L 76 154 Z"
        fill="var(--surface-subtle)"
        stroke="var(--border)"
        strokeWidth="1.6"
      />
      {/* Mandibular Foramen / Lingula */}
      <circle cx="128" cy="168" r="6" fill="#0284c7" />
      <text x="142" y="172" fontSize="9.5" fontWeight="800" fill="#0284c7">
        IANB (Pterygomandibular)
      </text>

      {/* Vazirani-Akinosi above IANB */}
      <circle cx="128" cy="142" r="5" fill="#059669" />
      <text x="142" y="145" fontSize="9.5" fontWeight="800" fill="#059669">
        Akinosi (Closed-Mouth / Trismus)
      </text>

      {/* Gow-Gates highest at Condylar neck */}
      <circle cx="112" cy="110" r="5.5" fill="#e11d48" />
      <text x="142" y="113" fontSize="9.5" fontWeight="800" fill="#e11d48">
        Gow-Gates (Condylar Neck — CN V3 ครบ!)
      </text>

      {/* Posterior risk Parotid */}
      <text x="44" y="176" fontSize="8.8" fontWeight="700" fill="#e11d48">
        Parotid!
      </text>

      {/* Anesthesia Traps Box */}
      <rect x="28" y="238" width="328" height="100" rx="9" fill="#d97706" fillOpacity="0.09" stroke="#d97706" strokeOpacity="0.4" />
      <text x="38" y="258" fontSize="10.2" fontWeight="800" fill="#d97706">
        ภาวะแทรกซ้อนที่ออกสอบบ่อย:
      </text>
      <text x="38" y="276" fontSize="9.4" fill="var(--text)">
        • แทง IANB ลึก/หลังเกิน ➔ Parotid (CN VII) ➔ หน้าเบี้ยวชั่วคราว!
      </text>
      <text x="38" y="294" fontSize="9.4" fill="var(--text)">
        • PSA Block: เสี่ยงโดน Pterygoid Venous Plexus ➔ แก้มบวมช้ำไว
      </text>
      <text x="38" y="312" fontSize="9.4" fill="var(--text-sub)">
        • ฉีดพลาดโดน Medial Pterygoid ➔ Trismus | หักเข็มตรง Hub บ่อยสุด
      </text>
      <text x="38" y="328" fontSize="9" fill="var(--text-muted)">
        • IANB ล้มเหลวในฟันอักเสบ ➔ เสริม PDL / Gow-Gates
      </text>

      {/* Right: Elevators & Forceps */}
      <rect x="386" y="14" width="360" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="398" y="24" width="336" height="24" rx="6" fill="#0284c7" />
      <text x="566" y="40" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
        Exodontia: 3 หลัก Elevator &amp; การเลือก Forceps
      </text>

      <rect x="400" y="58" width="332" height="114" rx="9" fill="#0284c7" fillOpacity="0.09" stroke="#0284c7" strokeOpacity="0.38" />
      <text x="412" y="79" fontSize="10.4" fontWeight="800" fill="#0284c7">
        3 Mechanical Principles ของ Elevator
      </text>
      <text x="412" y="99" fontSize="9.2" fontWeight="700" fill="var(--text)">
        1. Lever (Class I): Straight Elevator (ห้ามยันฟันข้าง!)
      </text>
      <text x="412" y="118" fontSize="9.4" fontWeight="700" fill="var(--text)">
        2. Wedge (ลิ่ม): แทรกลง PDL ขยายเบ้ากระดูกและดันขึ้น
      </text>
      <text x="412" y="137" fontSize="9.4" fontWeight="700" fill="var(--text)">
        3. Wheel-and-Axle: Cryer / Potts หมุนงัดรากฟัน
      </text>
      <text x="412" y="156" fontSize="9.1" fill="var(--text-sub)">
        (Cryer ใช้บ่อยสำหรับรากฟันกรามล่างที่หักเหลือข้างเดียว)
      </text>

      <rect x="400" y="184" width="332" height="154" rx="9" fill="#059669" fillOpacity="0.09" stroke="#10b981" strokeOpacity="0.38" />
      <text x="412" y="205" fontSize="10.4" fontWeight="800" fill="#059669">
        Forceps Quick-ID ที่ออกสอบซ้ำ:
      </text>
      <text x="412" y="225" fontSize="9.5" fontWeight="700" fill="var(--text)">
        • #150 (Upper Univ) &amp; #151 (Lower Univ)
      </text>
      <text x="412" y="244" fontSize="9.5" fontWeight="700" fill="var(--text)">
        • #23 (Cowhorn): กรามล่าง (หนีบ Bifurcation)
      </text>
      <text x="412" y="263" fontSize="9.5" fontWeight="700" fill="var(--text)">
        • #88R / #88L: ฟันกรามบน (2 Beaks @ Buccal)
      </text>
      <text x="412" y="282" fontSize="9.5" fontWeight="700" fill="var(--text)">
        • #17: กรามล่างทั่วไป (ปากแหลมคู่ ไม่โค้งเขาควาย)
      </text>
      <text x="412" y="303" fontSize="9.2" fontWeight="800" fill="#e11d48">
        • Dry Socket: ปวดวันที่ 2–4 (Irrigate + Eugenol)
      </text>
      <text x="412" y="321" fontSize="9.1" fill="var(--text-sub)">
        (ไม่ใช้ Antibiotic เพราะเกิดจาก Fibrinolysis)
      </text>
    </svg>
  );
}

function OperativeCfactorAdhesiveSvg({ title }) {
  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left: C-Factor Cubes */}
      <rect x="14" y="14" width="356" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="26" y="24" width="332" height="24" rx="6" fill="#0284c7" />
      <text x="192" y="40" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
        C-Factor (Bonded / Unbonded) &amp; Incremental Layering
      </text>

      {[
        { x: 28, code: 'Class I / V', ratio: '5 / 1 = 5.0', color: '#e11d48', desc: 'Stress สูงสุด!' },
        { x: 140, code: 'Class II', ratio: '4 / 2 = 2.0', color: '#d97706', desc: 'Stress ปานกลาง' },
        { x: 252, code: 'Class IV / III', ratio: '1–2 / 4–5 ≈ 0.2', color: '#059669', desc: 'Stress ต่ำสุด' },
      ].map((c) => (
        <g key={c.code}>
          <rect x={c.x} y="60" width="104" height="122" rx="9" fill={c.color} fillOpacity="0.09" stroke={c.color} strokeOpacity="0.45" />
          <text x={c.x + 52} y="80" textAnchor="middle" fontSize="10.4" fontWeight="800" fill={c.color}>
            {c.code}
          </text>
          {/* Mini Box schematic */}
          <rect x={c.x + 30} y="90" width="44" height="34" rx="4" fill={c.color} fillOpacity="0.18" stroke={c.color} strokeWidth="1.6" />
          <text x={c.x + 52} y="146" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="var(--text)">
            C = {c.ratio}
          </text>
          <text x={c.x + 52} y="166" textAnchor="middle" fontSize="9.2" fontWeight="700" fill={c.color}>
            {c.desc}
          </text>
        </g>
      ))}

      {/* Layering Schematic */}
      <rect x="28" y="196" width="328" height="142" rx="9" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="38" y="217" fontSize="10.4" fontWeight="800" fill="#0284c7">
        ลด Polymerization Shrinkage Stress ด้วยเทคนิค:
      </text>
      <text x="38" y="237" fontSize="9.4" fill="var(--text)">
        • Oblique Incremental Layering (หนา ≤ 2 mm ทีละชั้น!)
      </text>
      <text x="38" y="255" fontSize="9.4" fill="var(--text)">
        • สัมผัสผนังน้อยด้านต่อครั้ง ➔ ลด C-Factor ต่อก้อนวัสดุ
      </text>
      <text x="38" y="273" fontSize="9.1" fill="var(--text-sub)">
        • Bulk-Fill (4–5 mm): ความใสแสงสูง + Low-Stress
      </text>
      <text x="38" y="293" fontSize="9.2" fontWeight="800" fill="#d97706">
        • Camphorquinone ดูดกลืนแสงสีฟ้า ~468–470 nm
      </text>
      <text x="38" y="313" fontSize="9" fill="var(--text-muted)">
        (C-Factor สูงทำให้ Cuspal Deflection / ปวดหลังอุด)
      </text>

      {/* Right: Adhesive Systems */}
      <rect x="386" y="14" width="360" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="398" y="24" width="336" height="24" rx="6" fill="#059669" />
      <text x="566" y="40" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
        Adhesive Systems: Hybrid Layer &amp; 10-MDP
      </text>

      <rect x="400" y="60" width="332" height="106" rx="9" fill="#0284c7" fillOpacity="0.09" stroke="#0284c7" strokeOpacity="0.4" />
      <text x="412" y="81" fontSize="10.2" fontWeight="800" fill="#0284c7">
        1. Etch-and-Rinse (Total-Etch: 3-Step / 2-Step)
      </text>
      <text x="412" y="100" fontSize="9.2" fill="var(--text)">
        • 37% H3PO4 กัด Enamel 15–30s &amp; Dentin 15s ➔ ล้าง
      </text>
      <text x="412" y="118" fontSize="9.1" fill="var(--text-sub)">
        • ล้าง Smear Layer หมด ➔ เปิด Tubules (เสียวฟันง่าย)
      </text>
      <text x="412" y="137" fontSize="9.1" fontWeight="800" fill="#e11d48">
        • ต้อง Moist Bonding! เป่าแห้งจัด ➔ Collagen Collapse
      </text>
      <text x="412" y="154" fontSize="9" fill="var(--text-muted)">
        • ยึดด้วย Resin Tags + Hybrid Layer (Nakabayashi)
      </text>

      <rect x="400" y="176" width="332" height="104" rx="9" fill="#059669" fillOpacity="0.09" stroke="#10b981" strokeOpacity="0.4" />
      <text x="412" y="197" fontSize="10.2" fontWeight="800" fill="#059669">
        2. Self-Etch (2-Step Mild) &amp; Universal
      </text>
      <text x="412" y="216" fontSize="9.2" fill="var(--text)">
        • ไม่ล้าง Smear Layer (Modified ➔ เสียวฟันน้อยกว่า)
      </text>
      <text x="412" y="234" fontSize="9.2" fontWeight="800" fill="#059669">
        • 10-MDP จับเคมีกับ Ca2+ ใน HA (และ Zirconia)
      </text>
      <text x="412" y="253" fontSize="9.1" fill="var(--text-sub)">
        • Enamel อ่อนแอกว่า ➔ ทำ Selective Enamel Etch
      </text>
      <text x="412" y="270" fontSize="9" fill="var(--text-muted)">
        (2-Step Self-Etch มีชั้น Hydrophobic Resin ทนน้ำดีมาก)
      </text>

      <rect x="400" y="290" width="332" height="48" rx="9" fill="#d97706" fillOpacity="0.1" stroke="#d97706" strokeOpacity="0.4" />
      <text x="412" y="310" fontSize="9.1" fontWeight="800" fill="#d97706">
        ⚠️ RDT &lt; 0.5 mm: ใช้ Bioactive Liner (MTA / Biodentine)
      </text>
      <text x="412" y="327" fontSize="9" fill="var(--text-sub)">
        • MMPs ย่อย Collagen ➔ 2% CHX ช่วยยับยั้ง MMPs
      </text>
    </svg>
  );
}

function OralmedVesiculobullousDifSvg({ title }) {
  const cols = [
    {
      x: 16,
      badge: '1. Pemphigus Vulgaris',
      color: '#e11d48',
      splitY: 98,
      splitLabel: 'Intraepithelial (Suprabasal)',
      histo: 'Acantholysis + Tzanck + Tombstone',
      dif: 'Fish-net (Intercellular) IgG',
      targetAg: 'Desmoglein 3 (Desmosome)',
      trap: 'Nikolsky (+) | Systemic Steroid',
    },
    {
      x: 262,
      badge: '2. MMP (Pemphigoid)',
      color: '#0284c7',
      splitY: 132,
      splitLabel: 'Subepithelial Split (ใต้ Basal)',
      histo: 'แยกทั้งชั้น Epithelium ออกจาก CT',
      dif: 'Linear Band (IgG & C3) @ BMZ',
      targetAg: 'BP180 / Laminin-332',
      trap: 'ระวัง Symblepharon (แผลตาบอด!)',
    },
    {
      x: 508,
      badge: '3. Oral Lichen Planus',
      color: '#059669',
      splitY: 132,
      splitLabel: 'ไม่มี Split (Degeneration)',
      histo: 'Saw-tooth + Band T-cell + Civatte',
      dif: 'Shaggy Fibrinogen @ BMZ',
      targetAg: 'CD8+ T-cell ต่อ Basal Cells',
      trap: 'Wickham Striae | Topical Steroid',
    },
  ];

  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {cols.map((c) => {
        const cx = c.x + 118;
        return (
          <g key={c.badge}>
            <rect x={c.x} y="12" width="236" height="340" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
            <rect x={c.x + 10} y="22" width="216" height="24" rx="6" fill={c.color} />
            <text x={cx} y="38" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#ffffff">
              {c.badge}
            </text>

            {/* Histology Layers Graphic */}
            <rect x={c.x + 22} y="56" width="192" height="62" rx="4" fill="#fbbf24" fillOpacity="0.18" stroke="#d97706" strokeWidth="1" />
            <text x={cx} y="74" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#d97706">
              Stratified Squamous Epithelium
            </text>
            {/* Basal Layer */}
            <rect x={c.x + 22} y="118" width="192" height="14" fill="#6366f1" fillOpacity="0.22" stroke="#6366f1" strokeWidth="1" />
            <text x={cx} y="128" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6366f1">
              Basal Cell Layer + BMZ
            </text>
            {/* Connective Tissue */}
            <rect x={c.x + 22} y="132" width="192" height="38" rx="4" fill="#f43f5e" fillOpacity="0.12" stroke="#e11d48" strokeOpacity="0.4" />
            <text x={cx} y="155" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="var(--text-muted)">
              Lamina Propria (CT)
            </text>

            {/* Split Highlight Line */}
            {c.badge.startsWith('1') && (
              <line x1={c.x + 20} y1="115" x2={c.x + 216} y2="115" stroke="#e11d48" strokeWidth="3.5" strokeDasharray="6 3" />
            )}
            {c.badge.startsWith('2') && (
              <line x1={c.x + 20} y1="132" x2={c.x + 216} y2="132" stroke="#0284c7" strokeWidth="3.5" strokeDasharray="6 3" />
            )}

            {/* Key Findings */}
            <text x={cx} y="190" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={c.color}>
              {c.splitLabel}
            </text>

            <rect x={c.x + 12} y="200" width="212" height="140" rx="8" fill={c.color} fillOpacity="0.08" stroke={c.color} strokeOpacity="0.35" />
            <text x={cx} y="218" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--text-muted)">
              Histopathology:
            </text>
            <text x={cx} y="233" textAnchor="middle" fontSize="9.2" fill="var(--text)">
              {c.histo}
            </text>

            <text x={cx} y="253" textAnchor="middle" fontSize="9" fontWeight="800" fill={c.color}>
              DIF (Direct Immunofluorescence):
            </text>
            <text x={cx} y="268" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={c.color}>
              {c.dif}
            </text>
            <text x={cx} y="285" textAnchor="middle" fontSize="8.8" fill="var(--text-sub)">
              Target: {c.targetAg}
            </text>

            <text x={cx} y="310" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="var(--text)">
              ★ {c.trap}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function OralmedOpgErrorsSvg({ title }) {
  const errors = [
    {
      x: 16,
      y: 14,
      title: '1. ยื่นหน้าเกิน Focal Trough (Too Far Forward)',
      color: '#e11d48',
      curve: 'M 105 94 Q 192 84 279 94',
      teethType: 'narrow',
      clue1: '• ฟันหน้าบน-ล่างดูแคบ ผอม และเบลอ',
      clue2: '• Premolar ซ้อนทับ + เงา Spine ซ้อนด้านข้าง',
    },
    {
      x: 386,
      y: 14,
      title: '2. ถอยหลังเกิน Focal Trough (Too Far Back)',
      color: '#d97706',
      curve: 'M 475 94 Q 562 84 649 94',
      teethType: 'wide',
      clue1: '• ฟันหน้าบน-ล่างดูอ้วน กว้าง และเบลอ',
      clue2: '• Condyle หลุดออกด้านข้าง + Ghost Ramus',
    },
    {
      x: 16,
      y: 190,
      title: '3. ก้มคางมากเกินไป (Chin Tipped Too Low)',
      color: '#0284c7',
      curve: 'M 102 252 Q 192 290 282 252',
      teethType: 'vsmile',
      clue1: '• แนวสบโค้งลึกผิดปกติ (Exaggerated V-Smile)',
      clue2: '• ปลายรากฟันหน้าล่างตัดขาด + Condyle ชิดขอบบน',
    },
    {
      x: 386,
      y: 190,
      title: '4. เงยคางมากเกินไป (Chin Tipped Too High)',
      color: '#059669',
      curve: 'M 472 282 Q 562 248 652 282',
      teethType: 'reverse',
      clue1: '• แนวสบแบนหรือโค้งคว่ำ (Flat / Reverse Smile)',
      clue2: '• Hard Palate ทาบซ้อนทับปลายรากฟันหน้าบน!',
    },
  ];

  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {errors.map((e) => {
        const cx = e.x + 179;
        return (
          <g key={e.title}>
            <rect x={e.x} y={e.y} width="358" height="162" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
            <rect x={e.x + 10} y={e.y + 10} width="338" height="24" rx="6" fill={e.color} />
            <text x={cx} y={e.y + 26} textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#ffffff">
              {e.title}
            </text>

            {/* Dark Film Window */}
            <rect x={e.x + 18} y={e.y + 42} width="322" height="68" rx="8" fill="#090d16" stroke="var(--border)" />
            <path d={e.curve} fill="none" stroke={e.color} strokeWidth="2.6" />

            {/* Tooth Width Visual */}
            {e.teethType === 'narrow' && (
              <g fill="#e2e8f0" fillOpacity="0.82">
                {[0, 1, 2, 3].map((i) => (
                  <rect key={i} x={cx - 12 + i * 7} y={e.y + 68} width="4" height="20" rx="1.5" />
                ))}
              </g>
            )}
            {e.teethType === 'wide' && (
              <g fill="#e2e8f0" fillOpacity="0.82">
                {[0, 1, 2, 3].map((i) => (
                  <rect key={i} x={cx - 46 + i * 24} y={e.y + 68} width="18" height="20" rx="3" />
                ))}
              </g>
            )}
            {e.teethType === 'vsmile' && (
              <text x={cx} y={e.y + 72} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#38bdf8">
                V-Shaped Occlusal Plane (ยิ้มเว้าลึก)
              </text>
            )}
            {e.teethType === 'reverse' && (
              <g>
                <line x1={e.x + 68} y1={e.y + 64} x2={e.x + 290} y2={e.y + 64} stroke="#cbd5e1" strokeWidth="3" strokeOpacity="0.6" />
                <text x={cx} y={e.y + 56} textAnchor="middle" fontSize="9" fontWeight="800" fill="#34d399">
                  Hard Palate Shadow ทับปลายรากบน!
                </text>
              </g>
            )}

            <text x={e.x + 20} y={e.y + 129} fontSize="9.6" fontWeight="700" fill="var(--text)">
              {e.clue1}
            </text>
            <text x={e.x + 20} y={e.y + 147} fontSize="9.5" fill="var(--text-sub)">
              {e.clue2}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function ProsFinishLinesPonticsSvg({ title }) {
  const margins = [
    { x: 26, name: 'Feather-Edge', sub: 'Metal-only (อนุรักษ์ฟัน)', color: '#64748b', d: 'M 48 64 L 48 118 L 62 128 L 62 150' },
    { x: 112, name: 'Chamfer (0.5)', sub: 'Full Cast / PFM Lingual', color: '#0284c7', d: 'M 134 64 L 134 114 Q 134 128 150 128 L 150 150' },
    { x: 198, name: 'Heavy Chamfer', sub: 'Zirconia / E.max (1.0)', color: '#059669', d: 'M 220 64 L 220 112 Q 220 128 242 128 L 242 150' },
    { x: 284, name: 'Radial Shoulder', sub: 'All-Ceramic (1.0–1.5)', color: '#6366f1', d: 'M 306 64 L 306 122 Q 306 128 312 128 L 328 128 L 328 150' },
  ];

  const pontics = [
    { x: 398, name: 'Modified Ridge Lap', verdict: '✓ Esthetic Standard', color: '#059669', desc: 'แตะด้าน Buccal นิดเดียว ทำความสะอาดง่าย' },
    { x: 484, name: 'Ovate Pontic', verdict: '✓ ดีสุดในเบ้าถอน', color: '#0284c7', desc: 'งอกออกจากเหงือกสวย ต้องการสันหนา' },
    { x: 570, name: 'Sanitary / Hygienic', verdict: '✓ ฟันหลังล่าง', color: '#d97706', desc: 'ไม่แตะเหงือก (ห่าง ≥ 2–3 mm) ล้างง่ายสุด' },
    { x: 656, name: 'Saddle / Full Lap', verdict: '✕ ห้ามใช้เด็ดขาด!', color: '#e11d48', desc: 'คลุมทั้ง B-L ขัดไหมไม่ได้ ➔ เหงือกอักเสบ!' },
  ];

  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left Box: Finish Line Margins */}
      <rect x="14" y="14" width="356" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="26" y="24" width="332" height="24" rx="6" fill="#0284c7" />
      <text x="192" y="40" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
        Finish Line Cross-Sections &amp; การจับคู่วัสดุครอบฟัน
      </text>

      {margins.map((m) => (
        <g key={m.name}>
          <rect x={m.x} y="58" width="80" height="156" rx="8" fill="var(--surface-subtle)" stroke={m.color} strokeOpacity="0.4" />
          <path d={m.d} fill="none" stroke={m.color} strokeWidth="3.2" strokeLinecap="round" />
          <text x={m.x + 40} y="172" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={m.color}>
            {m.name}
          </text>
          <text x={m.x + 40} y="190" textAnchor="middle" fontSize="7.8" fill="var(--text-sub)">
            {m.sub}
          </text>
        </g>
      ))}

      <rect x="26" y="226" width="332" height="112" rx="9" fill="#0284c7" fillOpacity="0.09" stroke="#0284c7" strokeOpacity="0.38" />
      <text x="38" y="247" fontSize="10.2" fontWeight="800" fill="#0284c7">
        เกณฑ์กรอแต่งฟันหลัก (Tooth Preparation Rules):
      </text>
      <text x="38" y="266" fontSize="9.4" fill="var(--text)">
        • Total Occlusal Convergence (TOC): Ideal 6° (คลินิก 10°–20°)
      </text>
      <text x="38" y="284" fontSize="9.4" fill="var(--text)">
        • Occlusal Reduction: Functional Cusp 1.5 mm (PFM 1.5–2.0 mm)
      </text>
      <text x="38" y="302" fontSize="9.4" fill="var(--text-sub)">
        • All-Ceramic: ห้ามทำมุมคมภายใน (Round Internal Line Angles)
      </text>
      <text x="38" y="320" fontSize="9.2" fill="var(--text-muted)">
        • ฟันหลักเตี้ย/บาน ➔ เพิ่ม Proximal Groove ต้าน Rotation/Resistance
      </text>

      {/* Right Box: Pontic Cross-Sections */}
      <rect x="386" y="14" width="360" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="398" y="24" width="336" height="24" rx="6" fill="#059669" />
      <text x="566" y="40" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#ffffff">
        Pontic Designs (ตัดขวาง B-L เทียบสันเหงือก) &amp; Ante’s Law
      </text>

      {pontics.map((p, idx) => (
        <g key={p.name}>
          <rect x={p.x} y="58" width="80" height="156" rx="8" fill="var(--surface-subtle)" stroke={p.color} strokeOpacity="0.4" />
          {/* Tissue Ridge Arc */}
          <path d={`M ${p.x + 8} 138 Q ${p.x + 40} 118 ${p.x + 72} 138`} fill="#f43f5e" fillOpacity="0.22" stroke="#e11d48" strokeWidth="1.4" />
          {/* Pontic Shape */}
          {idx === 0 && <path d={`M ${p.x + 20} 76 L ${p.x + 60} 76 L ${p.x + 56} 120 Q ${p.x + 36} 112 ${p.x + 22} 126 Z`} fill="#059669" fillOpacity="0.35" stroke="#059669" strokeWidth="1.6" />}
          {idx === 1 && <ellipse cx={p.x + 40} cy="104" rx="18" ry="26" fill="#0284c7" fillOpacity="0.35" stroke="#0284c7" strokeWidth="1.6" />}
          {idx === 2 && <rect x={p.x + 20} y="74" width="40" height="30" rx="8" fill="#d97706" fillOpacity="0.35" stroke="#d97706" strokeWidth="1.6" />}
          {idx === 3 && <path d={`M ${p.x + 18} 76 L ${p.x + 62} 76 L ${p.x + 66} 134 Q ${p.x + 40} 116 ${p.x + 14} 134 Z`} fill="#e11d48" fillOpacity="0.35" stroke="#e11d48" strokeWidth="1.6" />}

          <text x={p.x + 40} y="156" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="var(--text)">
            {p.name}
          </text>
          <text x={p.x + 40} y="172" textAnchor="middle" fontSize="8.2" fontWeight="800" fill={p.color}>
            {p.verdict}
          </text>
          <text x={p.x + 40} y="192" textAnchor="middle" fontSize="7.3" fill="var(--text-sub)">
            {p.desc.slice(0, 22)}
          </text>
          <text x={p.x + 40} y="204" textAnchor="middle" fontSize="7.3" fill="var(--text-sub)">
            {p.desc.slice(22)}
          </text>
        </g>
      ))}

      <rect x="398" y="226" width="336" height="112" rx="9" fill="#059669" fillOpacity="0.09" stroke="#10b981" strokeOpacity="0.38" />
      <text x="410" y="247" fontSize="10.2" fontWeight="800" fill="#059669">
        เกณฑ์ประเมินฟันหลักสะพานฟัน (Bridge Abutments):
      </text>
      <text x="410" y="266" fontSize="9.4" fontWeight="700" fill="var(--text)">
        • Ante’s Law: พื้นที่ PDL รวมของ Abutments ≥ พื้นที่รากของ Pontics
      </text>
      <text x="410" y="284" fontSize="9.4" fill="var(--text)">
        • Crown-to-Root Ratio: Ideal 1:2 | Acceptable ขั้นต่ำ 1:1
      </text>
      <text x="410" y="302" fontSize="9" fill="var(--text-sub)">
        • Pier Abutment: ใช้ Non-Rigid Connector @ Distal Retainer
      </text>
      <text x="410" y="320" fontSize="9" fill="var(--text-muted)">
        • Zirconia 3Y-TZP: พ่น Al2O3 + 10-MDP (ห้ามกัด HF!)
      </text>
    </svg>
  );
}

export default function LectureSvgDiagramPart3({ diagramKey, title = 'Textbook Diagram' }) {
  switch (diagramKey) {
    case 'tmd-disc-displacement':
      return <TmdDiscDisplacementSvg title={title} />;
    case 'perio-socransky-gracey':
      return <PerioSocranskyGraceySvg title={title} />;
    case 'pedia-trauma-pulp-therapy':
      return <PediaTraumaPulpSvg title={title} />;
    case 'omfs-anesthesia-exodontia':
      return <OmfsAnesthesiaExodontiaSvg title={title} />;
    case 'operative-cfactor-adhesive':
      return <OperativeCfactorAdhesiveSvg title={title} />;
    case 'oralmed-vesiculobullous-dif':
      return <OralmedVesiculobullousDifSvg title={title} />;
    case 'oralmed-opg-positioning-errors':
      return <OralmedOpgErrorsSvg title={title} />;
    case 'pros-finish-lines-pontics':
      return <ProsFinishLinesPonticsSvg title={title} />;
    default:
      return <LectureSvgDiagramPart4 diagramKey={diagramKey} title={title} />;
  }
}
