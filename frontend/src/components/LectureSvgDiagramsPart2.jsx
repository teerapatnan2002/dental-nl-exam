import React from 'react';

const svgBaseStyle = {
  display: 'block',
  width: '100%',
  height: 'auto',
  maxWidth: '100%',
  fontFamily: 'inherit',
};

function OrthoCephLandmarksSvg({ title }) {
  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left Lateral Craniofacial Diagram */}
      <rect x="16" y="14" width="424" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="228" y="36" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text-muted)">
        Lateral Cephalometric Landmarks &amp; Reference Planes
      </text>

      {/* Subtle Cranial Outline */}
      <path
        d="M 118 112 Q 165 62 276 74 Q 320 96 312 146 L 332 162 L 320 198 L 328 214 L 316 250 L 296 296 L 236 286 L 154 246 L 136 184 Z"
        fill="var(--surface-subtle)"
        stroke="var(--border)"
        strokeWidth="1.5"
      />

      {/* Planes */}
      {/* SN Plane */}
      <line x1="168" y1="112" x2="314" y2="104" stroke="#0284c7" strokeWidth="2.4" />
      <text x="242" y="97" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0284c7">
        S–N Plane
      </text>

      {/* Frankfort Horizontal Po-Or */}
      <line x1="126" y1="142" x2="296" y2="142" stroke="#10b981" strokeWidth="2.2" strokeDasharray="6 3" />
      <text x="212" y="135" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#059669">
        Frankfort Horizontal (Po–Or)
      </text>

      {/* NA and NB Lines */}
      <line x1="314" y1="104" x2="322" y2="202" stroke="#d97706" strokeWidth="2" />
      <line x1="314" y1="104" x2="306" y2="254" stroke="#e11d48" strokeWidth="2" />

      {/* Mandibular Plane Go-Me */}
      <line x1="148" y1="244" x2="296" y2="296" stroke="#6366f1" strokeWidth="2.4" />
      <text x="202" y="294" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6366f1">
        Mandibular Plane (Go–Me)
      </text>

      {/* Points */}
      <circle cx="168" cy="112" r="5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.4" />
      <text x="156" y="108" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#0284c7">
        S (Sella)
      </text>

      <circle cx="314" cy="104" r="5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.4" />
      <text x="324" y="106" fontSize="10.5" fontWeight="800" fill="#0284c7">
        N (Nasion)
      </text>

      <circle cx="126" cy="142" r="4.5" fill="#059669" />
      <text x="116" y="146" textAnchor="end" fontSize="10" fontWeight="800" fill="#059669">
        Po
      </text>

      <circle cx="296" cy="142" r="4.5" fill="#059669" />
      <text x="306" y="144" fontSize="10" fontWeight="800" fill="#059669">
        Or
      </text>

      <circle cx="322" cy="202" r="5" fill="#d97706" stroke="#ffffff" strokeWidth="1.4" />
      <text x="332" y="205" fontSize="10.5" fontWeight="800" fill="#d97706">
        Point A (Max)
      </text>

      <circle cx="306" cy="254" r="5" fill="#e11d48" stroke="#ffffff" strokeWidth="1.4" />
      <text x="316" y="257" fontSize="10.5" fontWeight="800" fill="#e11d48">
        Point B (Mand)
      </text>

      <circle cx="148" cy="244" r="4.5" fill="#6366f1" />
      <text x="138" y="248" textAnchor="end" fontSize="10" fontWeight="800" fill="#6366f1">
        Go
      </text>

      <circle cx="296" cy="296" r="4.5" fill="#6366f1" />
      <text x="304" y="309" fontSize="10" fontWeight="800" fill="#6366f1">
        Me / Gn
      </text>

      {/* Right Norms Cards */}
      <rect x="454" y="14" width="290" height="106" rx="12" fill="#0284c7" fillOpacity="0.1" stroke="#0284c7" strokeOpacity="0.45" />
      <text x="470" y="38" fontSize="12" fontWeight="800" fill="#0284c7">
        1. Sagittal Skeletal (Steiner Norms)
      </text>
      <text x="470" y="59" fontSize="11" fontWeight="700" fill="var(--text)">
        • SNA = 82° ± 2° (ตำแหน่ง Maxilla เทียบฐานกะโหลก)
      </text>
      <text x="470" y="79" fontSize="11" fontWeight="700" fill="var(--text)">
        • SNB = 80° ± 2° (ตำแหน่ง Mandible)
      </text>
      <text x="470" y="99" fontSize="11" fontWeight="800" fill="#d97706">
        • ANB = 2° ± 2° (0°–4° Class I | &gt;4° II | &lt;0° III)
      </text>

      <rect x="454" y="130" width="290" height="102" rx="12" fill="#6366f1" fillOpacity="0.1" stroke="#6366f1" strokeOpacity="0.45" />
      <text x="470" y="154" fontSize="12" fontWeight="800" fill="#6366f1">
        2. Vertical Skeletal Divergence
      </text>
      <text x="470" y="175" fontSize="11" fontWeight="700" fill="var(--text)">
        • SN–MP ≈ 32° | FMA (FH–MP) ≈ 25°
      </text>
      <text x="470" y="195" fontSize="10.5" fill="var(--text-sub)">
        • สูงกว่าปกติ = Hyperdivergent (หน้ายาว / Open bite)
      </text>
      <text x="470" y="214" fontSize="10.5" fill="var(--text-sub)">
        • ต่ำกว่าปกติ = Hypodivergent (หน้าสั้น / Deep bite)
      </text>

      <rect x="454" y="242" width="290" height="109" rx="12" fill="#059669" fillOpacity="0.1" stroke="#10b981" strokeOpacity="0.45" />
      <text x="470" y="266" fontSize="12" fontWeight="800" fill="#059669">
        3. Dental Inclination &amp; Wits Trap
      </text>
      <text x="470" y="287" fontSize="10.8" fontWeight="700" fill="var(--text)">
        • U1–SN ≈ 104° | U1–NA (22° / 4 mm)
      </text>
      <text x="470" y="306" fontSize="10.8" fontWeight="700" fill="var(--text)">
        • L1–NB (25° / 4 mm) | IMPA ≈ 90°
      </text>
      <text x="470" y="326" fontSize="10.2" fill="var(--text-sub)">
        • ใช้ Wits Appraisal เมื่อ SN เอียงหรือ Nasion ยื่นผิดปกติ
      </text>
    </svg>
  );
}

function OrthoScammonGrowthSvg({ title }) {
  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left Plot Box: x 66..446 (0..20y), y 32..300 (200%..0%) */}
      <rect x="66" y="28" width="380" height="274" rx="8" fill="var(--surface-card)" stroke="var(--border)" />

      {/* 100% Adult Reference Line */}
      <line x1="66" y1="165" x2="446" y2="165" stroke="var(--text-muted)" strokeDasharray="5 4" />
      <text x="60" y="169" textAnchor="end" fontSize="10.5" fontWeight="800" fill="var(--text)">
        100%
      </text>
      <text x="60" y="54" textAnchor="end" fontSize="10.5" fontWeight="700" fill="var(--text-muted)">
        200%
      </text>
      <text x="60" y="298" textAnchor="end" fontSize="10.5" fontWeight="700" fill="var(--text-muted)">
        0%
      </text>
      <text x="20" y="170" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-sub)" transform="rotate(-90 20 170)">
        % of Adult Size
      </text>

      {/* X Axis Ticks */}
      {[
        { x: 66, label: '0' },
        { x: 142, label: '4' },
        { x: 218, label: '8' },
        { x: 294, label: '12' },
        { x: 370, label: '16' },
        { x: 446, label: '20 ปี' },
      ].map((t) => (
        <text key={t.label} x={t.x} y="320" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-muted)">
          {t.label}
        </text>
      ))}
      <text x="256" y="342" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-sub)">
        Scammon’s Growth Curves (อายุแรกเกิด ➔ 20 ปี)
      </text>

      {/* Curves */}
      {/* 1. Lymphoid (peaks ~190% around age 10-12 -> x~275, y~46, drops toward 100% y~165) */}
      <path
        d="M 66 300 C 125 170, 210 42, 275 44 C 335 46, 390 120, 446 165"
        fill="none"
        stroke="#e11d48"
        strokeWidth="3"
      />
      <text x="282" y="64" fontSize="10.5" fontWeight="800" fill="#e11d48">
        Lymphoid (~190% @ 10–12y)
      </text>

      {/* 2. Neural (~90% by age 6-7 -> x~190, y~178, reaches 100%) */}
      <path
        d="M 66 300 C 92 218, 140 180, 195 174 C 265 168, 360 166, 446 165"
        fill="none"
        stroke="#0284c7"
        strokeWidth="3"
      />
      <text x="155" y="160" fontSize="10.5" fontWeight="800" fill="#0284c7">
        Neural (Cranial Vault)
      </text>

      {/* 3. General / Somatic (Mandible follows S-curve) */}
      <path
        d="M 66 300 C 110 258, 185 236, 260 226 C 322 216, 365 180, 446 165"
        fill="none"
        stroke="#059669"
        strokeWidth="3"
      />
      <text x="242" y="216" fontSize="10.5" fontWeight="800" fill="#059669">
        General / Somatic (Mandible)
      </text>

      {/* 4. Genital (flat until ~12y x~294, then sharp rise) */}
      <path
        d="M 66 300 C 170 296, 250 294, 294 288 C 350 278, 398 220, 446 165"
        fill="none"
        stroke="#d97706"
        strokeWidth="3"
        strokeDasharray="6 4"
      />
      <text x="355" y="286" fontSize="10.5" fontWeight="800" fill="#d97706">
        Genital
      </text>

      {/* Right High-Yield Notes */}
      <rect x="462" y="28" width="282" height="106" rx="12" fill="#0284c7" fillOpacity="0.1" stroke="#0284c7" strokeOpacity="0.45" />
      <text x="478" y="51" fontSize="12" fontWeight="800" fill="#0284c7">
        Maxilla vs Mandible ตามกราฟ
      </text>
      <text x="478" y="72" fontSize="10.8" fill="var(--text-sub)">
        • Cranial Vault = Neural (โตเกือบเต็ม 90% @ 6–7 ปี)
      </text>
      <text x="478" y="92" fontSize="10.8" fill="var(--text-sub)">
        • Maxilla = Intermediate (Neural + General)
      </text>
      <text x="478" y="112" fontSize="10.8" fontWeight="800" fill="#059669">
        • Mandible = General (พุ่งช่วง Pubertal Spurt!)
      </text>

      <rect x="462" y="144" width="282" height="104" rx="12" fill="#6366f1" fillOpacity="0.1" stroke="#6366f1" strokeOpacity="0.45" />
      <text x="478" y="167" fontSize="12" fontWeight="800" fill="#6366f1">
        ลำดับการหยุดเจริญ &amp; Synchondrosis
      </text>
      <text x="478" y="188" fontSize="11" fontWeight="800" fill="var(--text)">
        • หยุดโตตามลำดับ: Transverse ➔ AP ➔ Vertical
      </text>
      <text x="478" y="208" fontSize="10.5" fill="var(--text-sub)">
        • Spheno-occipital Synchondrosis ปิดช้าสุด (~15–20 ปี)
      </text>
      <text x="478" y="227" fontSize="10.5" fill="var(--text-sub)">
        • รักษา Class II Growth Mod ทำก่อน Peak Spurt!
      </text>

      <rect x="462" y="258" width="282" height="88" rx="12" fill="#e11d48" fillOpacity="0.1" stroke="#f43f5e" strokeOpacity="0.45" />
      <text x="478" y="281" fontSize="11.5" fontWeight="800" fill="#e11d48">
        หลุมพรางข้อสอบ Lymphoid Curve
      </text>
      <text x="478" y="301" fontSize="10.5" fill="var(--text-sub)">
        • Adenoids / Tonsils โตสูงสุด ~190–200% ตอนอายุ 10–12 ปี
      </text>
      <text x="478" y="320" fontSize="10.5" fill="var(--text-sub)">
        แล้วค่อยฝ่อลงเอง (Involution) หลังเข้าสู่วัยรุ่น
      </text>
    </svg>
  );
}

function ProsKennedyRpiSvg({ title }) {
  const classes = [
    { x: 24, y: 42, code: 'Class I', desc: 'Bilateral Free-End', missing: 'L+R Post' },
    { x: 196, y: 42, code: 'Class II', desc: 'Unilateral Free-End', missing: 'R Post' },
    { x: 24, y: 174, code: 'Class III', desc: 'Tooth-Bounded', missing: 'Bound' },
    { x: 196, y: 174, code: 'Class IV', desc: 'ข้าม Midline (No Mod!)', missing: 'Ant' },
  ];

  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left Box: Kennedy 4 Classes */}
      <rect x="14" y="12" width="356" height="340" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="192" y="33" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)">
        Kennedy Classification (Applegate: ดูซี่หลังสุดเสมอ!)
      </text>

      {classes.map((c) => (
        <g key={c.code}>
          <rect x={c.x} y={c.y} width="162" height="122" rx="10" fill="var(--surface-subtle)" stroke="var(--border)" />
          <text x={c.x + 81} y={c.y + 19} textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">
            {c.code}
          </text>
          <text x={c.x + 81} y={c.y + 34} textAnchor="middle" fontSize="9.8" fontWeight="700" fill="var(--text-sub)">
            {c.desc}
          </text>
          {/* U-arch schematic */}
          <path
            d={`M ${c.x + 42} ${c.y + 106} L ${c.x + 46} ${c.y + 62} Q ${c.x + 81} ${c.y + 42} ${c.x + 116} ${c.y + 62} L ${c.x + 120} ${c.y + 106}`}
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="2"
          />
          {/* Present vs Missing highlights */}
          {c.missing === 'L+R Post' && (
            <>
              <rect x={c.x + 36} y={c.y + 78} width="14" height="28" rx="4" fill="#e11d48" fillOpacity="0.28" stroke="#e11d48" strokeDasharray="3 2" />
              <rect x={c.x + 112} y={c.y + 78} width="14" height="28" rx="4" fill="#e11d48" fillOpacity="0.28" stroke="#e11d48" strokeDasharray="3 2" />
            </>
          )}
          {c.missing === 'R Post' && (
            <rect x={c.x + 36} y={c.y + 78} width="14" height="28" rx="4" fill="#e11d48" fillOpacity="0.28" stroke="#e11d48" strokeDasharray="3 2" />
          )}
          {c.missing === 'Bound' && (
            <>
              <rect x={c.x + 38} y={c.y + 70} width="13" height="22" rx="4" fill="#059669" fillOpacity="0.28" stroke="#059669" strokeDasharray="3 2" />
              <circle cx={c.x + 44} cy={c.y + 100} r="5" fill="#0284c7" />
            </>
          )}
          {c.missing === 'Ant' && (
            <rect x={c.x + 62} y={c.y + 44} width="38" height="14" rx="4" fill="#d97706" fillOpacity="0.3" stroke="#d97706" strokeDasharray="3 2" />
          )}
        </g>
      ))}
      <text x="192" y="330" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#e11d48">
        * ฟันซี่ 8 ที่ไม่ทดแทนไม่ต้องนับ — ถ้าฟันซี่ 7 จะทดแทนจึงกำหนด Class
      </text>

      {/* Right Box: RPI System & Lingual Bar vs Plate */}
      <rect x="384" y="12" width="362" height="218" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="396" y="22" width="338" height="24" rx="6" fill="#0284c7" />
      <text x="565" y="38" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#ffffff">
        RPI System (ลด Torque บน Abutment ฟันหลัก Class I/II)
      </text>

      {/* Premolar Abutment & Free-end Saddles */}
      <path d="M 455 82 Q 485 68 515 82 L 518 148 L 452 148 Z" fill="#fbbf24" fillOpacity="0.25" stroke="#d97706" strokeWidth="1.6" />
      <rect x="520" y="114" width="128" height="36" rx="6" fill="#e11d48" fillOpacity="0.16" stroke="#e11d48" strokeWidth="1.4" />
      <text x="584" y="136" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#e11d48">
        Distal Extension Base (กดลง)
      </text>

      {/* R: Mesial Rest */}
      <circle cx="462" cy="79" r="6" fill="#059669" />
      <text x="448" y="64" textAnchor="end" fontSize="10.2" fontWeight="800" fill="#059669">
        R: Mesial Rest
      </text>
      <text x="448" y="77" textAnchor="end" fontSize="9.3" fill="var(--text-sub)">
        (จุดหมุน Fulcrum)
      </text>

      {/* P: Distal Proximal Plate */}
      <rect x="515" y="84" width="6" height="44" rx="2" fill="#6366f1" />
      <text x="530" y="95" fontSize="10.2" fontWeight="800" fill="#6366f1">
        P: Distal Proximal Plate
      </text>
      <text x="530" y="108" fontSize="9.3" fill="var(--text-sub)">
        (เลื่อนลงหลุดจาก Guide Plane)
      </text>

      {/* I: I-bar */}
      <path d="M 484 126 L 484 176 L 560 176" fill="none" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
      <circle cx="484" cy="122" r="5" fill="#0284c7" />
      <text x="484" y="196" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#0284c7">
        I: I-Bar (0.01&quot; @ Mid-B/MB Undercut ➔ Release เมื่อกดฐาน)
      </text>
      <text x="565" y="216" textAnchor="middle" fontSize="9.8" fill="var(--text-muted)">
        * ถ้าเป็น RPI มี Lingual Undercut น้อย/เนื้อเยื่อลึกลง ใช้ RPA (Akers) แทน I-bar
      </text>

      {/* Bottom Right: Major Connector 7-8mm Rule */}
      <rect x="384" y="242" width="362" height="110" rx="12" fill="#059669" fillOpacity="0.1" stroke="#10b981" strokeOpacity="0.45" />
      <text x="400" y="264" fontSize="11.5" fontWeight="800" fill="#059669">
        Major Connector ล่าง: กฎ 7–8 mm (Marginal Gingiva ➔ Floor of Mouth)
      </text>
      <text x="400" y="286" fontSize="10.8" fontWeight="700" fill="var(--text)">
        • Lingual Bar: ต้องมีพื้นที่ ≥ 7–8 mm (ห่างขอบเหงือก ≥ 3–4 mm + กว้าง ≥ 4 mm)
      </text>
      <text x="400" y="306" fontSize="10.8" fontWeight="700" fill="#d97706">
        • Lingual Plate: เลือกใช้เมื่อพื้นที่ &lt; 7–8 mm (เช่น 6 mm), Torus ใหญ่, ฟันล่างโยก
      </text>
      <text x="400" y="326" fontSize="10.2" fill="var(--text-sub)">
        • บน Maxilla: Palatal Strap กว้างสั้น vs U-shaped (เฉพาะ Torus Palatinus ยาวถึง Posterior)
      </text>
    </svg>
  );
}

function ProsImplant3dSafetySvg({ title }) {
  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left: 3D Safety Distances */}
      <rect x="14" y="14" width="436" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="26" y="24" width="412" height="24" rx="6" fill="#0284c7" />
      <text x="232" y="40" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">
        3D Safe Implant Distances (Buser &amp; Misch Guidelines)
      </text>

      {/* Bone Block */}
      <rect x="38" y="128" width="388" height="170" rx="8" fill="var(--surface-subtle)" stroke="var(--border)" />

      {/* Natural Tooth (left) */}
      <path d="M 62 76 L 98 76 L 94 128 L 86 248 L 72 248 L 66 128 Z" fill="#fbbf24" fillOpacity="0.3" stroke="#d97706" strokeWidth="1.6" />
      <text x="80" y="68" textAnchor="middle" fontSize="10" fontWeight="800" fill="#d97706">
        Natural Tooth
      </text>

      {/* Implant 1 */}
      <rect x="148" y="128" width="34" height="118" rx="4" fill="#0284c7" fillOpacity="0.72" stroke="#0284c7" strokeWidth="1.6" />
      <path d="M 152 84 L 178 84 L 182 128 L 148 128 Z" fill="#38bdf8" fillOpacity="0.3" stroke="#0284c7" strokeWidth="1.5" />

      {/* Implant 2 */}
      <rect x="268" y="128" width="34" height="118" rx="4" fill="#0284c7" fillOpacity="0.72" stroke="#0284c7" strokeWidth="1.6" />
      <path d="M 272 84 L 298 84 L 302 128 L 268 128 Z" fill="#38bdf8" fillOpacity="0.3" stroke="#0284c7" strokeWidth="1.5" />

      {/* Distance Brackets */}
      {/* Tooth-Implant >= 1.5 mm */}
      <line x1="96" y1="154" x2="146" y2="154" stroke="#059669" strokeWidth="2.5" />
      <rect x="92" y="162" width="60" height="22" rx="5" fill="#059669" />
      <text x="122" y="177" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">
        ≥ 1.5 mm
      </text>

      {/* Implant-Implant >= 3.0 mm */}
      <line x1="184" y1="154" x2="266" y2="154" stroke="#d97706" strokeWidth="2.5" />
      <rect x="194" y="162" width="62" height="22" rx="5" fill="#d97706" />
      <text x="225" y="177" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">
        ≥ 3.0 mm
      </text>

      {/* IAN Canal */}
      <rect x="44" y="274" width="376" height="18" rx="9" fill="#e11d48" fillOpacity="0.22" stroke="#e11d48" strokeWidth="1.5" />
      <text x="232" y="287" textAnchor="middle" fontSize="10" fontWeight="800" fill="#e11d48">
        Inferior Alveolar Nerve Canal (IAN)
      </text>

      {/* Safety above IAN >= 2.0 mm */}
      <line x1="285" y1="248" x2="285" y2="273" stroke="#e11d48" strokeWidth="2.5" />
      <text x="348" y="264" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#e11d48">
        Safety Zone ≥ 2.0 mm
      </text>

      {/* Buccal Bone & Platform Callout */}
      <text x="232" y="322" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--text)">
        • Buccal Plate ≥ 2.0 mm | Depth: 3–4 mm ใต้ Free Gingival Margin
      </text>
      <text x="232" y="339" textAnchor="middle" fontSize="10" fill="var(--text-muted)">
        • ข้อสอบชอบถาม: ไม่มี PDL (No Shock Absorption, ไม่มี Tactile Proprioception เท่าฟันจริง)
      </text>

      {/* Right Box: Stability Dip Chart */}
      <rect x="464" y="14" width="282" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="605" y="38" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)">
        Implant Stability Dip (สัปดาห์ที่ 2–4)
      </text>

      <rect x="486" y="54" width="242" height="154" rx="8" fill="var(--surface-subtle)" stroke="var(--border)" />
      {/* Primary stability falling */}
      <path d="M 494 84 C 540 96, 580 154, 718 190" fill="none" stroke="#d97706" strokeWidth="2.4" strokeDasharray="5 3" />
      {/* Secondary stability rising */}
      <path d="M 494 196 C 555 190, 600 112, 718 76" fill="none" stroke="#059669" strokeWidth="2.4" />
      {/* Total stability dip */}
      <path d="M 494 78 Q 570 148 718 70" fill="none" stroke="#0284c7" strokeWidth="3.2" />

      <circle cx="570" cy="116" r="5.5" fill="#e11d48" />
      <text x="572" y="144" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#e11d48">
        Stability Dip (Wk 2–4)
      </text>

      <text x="482" y="232" fontSize="10.8" fontWeight="800" fill="#d97706">
        • Primary Stability (เส้นประส้ม):
      </text>
      <text x="492" y="248" fontSize="10" fill="var(--text-sub)">
        แรงยึดเชิงกลจาก Thread + ความหนาแน่นกระดูก
      </text>

      <text x="482" y="272" fontSize="10.8" fontWeight="800" fill="#059669">
        • Secondary Stability (เส้นเขียว):
      </text>
      <text x="492" y="288" fontSize="10" fill="var(--text-sub)">
        เกิด Osseointegration (Bone Remodeling)
      </text>

      <text x="482" y="314" fontSize="10.5" fontWeight="800" fill="#0284c7">
        ★ ช่วงสัปดาห์ที่ 2–4 อ่อนแอสุด ห้ามรับแรงบดเคี้ยว!
      </text>
      <text x="482" y="334" fontSize="10" fill="var(--text-muted)">
        • Peri-implant Mucositis vs Peri-implantitis (มี Bone loss)
      </text>
    </svg>
  );
}

function OmfsLefortFracturesSvg({ title }) {
  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left: Midface Skeleton Schematic */}
      <rect x="14" y="14" width="382" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="205" y="36" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text-muted)">
        Midface Le Fort Fracture Lines (Front / Oblique View)
      </text>

      {/* Stylized Cranium & Midface */}
      <path
        d="M 110 88 Q 205 46 300 88 L 314 152 L 296 206 L 266 254 L 144 254 L 114 206 L 96 152 Z"
        fill="var(--surface-subtle)"
        stroke="var(--border)"
        strokeWidth="1.6"
      />
      {/* Orbits */}
      <ellipse cx="158" cy="130" rx="28" ry="20" fill="var(--surface-card)" stroke="var(--text-muted)" strokeWidth="1.5" />
      <ellipse cx="252" cy="130" rx="28" ry="20" fill="var(--surface-card)" stroke="var(--text-muted)" strokeWidth="1.5" />
      {/* Nasal aperture */}
      <path d="M 205 144 L 190 192 L 220 192 Z" fill="var(--surface-card)" stroke="var(--text-muted)" strokeWidth="1.4" />
      {/* Maxillary teeth line */}
      <rect x="152" y="232" width="106" height="22" rx="4" fill="#fbbf24" fillOpacity="0.3" stroke="#d97706" strokeWidth="1.4" />

      {/* Le Fort III (Purple - Craniofacial dysjunction) */}
      <path
        d="M 96 134 L 128 124 L 185 112 L 205 104 L 225 112 L 282 124 L 314 134"
        fill="none"
        stroke="#6366f1"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <rect x="266" y="72" width="76" height="22" rx="6" fill="#6366f1" />
      <text x="304" y="87" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        Le Fort III
      </text>

      {/* Le Fort II (Amber - Pyramidal) */}
      <path
        d="M 124 208 L 160 152 L 205 108 L 250 152 L 286 208"
        fill="none"
        stroke="#d97706"
        strokeWidth="3.5"
        strokeDasharray="7 3"
        strokeLinecap="round"
      />
      <rect x="44" y="168" width="76" height="22" rx="6" fill="#d97706" />
      <text x="82" y="183" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        Le Fort II
      </text>

      {/* Le Fort I (Rose - Horizontal Guerin) */}
      <path
        d="M 136 218 L 274 218"
        fill="none"
        stroke="#e11d48"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <rect x="280" y="207" width="76" height="22" rx="6" fill="#e11d48" />
      <text x="318" y="222" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        Le Fort I
      </text>

      <text x="205" y="302" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--text)">
        ★ ทุกระดับ (I, II, III) ต้องแตกผ่าน Pterygoid Plates เสมอ!
      </text>
      <text x="205" y="324" textAnchor="middle" fontSize="10" fill="var(--text-muted)">
        ตรวจคลินิก: จับ Anterior Maxilla โยกดูตำแหน่งการขยับของดั้งจมูก &amp; ขอบเบ้าตา
      </text>

      {/* Right Summary Cards */}
      <rect x="410" y="14" width="336" height="76" rx="10" fill="#e11d48" fillOpacity="0.1" stroke="#e11d48" strokeOpacity="0.45" />
      <text x="424" y="36" fontSize="11.5" fontWeight="800" fill="#e11d48">
        Le Fort I (Horizontal / Guérin / Floating Palate)
      </text>
      <text x="424" y="55" fontSize="10.5" fill="var(--text-sub)">
        • แนวแตกเหนือรากฟันบน ผ่าน Piriform aperture ➔ Maxillary sinus ➔ Pterygoid
      </text>
      <text x="424" y="73" fontSize="10.5" fontWeight="700" fill="var(--text)">
        • ขยับเฉพาะ Alveolar process &amp; Hard palate (เกิด Anterior Open Bite)
      </text>

      <rect x="410" y="100" width="336" height="76" rx="10" fill="#d97706" fillOpacity="0.1" stroke="#d97706" strokeOpacity="0.45" />
      <text x="424" y="122" fontSize="11.5" fontWeight="800" fill="#d97706">
        Le Fort II (Pyramidal Fracture)
      </text>
      <text x="424" y="141" fontSize="10.5" fill="var(--text-sub)">
        • ผ่าน Nasofrontal suture ➔ Medial &amp; Inferior orbital rim (Infraorbital n. ชา!)
      </text>
      <text x="424" y="159" fontSize="10.5" fontWeight="700" fill="var(--text)">
        • จับโยกแล้วดั้งจมูก + ขอบเบ้าตาล่างขยับตาม (ไม่ขยับ Zygoma)
      </text>

      <rect x="410" y="186" width="336" height="76" rx="10" fill="#6366f1" fillOpacity="0.1" stroke="#6366f1" strokeOpacity="0.45" />
      <text x="424" y="208" fontSize="11.5" fontWeight="800" fill="#6366f1">
        Le Fort III (Craniofacial Dysjunction)
      </text>
      <text x="424" y="227" fontSize="10.5" fill="var(--text-sub)">
        • แยกใบหน้าออกจากฐานกะโหลก: ผ่าน Nasofrontal + Lateral orbital rim + Zygomatic arch
      </text>
      <text x="424" y="245" fontSize="10.5" fontWeight="700" fill="var(--text)">
        • เสี่ยง CSF Rhinorrhea (Halo Sign!), Racoon eyes, Battle’s sign
      </text>

      <rect x="410" y="272" width="336" height="79" rx="10" fill="#059669" fillOpacity="0.1" stroke="#10b981" strokeOpacity="0.45" />
      <text x="424" y="294" fontSize="11.5" fontWeight="800" fill="#059669">
        ATLS Priority &amp; ZMC Tripod Alert
      </text>
      <text x="424" y="314" fontSize="10.5" fill="var(--text-sub)">
        • Trauma เริ่มจาก ABCDE เสมอ (Airway + C-Spine Protection ก่อนจัดกระดูก!)
      </text>
      <text x="424" y="333" fontSize="10.5" fill="var(--text-sub)">
        • ถ้าตากระตุก/มองเห็นภาพซ้อน + ชาแก้มด้านเดียว (ZMC) ➔ ห้ามสั่งน้ำมูก (SubQ Emphysema)
      </text>
    </svg>
  );
}

function PediaSpaceMaintainersSvg({ title }) {
  const items = [
    {
      x: 16,
      badge: '1. Band & Loop',
      color: '#0284c7',
      ind: 'ถอนฟันกรามน้ำนม 1 ซี่ ด้านเดียว',
      detail: 'เช่น เสีย D ก่อนกำหนด (มีฟัน 6 หรือ E ยึดด้านหลัง)',
      trap: 'ไม่คืนฟังก์ชันการบดเคี้ยว ถ้ามี Caries สูง/สูญเสียหลายซี่ไม่แนะนำ',
    },
    {
      x: 198,
      badge: '2. Distal Shoe',
      color: '#e11d48',
      ind: 'เสีย E ก่อนที่ฟัน 6 จะขึ้น!',
      detail: 'แผ่นโลหะสอดใต้เหงือกนำร่องด้าน Mesial ของซี่ 6',
      trap: 'ห้ามใช้: เสี่ยง IE, Hemophilia, ภูมิคุ้มกันบกพร่อง, เบาหวานคุมไม่ได้!',
    },
    {
      x: 380,
      badge: '3. LLHA (ล่าง 2 ข้าง)',
      color: '#059669',
      ind: 'เสียฟันหลังล่าง 2 ข้าง (มี 6 บน-ล่าง)',
      detail: 'เริ่มใช้เมื่อฟันตัดแท้ล่างขึ้นครบแล้วเท่านั้น!',
      trap: 'ถ้าฟันตัดล่างยังไม่ขึ้นจะขวางแนวการขึ้นทาง Lingual',
    },
    {
      x: 562,
      badge: '4. Nance / TPA (บน)',
      color: '#d97706',
      ind: 'เสียฟันหลังบน 2 ข้าง',
      detail: 'Nance มีปุ่ม Acrylic ที่ Anterior Palate กันซี่ 6 ล้ม',
      trap: 'TPA มักใช้คุมการหมุน/ข้ามฝั่ง ส่วน Nance ต้องระวังเนื้อเยื่อกดทับ',
    },
  ];

  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {items.map((it) => (
        <g key={it.badge}>
          <rect x={it.x} y="14" width="176" height="232" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
          <rect x={it.x + 10} y="24" width="156" height="26" rx="6" fill={it.color} />
          <text x={it.x + 88} y="41" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
            {it.badge}
          </text>

          <rect x={it.x + 10} y="58" width="156" height="44" rx="8" fill={it.color} fillOpacity="0.1" stroke={it.color} strokeOpacity="0.35" />
          <text x={it.x + 88} y="76" textAnchor="middle" fontSize="10" fontWeight="800" fill={it.color}>
            ข้อบ่งชี้หลัก:
          </text>
          <text x={it.x + 88} y="93" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="var(--text)">
            {it.ind}
          </text>

          <foreignObject x={it.x + 10} y="108" width="156" height="128">
            <div xmlns="http://www.w3.org/1999/xhtml" style={{ fontSize: '11px', lineHeight: 1.45, color: 'var(--text-sub)' }}>
              <div style={{ marginBottom: '6px' }}>{it.detail}</div>
              <div style={{ color: it.color, fontWeight: 700, fontSize: '10.5px' }}>⚠️ {it.trap}</div>
            </div>
          </foreignObject>
        </g>
      ))}

      {/* Bottom Reference Bar: Leeway Space & Primate Space */}
      <rect x="16" y="258" width="728" height="93" rx="12" fill="var(--surface-subtle)" stroke="var(--border)" />
      <rect x="30" y="272" width="234" height="65" rx="8" fill="#0284c7" fillOpacity="0.12" stroke="#0284c7" strokeOpacity="0.4" />
      <text x="147" y="293" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">
        Leeway Space of Nance (C+D+E − 3+4+5)
      </text>
      <text x="147" y="311" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text)">
        บน: 0.9 mm/ข้าง | ล่าง: 1.7 mm/ข้าง
      </text>
      <text x="147" y="327" textAnchor="middle" fontSize="9.5" fill="var(--text-muted)">
        (E-space เพียงอย่างเดียว ≈ 2.0–2.5 mm/ข้าง)
      </text>

      <rect x="276" y="272" width="218" height="65" rx="8" fill="#059669" fillOpacity="0.12" stroke="#10b981" strokeOpacity="0.4" />
      <text x="385" y="293" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">
        Primate Space (ช่องว่างฟันน้ำนม)
      </text>
      <text x="385" y="311" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text)">
        บน: Mesial ต่อ C | ล่าง: Distal ต่อ C
      </text>
      <text x="385" y="327" textAnchor="middle" fontSize="9.5" fill="var(--text-muted)">
        ช่วยปรับ Early Mesial Shift ของซี่ 6 ล่าง
      </text>

      <rect x="506" y="272" width="224" height="65" rx="8" fill="#d97706" fillOpacity="0.12" stroke="#d97706" strokeOpacity="0.4" />
      <text x="618" y="293" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d97706">
        กฎถอนฟันน้ำนมช้า/เร็ว vs Lingual Eruption
      </text>
      <text x="618" y="311" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--text)">
        ฟันหน้าบน 11/21 ➔ รอ/รักษาพื้นที่ (Ectopic?)
      </text>
      <text x="618" y="327" textAnchor="middle" fontSize="9.8" fill="var(--text-sub)">
        ฟันตัดล่างขึ้นหลัง A โยก: สังเกตอาการก่อนได้!
      </text>
    </svg>
  );
}

function PerioCairoGtrSvg({ title }) {
  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left: Cairo 2018 Recession Classification */}
      <rect x="14" y="14" width="356" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="26" y="24" width="332" height="24" rx="6" fill="#059669" />
      <text x="192" y="40" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#ffffff">
        Cairo (2018) Gingival Recession (เทียบ Interproximal CAL)
      </text>

      {[
        { y: 60, rt: 'RT1', color: '#059669', title: 'ไม่มี Interproximal CAL Loss', pred: 'Root Coverage: 100% (Predictable)' },
        { y: 130, rt: 'RT2', color: '#d97706', title: 'Interproximal CAL ≤ Buccal CAL', pred: 'Root Coverage: Partial (~จำกัด)' },
        { y: 200, rt: 'RT3', color: '#e11d48', title: 'Interproximal CAL &gt; Buccal CAL', pred: 'Root Coverage: ไม่ครบ / ทำนายไม่ได้' },
      ].map((r) => (
        <g key={r.rt}>
          <rect x="28" y={r.y} width="328" height="58" rx="9" fill={r.color} fillOpacity="0.1" stroke={r.color} strokeOpacity="0.4" />
          <rect x="38" y={r.y + 14} width="44" height="28" rx="6" fill={r.color} />
          <text x="60" y={r.y + 32} textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
            {r.rt}
          </text>
          <text x="94" y={r.y + 24} fontSize="11" fontWeight="800" fill="var(--text)">
            {r.title.replace('&gt;', '>')}
          </text>
          <text x="94" y={r.y + 43} fontSize="10.2" fontWeight="700" fill={r.color}>
            {r.pred}
          </text>
        </g>
      ))}

      <rect x="28" y="272" width="328" height="66" rx="9" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="42" y="294" fontSize="11" fontWeight="800" fill="#0284c7">
        เลือก Graft ให้ตรงข้อสอบ:
      </text>
      <text x="42" y="312" fontSize="10.2" fill="var(--text-sub)">
        • SCTG (Subepithelial Connective Tissue Graft) = Gold Standard ปิดรากฟัน
      </text>
      <text x="42" y="329" fontSize="10.2" fill="var(--text-sub)">
        • FGG (Free Gingival Graft) = เพิ่ม Keratinized Attached Gingiva (ไม่เน้นความงาม)
      </text>

      {/* Right: Intrabony Defects & GTR */}
      <rect x="386" y="14" width="360" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="398" y="24" width="336" height="24" rx="6" fill="#0284c7" />
      <text x="566" y="40" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#ffffff">
        Intrabony Defects (1–3 Walls) &amp; GTR Epithelial Exclusion
      </text>

      {/* 3-Wall, 2-Wall, 1-Wall mini icons */}
      {[
        { x: 402, walls: '3-Wall', color: '#059669', rank: 'ดีที่สุด! (GTR/EMD)' },
        { x: 514, walls: '2-Wall', color: '#d97706', rank: 'ปานกลาง (Crater)' },
        { x: 626, walls: '1-Wall', color: '#e11d48', rank: 'คาดเดายากสุด' },
      ].map((d, idx) => (
        <g key={d.walls}>
          <rect x={d.x} y="60" width="102" height="122" rx="10" fill="var(--surface-subtle)" stroke={d.color} strokeOpacity="0.45" />
          <text x={d.x + 51} y="80" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={d.color}>
            {d.walls}
          </text>
          {/* U-socket representing remaining bony walls */}
          <rect x={d.x + 31} y="92" width="40" height="44" rx="4" fill={d.color} fillOpacity="0.16" />
          <line x1={d.x + 31} y1="136" x2={d.x + 71} y2="136" stroke={d.color} strokeWidth="3.5" />
          <line x1={d.x + 31} y1="92" x2={d.x + 31} y2="136" stroke={d.color} strokeWidth="3.5" />
          {idx < 2 && <line x1={d.x + 71} y1="92" x2={d.x + 71} y2="136" stroke={d.color} strokeWidth="3.5" />}
          {idx === 0 && <line x1={d.x + 31} y1="92" x2={d.x + 71} y2="92" stroke={d.color} strokeWidth="2.5" strokeDasharray="3 2" />}
          <text x={d.x + 51} y="162" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="var(--text)">
            {d.rank}
          </text>
        </g>
      ))}

      <rect x="402" y="196" width="328" height="142" rx="10" fill="#0284c7" fillOpacity="0.08" stroke="#0284c7" strokeOpacity="0.35" />
      <text x="416" y="219" fontSize="11.5" fontWeight="800" fill="#0284c7">
        หลักการ GTR (Melcher’s Compartmentalization)
      </text>
      <text x="416" y="240" fontSize="10.4" fill="var(--text-sub)">
        • ใช้ Membrane กั้น Epithelium &amp; Gingival CT (ที่โตเร็วกว่า)
      </text>
      <text x="416" y="258" fontSize="10.4" fontWeight="800" fill="#059669">
        ➔ เปิดโอกาสให้ PDL Cells &amp; Bone Cells สร้าง New Attachment!
      </text>
      <text x="416" y="282" fontSize="10.5" fontWeight="800" fill="var(--text)">
        ชนิด Bone Graft ที่ต้องแยกให้ออก:
      </text>
      <text x="416" y="301" fontSize="10.2" fill="var(--text-sub)">
        • Autograft = Osteogenesis + Osteoinduction + Osteoconduction
      </text>
      <text x="416" y="320" fontSize="10.2" fill="var(--text-sub)">
        • DFDBA = Osteoinductive (BMPs) | FDBA &amp; Xenograft = Osteoconductive
      </text>
    </svg>
  );
}

function LawForensicDviConsentSvg({ title }) {
  return (
    <svg viewBox="0 0 760 365" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left: INTERPOL DVI & Age Estimation */}
      <rect x="14" y="14" width="356" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="26" y="24" width="332" height="24" rx="6" fill="#e11d48" />
      <text x="192" y="40" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#ffffff">
        INTERPOL DVI &amp; นิติทันตวิทยา (Forensic Age Estimation)
      </text>

      <rect x="28" y="58" width="328" height="72" rx="9" fill="#e11d48" fillOpacity="0.1" stroke="#e11d48" strokeOpacity="0.4" />
      <text x="42" y="79" fontSize="11" fontWeight="800" fill="#e11d48">
        3 Primary Identifiers (ใช้ยืนยันบุคคลเดี่ยวได้!)
      </text>
      <text x="42" y="99" fontSize="11.2" fontWeight="800" fill="var(--text)">
        1. Dental Records   2. Fingerprints   3. DNA
      </text>
      <text x="42" y="118" fontSize="10" fill="var(--text-sub)">
        * สีแบบฟอร์ม: Antemortem (AM) = สีเหลือง | Postmortem (PM) = สีชมพู
      </text>

      <rect x="28" y="140" width="328" height="82" rx="9" fill="#d97706" fillOpacity="0.1" stroke="#d97706" strokeOpacity="0.4" />
      <text x="42" y="161" fontSize="11" fontWeight="800" fill="#d97706">
        กฎเทียบ AM vs PM Discrepancy
      </text>
      <text x="42" y="180" fontSize="10.2" fill="var(--text-sub)">
        • Explainable: AM มีฟัน แต่ PM ถอนแล้ว (เป็นไปได้ตามเวลา)
      </text>
      <text x="42" y="198" fontSize="10.4" fontWeight="800" fill="#e11d48">
        • Non-explainable: AM เคยถอนซี่ 16 แล้ว แต่ PM ยังมีซี่ 16 ➔ Exclude!
      </text>
      <text x="42" y="214" fontSize="9.8" fill="var(--text-muted)">
        (พบความขัดแย้งที่อธิบายไม่ได้แม้แต่ซี่เดียว = ตัดออกทันที!)
      </text>

      <rect x="28" y="232" width="328" height="106" rx="9" fill="#0284c7" fillOpacity="0.1" stroke="#0284c7" strokeOpacity="0.4" />
      <text x="42" y="253" fontSize="11" fontWeight="800" fill="#0284c7">
        การประมาณอายุจากฟัน (Age Estimation)
      </text>
      <text x="42" y="274" fontSize="10.4" fontWeight="700" fill="var(--text)">
        • เด็ก/วัยรุ่น (&lt; 18 ปี): Demirjian 8-Stage (ประเมิน Calcification แม่นสุด)
      </text>
      <text x="42" y="294" fontSize="10.4" fontWeight="700" fill="var(--text)">
        • ผู้ใหญ่: Gustafson 6 Criteria (ต้องถอนฟันตัดดู Root Translucency แม่นสุด!)
      </text>
      <text x="42" y="314" fontSize="10" fill="var(--text-sub)">
        • กรณีมีชีวิต/ห้ามถอนฟันผู้ใหญ่ ➔ Kvaal’s Radiograph Method
      </text>

      {/* Right: Thai Dental Law Key Statutes */}
      <rect x="386" y="14" width="360" height="337" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="398" y="24" width="336" height="24" rx="6" fill="#059669" />
      <text x="566" y="40" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#ffffff">
        มาตรากฎหมายวิชาชีพ &amp; PDPA ที่ออกสอบซ้ำบ่อย
      </text>

      {[
        {
          y: 60,
          color: '#0284c7',
          title: 'พ.ร.บ. สุขภาพแห่งชาติ พ.ศ. 2550 (ม.7, ม.8, ม.12)',
          line1: '• ม.7: ข้อมูลสุขภาพเป็นความลับ | ม.8: Informed Consent ก่อนรักษา',
          line2: '• ม.12: Living Will (หนังสือแสดงเจตนาไม่รับบริการวาระสุดท้าย)',
        },
        {
          y: 132,
          color: '#e11d48',
          title: 'ความลับวิชาชีพ & ข้อมูลอ่อนไหว (ป.อาญา ม.323 + PDPA ม.26)',
          line1: '• ป.อาญา ม.323: เปิดเผยความลับผู้ป่วยให้เสียหาย (ยอมความได้)',
          line2: '• PDPA ม.26: ข้อมูลสุขภาพ/รูปหน้า/X-ray เป็น Sensitive Data ต้องขอ Explicit Consent',
        },
        {
          y: 204,
          color: '#d97706',
          title: 'พ.ร.บ. สถานพยาบาล พ.ศ. 2541 (แก้ไข พ.ศ. 2559)',
          line1: '• เก็บเวชระเบียนผู้ป่วยไม่น้อยกว่า 5 ปี นับแต่วันมารับบริการครั้งสุดท้าย',
          line2: '• โฆษณา ม.38: ต้องขออนุญาต สบส. และห้ามโอ้อวด/Before-After ชักจูง',
        },
        {
          y: 276,
          color: '#059669',
          title: 'พ.ร.บ. วิชาชีพทันตกรรม & ขอบเขตบุคลากร (ม.28, ม.29)',
          line1: '• ม.28: ห้ามผู้ไม่มีใบอนุญาตประกอบวิชาชีพฯ | ต่ออายุทุก 5 ปี (100 CE)',
          line2: '• ทันตสาธารณสุข/นทพ.: ทำตามคำสั่ง/ระเบียบ ม.29 (ห้ามเปิดคลินิกเอกชนทำเอง)',
        },
      ].map((b) => (
        <g key={b.title}>
          <rect x="400" y={b.y} width="332" height="63" rx="9" fill={b.color} fillOpacity="0.09" stroke={b.color} strokeOpacity="0.38" />
          <text x="412" y={b.y + 19} fontSize="10.6" fontWeight="800" fill={b.color}>
            {b.title}
          </text>
          <text x="412" y={b.y + 37} fontSize="9.8" fill="var(--text)">
            {b.line1}
          </text>
          <text x="412" y={b.y + 53} fontSize="9.8" fill="var(--text-sub)">
            {b.line2}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function LectureSvgDiagramPart2({ diagramKey, title = 'Textbook Diagram' }) {
  switch (diagramKey) {
    case 'ortho-cephalometric-landmarks':
      return <OrthoCephLandmarksSvg title={title} />;
    case 'ortho-scammon-growth-curves':
      return <OrthoScammonGrowthSvg title={title} />;
    case 'pros-kennedy-rpi-biomechanics':
      return <ProsKennedyRpiSvg title={title} />;
    case 'pros-implant-3d-safety':
      return <ProsImplant3dSafetySvg title={title} />;
    case 'omfs-lefort-fractures':
      return <OmfsLefortFracturesSvg title={title} />;
    case 'pedia-space-maintainers':
      return <PediaSpaceMaintainersSvg title={title} />;
    case 'perio-cairo-recession-gtr':
      return <PerioCairoGtrSvg title={title} />;
    case 'law-forensic-dvi-consent':
      return <LawForensicDviConsentSvg title={title} />;
    default:
      return null;
  }
}
