import React from 'react';
import LectureSvgDiagramPart2 from './LectureSvgDiagramsPart2';

const svgBaseStyle = {
  display: 'block',
  width: '100%',
  height: 'auto',
  maxWidth: '100%',
  fontFamily: 'inherit',
};

function IccmsCariesDepthSvg({ title }) {
  const columns = [
    { code: 'RA1', label: 'Outer ½ Enamel', depthY: 72, color: '#38bdf8', group: 'Initial' },
    { code: 'RA2', label: 'Inner ½ – EDJ', depthY: 112, color: '#0ea5e9', group: 'Initial' },
    { code: 'RA3', label: 'Outer ⅓ Dentin', depthY: 158, color: '#f59e0b', group: 'Moderate' },
    { code: 'RB4', label: 'Middle ⅓ Dentin', depthY: 205, color: '#f97316', group: 'Moderate' },
    { code: 'RC5', label: 'Inner ⅓ Dentin', depthY: 252, color: '#ef4444', group: 'Extensive' },
    { code: 'RC6', label: 'Into Pulp!', depthY: 288, color: '#dc2626', group: 'Pulpal' },
  ];

  return (
    <svg viewBox="0 0 760 360" role="img" aria-label={title} style={svgBaseStyle}>
      <defs>
        <linearGradient id="iccms-enamel-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="iccms-dentin-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="iccms-pulp-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#e11d48" stopOpacity="0.16" />
        </linearGradient>
      </defs>

      {/* Top Management Grouping Bar */}
      <rect x="135" y="10" width="192" height="24" rx="6" fill="#0ea5e9" fillOpacity="0.16" stroke="#0ea5e9" strokeWidth="1.2" />
      <text x="231" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0284c7">
        RA1–RA2: Non-Restorative / Remin
      </text>

      <rect x="333" y="10" width="192" height="24" rx="6" fill="#f59e0b" fillOpacity="0.16" stroke="#f59e0b" strokeWidth="1.2" />
      <text x="429" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#d97706">
        RA3–RB4: Restorative Threshold
      </text>

      <rect x="531" y="10" width="94" height="24" rx="6" fill="#ef4444" fillOpacity="0.16" stroke="#ef4444" strokeWidth="1.2" />
      <text x="578" y="26" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ef4444">
        RC5: Selective
      </text>

      <rect x="631" y="10" width="109" height="24" rx="6" fill="#dc2626" fillOpacity="0.2" stroke="#dc2626" strokeWidth="1.2" />
      <text x="685" y="26" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#dc2626">
        RC6: VPT / RCT
      </text>

      {/* Tooth Strata Background */}
      <rect x="135" y="46" width="605" height="72" rx="4" fill="url(#iccms-enamel-grad)" stroke="var(--border)" strokeWidth="1" />
      <rect x="135" y="118" width="605" height="144" fill="url(#iccms-dentin-grad)" stroke="var(--border)" strokeWidth="1" />
      <rect x="135" y="262" width="605" height="46" rx="4" fill="url(#iccms-pulp-grad)" stroke="#f43f5e" strokeOpacity="0.45" strokeWidth="1" />

      {/* Horizontal Sub-layer Dividers */}
      <line x1="135" y1="82" x2="740" y2="82" stroke="var(--border)" strokeDasharray="4 4" />
      <line x1="135" y1="118" x2="740" y2="118" stroke="#0ea5e9" strokeWidth="1.8" />
      <line x1="135" y1="166" x2="740" y2="166" stroke="var(--border)" strokeDasharray="4 4" />
      <line x1="135" y1="214" x2="740" y2="214" stroke="var(--border)" strokeDasharray="4 4" />
      <line x1="135" y1="262" x2="740" y2="262" stroke="#e11d48" strokeOpacity="0.65" strokeWidth="1.5" />

      {/* Left Layer Labels */}
      <text x="125" y="68" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text)">
        Outer ½ Enamel
      </text>
      <text x="125" y="104" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text)">
        Inner ½ Enamel
      </text>
      <text x="125" y="123" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#0284c7">
        DEJ / EDJ
      </text>
      <text x="125" y="146" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text)">
        Outer ⅓ Dentin
      </text>
      <text x="125" y="194" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text)">
        Middle ⅓ Dentin
      </text>
      <text x="125" y="242" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text)">
        Inner ⅓ Dentin
      </text>
      <text x="125" y="289" textAnchor="end" fontSize="11.5" fontWeight="800" fill="#e11d48">
        Pulp Chamber
      </text>

      {/* 6 Lesion Cones */}
      {columns.map((col, idx) => {
        const cx = 185 + idx * 98;
        const topWidth = 28 + idx * 4;
        return (
          <g key={col.code}>
            {idx > 0 && (
              <line x1={cx - 49} y1="46" x2={cx - 49} y2="308" stroke="var(--border)" strokeOpacity="0.45" />
            )}
            <polygon
              points={`${cx - topWidth},46 ${cx + topWidth},46 ${cx},${col.depthY}`}
              fill={col.color}
              fillOpacity="0.34"
              stroke={col.color}
              strokeWidth="2"
            />
            <circle cx={cx} cy={col.depthY} r="4.5" fill={col.color} />
            {/* Code Pill Below */}
            <rect x={cx - 28} y="316" width="56" height="22" rx="11" fill={col.color} />
            <text x={cx} y="331" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">
              {col.code}
            </text>
            <text x={cx} y="352" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text-muted)">
              {col.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function StephanCurveSvg({ title }) {
  // Plot box: x in [72..540] (0 to 60 min), y in [42..282] (pH 7.5 down to 4.0)
  // Scale helpers: x(t) = 72 + (t/60)*468 ; y(pH) = 42 + ((7.5 - pH)/3.5)*240
  const y70 = 76; // 7.0
  const y62 = 131; // 6.2
  const y55 = 179; // 5.5
  const y45 = 248; // 4.5

  return (
    <svg viewBox="0 0 760 360" role="img" aria-label={title} style={svgBaseStyle}>
      <defs>
        <linearGradient id="stephan-demin-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0.38" />
        </linearGradient>
      </defs>

      {/* Plot Surface */}
      <rect x="72" y="34" width="468" height="252" rx="8" fill="var(--surface-card)" stroke="var(--border)" />

      {/* Critical pH Bands */}
      <line x1="72" y1={y62} x2="540" y2={y62} stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="6 4" />
      <line x1="72" y1={y55} x2="540" y2={y55} stroke="#ef4444" strokeWidth="2" strokeDasharray="6 4" />
      <line x1="72" y1={y45} x2="540" y2={y45} stroke="#10b981" strokeWidth="1.8" strokeDasharray="4 4" />

      {/* Demineralization Shaded Pocket below pH 5.5 */}
      <path
        d={`M 103 ${y55} C 118 225, 134 238, 152 238 C 195 238, 255 208, 342 ${y55} Z`}
        fill="url(#stephan-demin-fill)"
      />
      <text x="195" y="213" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ef4444">
        Demineralization Zone
      </text>

      {/* Safe / Xylitol / Fluoride comparison curve */}
      <path
        d={`M 72 ${y70} L 92 ${y70} C 115 95, 145 110, 175 104 C 245 90, 340 78, 540 ${y70}`}
        fill="none"
        stroke="#10b981"
        strokeWidth="2.4"
        strokeDasharray="6 4"
      />

      {/* Classic Glucose Stephan Curve */}
      <path
        d={`M 72 ${y70} L 92 ${y70} C 102 150, 118 238, 152 238 C 205 238, 275 198, 342 ${y55} C 395 142, 455 95, 540 80`}
        fill="none"
        stroke="#0ea5e9"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Sugar Rinse Marker */}
      <line x1="92" y1="34" x2="92" y2="286" stroke="var(--text-muted)" strokeDasharray="3 3" />
      <circle cx="92" cy={y70} r="4.5" fill="#0ea5e9" />
      <rect x="64" y="12" width="128" height="20" rx="6" fill="#0ea5e9" />
      <text x="128" y="26" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff">
        อมกลูโคส / น้ำตาล (t = 0)
      </text>

      {/* Nadir Point */}
      <circle cx="152" cy="238" r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />

      {/* Axes & Ticks */}
      <line x1="72" y1="34" x2="72" y2="286" stroke="var(--text-sub)" strokeWidth="1.5" />
      <line x1="72" y1="286" x2="540" y2="286" stroke="var(--text-sub)" strokeWidth="1.5" />

      {[
        { y: y70, label: '7.0' },
        { y: y62, label: '6.2' },
        { y: y55, label: '5.5' },
        { y: y45, label: '4.5' },
      ].map((t) => (
        <g key={t.label}>
          <line x1="66" y1={t.y} x2="72" y2={t.y} stroke="var(--text-sub)" />
          <text x="61" y={t.y + 4} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text-sub)">
            {t.label}
          </text>
        </g>
      ))}
      <text x="20" y="165" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)" transform="rotate(-90 20 165)">
        Plaque pH
      </text>

      {[
        { x: 92, label: '0' },
        { x: 170, label: '10' },
        { x: 248, label: '20' },
        { x: 326, label: '30' },
        { x: 404, label: '40' },
        { x: 482, label: '50' },
        { x: 536, label: '60 นาที' },
      ].map((t) => (
        <text key={t.label} x={t.x} y="305" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-muted)">
          {t.label}
        </text>
      ))}
      <text x="306" y="330" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-sub)">
        เวลาหลังสัมผัสน้ําตาล — Salivary Buffering ใช้เวลา 30–60 นาที
      </text>

      {/* Right Callout Cards */}
      <g>
        <rect x="556" y="42" width="188" height="58" rx="8" fill="#10b981" fillOpacity="0.12" stroke="#10b981" strokeOpacity="0.45" />
        <text x="568" y="61" fontSize="11" fontWeight="800" fill="#10b981">
          เส้นประเขียว: Xylitol / Normal
        </text>
        <text x="568" y="78" fontSize="10" fill="var(--text-sub)">
          ไม่ถูกหมักเป็นกรด pH &gt; 5.5
        </text>
        <text x="568" y="92" fontSize="10" fill="var(--text-sub)">
          เกิด Remineralization
        </text>

        <rect x="556" y="110" width="188" height="46" rx="8" fill="#f59e0b" fillOpacity="0.12" stroke="#f59e0b" strokeOpacity="0.45" />
        <text x="568" y="129" fontSize="11" fontWeight="800" fill="#d97706">
          pH 6.2–6.7: Dentin / Cementum
        </text>
        <text x="568" y="146" fontSize="10" fill="var(--text-sub)">
          รากฟันละลายไวกว่าเคลือบฟัน!
        </text>

        <rect x="556" y="166" width="188" height="48" rx="8" fill="#ef4444" fillOpacity="0.12" stroke="#ef4444" strokeOpacity="0.45" />
        <text x="568" y="185" fontSize="11" fontWeight="800" fill="#ef4444">
          pH 5.5: Enamel (HA)
        </text>
        <text x="568" y="202" fontSize="10" fill="var(--text-sub)">
          จุดเริ่มผุของเคลือบฟันปกติ
        </text>

        <rect x="556" y="224" width="188" height="52" rx="8" fill="#10b981" fillOpacity="0.15" stroke="#10b981" strokeOpacity="0.55" />
        <text x="568" y="244" fontSize="11" fontWeight="800" fill="#059669">
          pH 4.5: Fluorapatite (FA)
        </text>
        <text x="568" y="261" fontSize="10" fill="var(--text-sub)">
          ผลของ Fluoride ทนกรดสูงสุด
        </text>
      </g>
    </svg>
  );
}

function StaFerruleBiologicWidthSvg({ title }) {
  return (
    <svg viewBox="0 0 760 370" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left Panel: Perio STA */}
      <rect x="16" y="14" width="356" height="342" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="28" y="26" width="332" height="26" rx="6" fill="#059669" />
      <text x="194" y="43" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">
        A. Supracrestal Tissue Attachment (STA) & กฎ 3 mm
      </text>

      {/* Tooth & Crown Schematic Left */}
      <path d="M 155 72 L 235 72 L 245 148 L 145 148 Z" fill="#0ea5e9" fillOpacity="0.22" stroke="#0284c7" strokeWidth="2" />
      <text x="195" y="114" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0284c7">
        Crown
      </text>
      {/* Root */}
      <path d="M 152 148 L 238 148 L 222 332 L 168 332 Z" fill="#fbbf24" fillOpacity="0.18" stroke="#d97706" strokeWidth="1.6" />
      {/* Gingiva */}
      <path d="M 238 122 Q 268 122 288 154 L 320 170 L 320 238 L 234 238 L 238 148 Z" fill="#f43f5e" fillOpacity="0.2" stroke="#e11d48" strokeWidth="1.4" />
      {/* Bone */}
      <path d="M 234 238 L 324 238 L 324 334 L 224 334 Z" fill="var(--surface-subtle)" stroke="var(--text-muted)" strokeWidth="1.4" />
      <text x="278" y="292" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-muted)">
        Alveolar Bone
      </text>

      {/* Dimension Lines Left */}
      <line x1="120" y1="122" x2="245" y2="122" stroke="var(--text-muted)" strokeDasharray="3 3" />
      <line x1="120" y1="148" x2="245" y2="148" stroke="#0284c7" strokeWidth="1.5" />
      <line x1="120" y1="193" x2="245" y2="193" stroke="#10b981" strokeDasharray="3 3" />
      <line x1="120" y1="238" x2="245" y2="238" stroke="#e11d48" strokeWidth="1.6" />

      {/* Labels Left */}
      <text x="115" y="139" textAnchor="end" fontSize="10.5" fontWeight="700" fill="var(--text-sub)">
        Sulcus: 0.69 mm
      </text>
      <text x="115" y="174" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#059669">
        JE: 0.97 mm
      </text>
      <text x="115" y="220" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#059669">
        CT: 1.07 mm
      </text>

      {/* STA Bracket */}
      <path d="M 122 150 L 128 150 L 128 236 L 122 236" fill="none" stroke="#059669" strokeWidth="2" />
      <rect x="24" y="255" width="128" height="44" rx="8" fill="#10b981" fillOpacity="0.16" stroke="#10b981" />
      <text x="88" y="274" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">
        STA = 2.04 mm
      </text>
      <text x="88" y="290" textAnchor="middle" fontSize="9.5" fill="var(--text-sub)">
        Margin-to-Crest ≥ 3 mm
      </text>

      {/* Right Panel: Ferrule & Post */}
      <rect x="388" y="14" width="356" height="342" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="400" y="26" width="332" height="26" rx="6" fill="#0284c7" />
      <text x="566" y="43" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">
        B. Ferrule Effect (≥ 1.5–2.0 mm) & Apical GP Seal
      </text>

      {/* Outer Crown */}
      <path d="M 498 68 L 622 68 L 634 174 L 486 174 Z" fill="#0ea5e9" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2" />
      {/* Core Build-up */}
      <path d="M 526 88 L 594 88 L 600 132 L 520 132 Z" fill="#6366f1" fillOpacity="0.32" stroke="#6366f1" strokeWidth="1.5" />
      <text x="560" y="114" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6366f1">
        Core
      </text>
      {/* Sound Dentin Walls providing Ferrule */}
      <rect x="502" y="132" width="18" height="42" fill="#fbbf24" fillOpacity="0.45" stroke="#d97706" strokeWidth="1.5" />
      <rect x="600" y="132" width="18" height="42" fill="#fbbf24" fillOpacity="0.45" stroke="#d97706" strokeWidth="1.5" />
      {/* Root Dentin */}
      <path d="M 502 174 L 618 174 L 596 332 L 524 332 Z" fill="#fbbf24" fillOpacity="0.16" stroke="#d97706" strokeWidth="1.6" />
      {/* Post */}
      <rect x="550" y="102" width="20" height="160" rx="4" fill="#0ea5e9" fillOpacity="0.7" stroke="#0284c7" strokeWidth="1.5" />
      <text x="560" y="202" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff" transform="rotate(-90 560 202)">
        POST (ยึด Core เท่านั้น)
      </text>
      {/* Apical GP Seal */}
      <polygon points="551,262 569,262 565,324 555,324" fill="#f43f5e" />

      {/* Ferrule Callout */}
      <path d="M 480 132 L 474 132 L 474 174 L 480 174" fill="none" stroke="#d97706" strokeWidth="2.2" />
      <text x="468" y="150" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#d97706">
        Ferrule สูง
      </text>
      <text x="468" y="165" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#d97706">
        ≥ 1.5–2.0 mm
      </text>

      {/* Wall Thickness Callout */}
      <line x1="609" y1="132" x2="646" y2="114" stroke="#d97706" strokeWidth="1.4" />
      <text x="650" y="110" fontSize="10.5" fontWeight="800" fill="#d97706">
        ผนังหนา ≥ 1 mm
      </text>
      <text x="650" y="124" fontSize="10" fill="var(--text-sub)">
        ล้อมรอบ 360°
      </text>

      {/* Apical Seal Callout */}
      <path d="M 576 262 L 582 262 L 582 324 L 576 324" fill="none" stroke="#e11d48" strokeWidth="2" />
      <text x="590" y="290" fontSize="10.5" fontWeight="800" fill="#e11d48">
        Apical GP Seal
      </text>
      <text x="590" y="305" fontSize="10.5" fontWeight="800" fill="#e11d48">
        เหลือ ≥ 4–5 mm
      </text>
    </svg>
  );
}

function PerioCalRblSvg({ title }) {
  const cases = [
    {
      x: 18,
      badge: '1. Gingival Recession',
      color: '#e11d48',
      gmY: 136,
      cejY: 102,
      baseY: 196,
      formula: 'CAL = PD + Rec',
      note: 'ขอบเหงือกอยู่ใต้ CEJ',
    },
    {
      x: 262,
      badge: '2. GM อยู่ที่ระดับ CEJ',
      color: '#0284c7',
      gmY: 102,
      cejY: 102,
      baseY: 184,
      formula: 'CAL = PD',
      note: 'PD วัดได้เท่ากับ CAL พอดี',
    },
    {
      x: 506,
      badge: '3. Gingival Overgrowth',
      color: '#059669',
      gmY: 74,
      cejY: 108,
      baseY: 162,
      formula: 'CAL = PD − Enl',
      note: 'Pseudopocket หักส่วนบวมออก',
    },
  ];

  return (
    <svg viewBox="0 0 760 370" role="img" aria-label={title} style={svgBaseStyle}>
      {cases.map((c) => {
        const cx = c.x + 118;
        return (
          <g key={c.badge}>
            <rect x={c.x} y="12" width="236" height="248" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
            <rect x={c.x + 10} y="22" width="216" height="24" rx="6" fill={c.color} />
            <text x={cx} y="38" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
              {c.badge}
            </text>

            {/* Tooth outline */}
            <path
              d={`M ${cx - 28} 58 L ${cx + 28} 58 L ${cx + 22} ${c.cejY} L ${cx + 16} 206 L ${cx - 16} 206 L ${cx - 22} ${c.cejY} Z`}
              fill="#fbbf24"
              fillOpacity="0.16"
              stroke="#d97706"
              strokeWidth="1.5"
            />
            {/* CEJ Line */}
            <line x1={cx - 64} y1={c.cejY} x2={cx + 56} y2={c.cejY} stroke="#0284c7" strokeWidth="2" />
            <text x={cx + 60} y={c.cejY + 4} fontSize="10" fontWeight="800" fill="#0284c7">
              CEJ
            </text>

            {/* Gingiva Mass */}
            <path
              d={`M ${c.x + 26} ${c.gmY} L ${cx - 25} ${c.gmY} L ${cx - 22} ${c.baseY} L ${c.x + 26} ${c.baseY + 8} Z`}
              fill="#f43f5e"
              fillOpacity="0.22"
              stroke="#e11d48"
              strokeWidth="1.3"
            />
            <text x={c.x + 30} y={c.gmY - 5} fontSize="9.5" fontWeight="700" fill="#e11d48">
              GM
            </text>

            {/* Probe */}
            <line x1={cx - 23} y1={c.gmY - 12} x2={cx - 23} y2={c.baseY} stroke="var(--text)" strokeWidth="2.5" />
            <circle cx={cx - 23} cy={c.baseY} r="3" fill={c.color} />

            {/* CAL Bracket */}
            <path
              d={`M ${cx + 26} ${c.cejY} L ${cx + 34} ${c.cejY} L ${cx + 34} ${c.baseY} L ${cx + 26} ${c.baseY}`}
              fill="none"
              stroke={c.color}
              strokeWidth="2.2"
            />
            <text x={cx + 39} y={(c.cejY + c.baseY) / 2 + 4} fontSize="10.5" fontWeight="800" fill={c.color}>
              CAL
            </text>

            {/* Formula Box */}
            <rect x={c.x + 14} y="212" width="208" height="38" rx="8" fill={c.color} fillOpacity="0.12" stroke={c.color} strokeOpacity="0.45" />
            <text x={cx} y="229" textAnchor="middle" fontSize="12" fontWeight="800" fill={c.color}>
              {c.formula}
            </text>
            <text x={cx} y="244" textAnchor="middle" fontSize="9.5" fill="var(--text-sub)">
              {c.note}
            </text>
          </g>
        );
      })}

      {/* Bottom Bar: Normal Crest & RBL */}
      <rect x="18" y="274" width="724" height="82" rx="12" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="34" y="297" fontSize="11.5" fontWeight="800" fill="var(--text)">
        เกณฑ์ภาพรังสี (AAP/EFP 2018 & TAP 2023/2025): ระดับกระดูกปกติ = 1.5–2.0 mm ใต้ CEJ (ไม่ใช่ Bone Loss)
      </text>

      <rect x="34" y="309" width="215" height="34" rx="8" fill="#10b981" fillOpacity="0.16" stroke="#10b981" />
      <text x="141" y="330" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">
        Stage I: RBL &lt; 15% (Coronal ⅓)
      </text>

      <rect x="266" y="309" width="225" height="34" rx="8" fill="#f59e0b" fillOpacity="0.16" stroke="#f59e0b" />
      <text x="378" y="330" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d97706">
        Stage II: RBL 15–33% (Coronal ⅓)
      </text>

      <rect x="508" y="309" width="218" height="34" rx="8" fill="#ef4444" fillOpacity="0.16" stroke="#ef4444" />
      <text x="617" y="330" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ef4444">
        Stage III–IV: RBL &gt; 33% (Middle/Apical)
      </text>
    </svg>
  );
}

function SlobRuleSvg({ title }) {
  return (
    <svg viewBox="0 0 760 360" role="img" aria-label={title} style={svgBaseStyle}>
      <defs>
        <marker id="slob-arrow-blue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,1 L7,4 L0,7 Z" fill="#0ea5e9" />
        </marker>
      </defs>

      {/* Left Diagram Stage */}
      <rect x="16" y="14" width="444" height="332" rx="12" fill="var(--surface-card)" stroke="var(--border)" />

      {/* Tubehead Pos 1 & Pos 2 */}
      <rect x="156" y="34" width="88" height="28" rx="6" fill="var(--surface-subtle)" stroke="var(--text-muted)" />
      <text x="200" y="52" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text)">
        Tube 1 (ตรง)
      </text>

      <rect x="276" y="34" width="136" height="28" rx="6" fill="#0ea5e9" />
      <text x="344" y="52" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        Tube 2 (Shift Mesial ➔)
      </text>

      {/* Straight Ray (Tube 1 at x=200) */}
      <line x1="200" y1="62" x2="200" y2="264" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="3 3" />

      {/* Tube Shift Arrow */}
      <line x1="204" y1="22" x2="274" y2="22" stroke="#0ea5e9" strokeWidth="2.4" markerEnd="url(#slob-arrow-blue)" />

      {/* Buccal & Lingual Plane Labels */}
      <text x="30" y="132" fontSize="10.5" fontWeight="700" fill="var(--text-muted)">
        Buccal (ใกล้หลอด)
      </text>
      <text x="30" y="204" fontSize="10.5" fontWeight="700" fill="var(--text-muted)">
        Lingual (ใกล้ฟิล์ม)
      </text>

      {/* Exact Projection Rays from Tube 2 center (285, 62) */}
      {/* Ray via B(200,128): dx=-85, dy=66 -> at y=264 (dy=202): x = 285 - (85/66)*202 = 25 (use 270 center!) */}
      {/* Center Tube 2 rays at (270, 62): via B(200,128)->x=75; via L(200,200)->x=170 */}
      <line x1="270" y1="62" x2="75" y2="264" stroke="#f59e0b" strokeWidth="2.2" strokeDasharray="5 4" />
      <line x1="270" y1="62" x2="170" y2="264" stroke="#059669" strokeWidth="2.2" strokeDasharray="5 4" />

      {/* Object B (Buccal) & L (Lingual) */}
      <circle cx="200" cy="128" r="14" fill="#f59e0b" />
      <text x="200" y="133" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
        B
      </text>

      <circle cx="200" cy="200" r="14" fill="#059669" />
      <text x="200" y="205" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
        L
      </text>

      {/* Film / Sensor Plate */}
      <rect x="42" y="264" width="388" height="32" rx="7" fill="var(--surface-subtle)" stroke="var(--text-sub)" strokeWidth="1.6" />
      <circle cx="75" cy="280" r="10.5" fill="#f59e0b" />
      <text x="75" y="284" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        B
      </text>
      <circle cx="170" cy="280" r="10.5" fill="#059669" />
      <text x="170" y="284" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        L
      </text>
      <circle cx="200" cy="280" r="7" fill="none" stroke="var(--text-muted)" strokeDasharray="2 2" />
      <text x="305" y="284" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text-sub)">
        Sensor / Radiograph ➔ Mesial
      </text>

      <text x="238" y="320" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text-muted)">
        เทียบตำแหน่งบนฟิล์ม: L อยู่ด้าน Mesial (ตามหลอด) | B อยู่ด้าน Distal (สวนหลอด)
      </text>

      {/* Right Summary Cards */}
      <rect x="476" y="14" width="268" height="106" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="492" y="38" fontSize="12" fontWeight="800" fill="var(--text)">
        ผลการเทียบภาพ 2 มุม
      </text>
      <rect x="492" y="48" width="112" height="58" rx="8" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="548" y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-muted)">
        ฟิล์มตรง (Tube 1)
      </text>
      <circle cx="548" cy="88" r="10" fill="#6366f1" fillOpacity="0.8" />
      <text x="548" y="92" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
        B=L
      </text>

      <rect x="616" y="48" width="114" height="58" rx="8" fill="#0ea5e9" fillOpacity="0.1" stroke="#0ea5e9" strokeOpacity="0.45" />
      <text x="673" y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0284c7">
        Shift Mesial ➔
      </text>
      <circle cx="648" cy="88" r="10" fill="#f59e0b" />
      <text x="648" y="92" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">
        B
      </text>
      <circle cx="696" cy="88" r="10" fill="#059669" />
      <text x="696" y="92" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">
        L
      </text>

      <rect x="476" y="132" width="268" height="100" rx="12" fill="#059669" fillOpacity="0.12" stroke="#10b981" strokeOpacity="0.5" />
      <text x="492" y="156" fontSize="13" fontWeight="800" fill="#059669">
        S – L : Same Lingual
      </text>
      <text x="492" y="177" fontSize="11" fill="var(--text-sub)">
        • วัตถุด้าน Lingual / Palatal (เช่น MB2,
      </text>
      <text x="492" y="194" fontSize="11" fill="var(--text-sub)">
        ฟันคุดฝังด้านเพดาน) ขยับไปทาง
      </text>
      <text x="492" y="211" fontSize="11" fontWeight="800" fill="#059669">
        “ทิศเดียวกัน (Same)” กับหัวหลอด
      </text>

      <rect x="476" y="244" width="268" height="102" rx="12" fill="#f59e0b" fillOpacity="0.12" stroke="#f59e0b" strokeOpacity="0.5" />
      <text x="492" y="268" fontSize="13" fontWeight="800" fill="#d97706">
        O – B : Opposite Buccal
      </text>
      <text x="492" y="289" fontSize="11" fill="var(--text-sub)">
        • วัตถุด้าน Buccal / Labial (เช่น MB1)
      </text>
      <text x="492" y="306" fontSize="11" fill="var(--text-sub)">
        ขยับไปใน “ทิศตรงข้าม (Opposite)”
      </text>
      <text x="492" y="323" fontSize="11" fontWeight="800" fill="#d97706">
        • External Resorption ขยับแยกจากคลองราก!
      </text>
    </svg>
  );
}

function PosseltEnvelopeSvg({ title }) {
  return (
    <svg viewBox="0 0 760 360" role="img" aria-label={title} style={svgBaseStyle}>
      <defs>
        <linearGradient id="posselt-envelope-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* Left Sagittal Envelope Diagram */}
      <rect x="16" y="14" width="420" height="332" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="226" y="38" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text-muted)">
        Sagittal Border Movements (ฝั่งซ้าย = Posterior / ฝั่งขวา = Anterior)
      </text>

      {/* Filled Envelope Shape */}
      <path
        d="M 218 82 L 246 66 L 288 76 L 348 70 Q 382 185 248 310 Q 178 248 164 196 Q 204 140 218 82 Z"
        fill="url(#posselt-envelope-fill)"
        stroke="#0284c7"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Inflection separating Pure Hinge Rotation & Translation */}
      <path
        d="M 218 82 Q 204 140 164 196"
        fill="none"
        stroke="#10b981"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M 164 196 Q 178 248 248 310"
        fill="none"
        stroke="#f59e0b"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Habitual Opening / Rest Curve */}
      <path
        d="M 246 66 Q 238 112 248 134 Q 258 215 248 310"
        fill="none"
        stroke="#e11d48"
        strokeWidth="2"
        strokeDasharray="5 4"
      />

      {/* Landmarks */}
      {/* 1 CR */}
      <circle cx="218" cy="82" r="5.5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
      <text x="198" y="75" textAnchor="end" fontSize="11" fontWeight="800" fill="#0284c7">
        1. CR / RCP
      </text>

      {/* 2 CO/MIP */}
      <circle cx="246" cy="66" r="5.5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
      <text x="246" y="55" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">
        2. CO / MIP
      </text>

      {/* 3 Edge-to-Edge */}
      <circle cx="288" cy="76" r="5" fill="#0284c7" />
      <text x="296" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-sub)">
        3. Edge-to-Edge
      </text>

      {/* 4 Max Protrusion */}
      <circle cx="348" cy="70" r="5.5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
      <text x="356" y="62" fontSize="11" fontWeight="800" fill="#0284c7">
        4. Max Protrusion
      </text>

      {/* Rest Position */}
      <circle cx="242" cy="112" r="4.5" fill="#e11d48" />
      <text x="253" y="116" fontSize="10" fontWeight="800" fill="#e11d48">
        r (Rest / FWS)
      </text>

      {/* Rotation / Translation Inflection */}
      <circle cx="164" cy="196" r="5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
      <text x="152" y="142" textAnchor="end" fontSize="10" fontWeight="800" fill="#059669">
        Pure Rotation
      </text>
      <text x="152" y="156" textAnchor="end" fontSize="9.5" fill="var(--text-sub)">
        ~20–25 mm (Lower TMJ)
      </text>

      <text x="154" y="255" textAnchor="end" fontSize="10" fontWeight="800" fill="#d97706">
        Translation
      </text>
      <text x="154" y="269" textAnchor="end" fontSize="9.5" fill="var(--text-sub)">
        Upper TMJ Compartment
      </text>

      {/* 5 Max Opening */}
      <circle cx="248" cy="310" r="5.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
      <text x="248" y="331" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d97706">
        5. Max Opening (~40–55 mm)
      </text>

      {/* Right High-Yield Cards */}
      <rect x="452" y="14" width="292" height="104" rx="12" fill="#059669" fillOpacity="0.12" stroke="#10b981" strokeOpacity="0.45" />
      <text x="468" y="38" fontSize="12" fontWeight="800" fill="#059669">
        1. Terminal Hinge Axis (Rotation)
      </text>
      <text x="468" y="58" fontSize="10.5" fill="var(--text-sub)">
        • เกิดที่ Lower Compartment (Condyle–Disc)
      </text>
      <text x="468" y="76" fontSize="10.5" fill="var(--text-sub)">
        • อ้าปากจาก CR ได้ ~20–25 mm โดยขากรรไกร
      </text>
      <text x="468" y="94" fontSize="10.5" fill="var(--text-sub)">
        ไม่เลื่อนไปข้างหน้า
      </text>

      <rect x="452" y="128" width="292" height="104" rx="12" fill="#f59e0b" fillOpacity="0.12" stroke="#f59e0b" strokeOpacity="0.45" />
      <text x="468" y="152" fontSize="12" fontWeight="800" fill="#d97706">
        2. Condylar Translation
      </text>
      <text x="468" y="172" fontSize="10.5" fill="var(--text-sub)">
        • เกิดที่ Upper Compartment (Disc–Articular Eminence)
      </text>
      <text x="468" y="190" fontSize="10.5" fill="var(--text-sub)">
        • ดึงโดย Inferior Lateral Pterygoid ไปจนสุด
      </text>
      <text x="468" y="208" fontSize="10.5" fill="var(--text-sub)">
        Max Opening (40–55 mm)
      </text>

      <rect x="452" y="242" width="292" height="104" rx="12" fill="#e11d48" fillOpacity="0.1" stroke="#f43f5e" strokeOpacity="0.45" />
      <text x="468" y="266" fontSize="12" fontWeight="800" fill="#e11d48">
        3. จุดออกสอบยอดฮิต (CR vs CO vs Rest)
      </text>
      <text x="468" y="286" fontSize="10.5" fill="var(--text-sub)">
        • เส้นปะแดง = Habitual Opening จากจุด Rest (r)
      </text>
      <text x="468" y="304" fontSize="10.5" fill="var(--text-sub)">
        • CR → CO Slide ปกติในประชากรส่วนใหญ่ ≈ 1 mm
      </text>
      <text x="468" y="322" fontSize="10.5" fill="var(--text-sub)">
        • Freeway Space (VDR − VDO) ปกติ 2–4 mm
      </text>
    </svg>
  );
}

function CampersInterpupillaryVdoSvg({ title }) {
  return (
    <svg viewBox="0 0 760 360" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left: Frontal View */}
      <rect x="16" y="14" width="356" height="236" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="28" y="24" width="332" height="26" rx="6" fill="#0284c7" />
      <text x="194" y="41" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">
        Frontal View: ระนาบสบฟันหน้า (Fox Plane)
      </text>

      {/* Eyes */}
      <ellipse cx="144" cy="96" rx="20" ry="10" fill="var(--surface-subtle)" stroke="var(--text-sub)" strokeWidth="1.5" />
      <circle cx="144" cy="96" r="5" fill="#0284c7" />
      <ellipse cx="244" cy="96" rx="20" ry="10" fill="var(--surface-subtle)" stroke="var(--text-sub)" strokeWidth="1.5" />
      <circle cx="244" cy="96" r="5" fill="#0284c7" />

      {/* Interpupillary Line */}
      <line x1="78" y1="96" x2="310" y2="96" stroke="#0284c7" strokeWidth="2.4" strokeDasharray="6 4" />
      <text x="194" y="80" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">
        Interpupillary Line
      </text>

      {/* Nose hint */}
      <path d="M 194 98 L 184 134 L 204 134" fill="none" stroke="var(--text-muted)" strokeWidth="1.6" />

      {/* Wax Rim / Anterior Occlusal Plane */}
      <rect x="136" y="160" width="116" height="20" rx="5" fill="#fbbf24" fillOpacity="0.45" stroke="#d97706" strokeWidth="1.6" />
      <line x1="78" y1="180" x2="310" y2="180" stroke="#10b981" strokeWidth="2.8" />
      <text x="194" y="200" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">
        Anterior Occlusal Plane (ขนานกัน ∥)
      </text>
      <text x="194" y="226" textAnchor="middle" fontSize="10" fill="var(--text-muted)">
        ประเมินด้วย Fox Occlusal Plane Guide
      </text>

      {/* Right: Lateral View */}
      <rect x="388" y="14" width="356" height="236" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <rect x="400" y="24" width="332" height="26" rx="6" fill="#059669" />
      <text x="566" y="41" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">
        Lateral View: ระนาบสบฟันหลัง (Camper’s Line)
      </text>

      {/* Landmarks: Orbitale, Porion, Tragus, Ala */}
      <circle cx="484" cy="96" r="4.5" fill="var(--text-muted)" />
      <text x="484" y="84" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-muted)">
        Orbitale
      </text>

      <circle cx="652" cy="96" r="4.5" fill="var(--text-muted)" />
      <text x="652" y="84" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-muted)">
        Porion
      </text>

      {/* Frankfort Horizontal */}
      <line x1="454" y1="96" x2="684" y2="96" stroke="var(--text-muted)" strokeWidth="1.6" strokeDasharray="4 4" />
      <text x="568" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-muted)">
        Frankfort Horizontal (Po–Or)
      </text>

      {/* Ala & Tragus -> Camper's Line (tilted gently forward-downward or horizontal reference) */}
      <circle cx="472" cy="144" r="5" fill="#059669" />
      <text x="458" y="148" textAnchor="end" fontSize="10" fontWeight="800" fill="#059669">
        Ala
      </text>
      <circle cx="664" cy="128" r="5" fill="#059669" />
      <text x="674" y="132" fontSize="10" fontWeight="800" fill="#059669">
        Tragus
      </text>
      <line x1="450" y1="146" x2="684" y2="126" stroke="#059669" strokeWidth="2.6" strokeDasharray="6 3" />
      <text x="568" y="123" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#059669">
        Camper’s Line (Ala–Tragus)
      </text>

      {/* Parallel Posterior Occlusal Plane below */}
      <rect x="492" y="166" width="128" height="18" rx="4" fill="#fbbf24" fillOpacity="0.45" stroke="#d97706" strokeWidth="1.5" />
      <line x1="450" y1="186" x2="684" y2="166" stroke="#0284c7" strokeWidth="2.8" />
      <text x="568" y="206" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">
        Posterior Occlusal Plane ∥ Camper’s Line
      </text>
      <text x="568" y="226" textAnchor="middle" fontSize="10" fill="var(--text-muted)">
        (อย่าจำสลับกับ Frankfort Horizontal!)
      </text>

      {/* Bottom VDO / Freeway Space Formula Box */}
      <rect x="16" y="264" width="728" height="82" rx="12" fill="var(--surface-subtle)" stroke="var(--border)" />
      <rect x="30" y="278" width="235" height="54" rx="8" fill="#0284c7" fillOpacity="0.14" stroke="#0284c7" />
      <text x="147" y="299" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0284c7">
        VDR − VDO = Freeway Space
      </text>
      <text x="147" y="318" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-sub)">
        ปกติ = 2–4 mm (ที่ Premolar)
      </text>

      <rect x="278" y="278" width="220" height="54" rx="8" fill="#10b981" fillOpacity="0.14" stroke="#10b981" />
      <text x="388" y="299" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#059669">
        /s/ Sibilant Phonetics Test
      </text>
      <text x="388" y="318" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-sub)">
        Closest Speaking Space = 1–2 mm
      </text>

      <rect x="511" y="278" width="219" height="54" rx="8" fill="#e11d48" fillOpacity="0.12" stroke="#f43f5e" />
      <text x="620" y="299" textAnchor="middle" fontSize="11" fontWeight="800" fill="#e11d48">
        VDO สูงเกิน: Clicking / ปวดกล้ามเนื้อ
      </text>
      <text x="620" y="318" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d97706">
        VDO ต่ำเกิน: Angular Cheilitis
      </text>
    </svg>
  );
}

function Biostat2x2DiagnosticSvg({ title }) {
  return (
    <svg viewBox="0 0 760 360" role="img" aria-label={title} style={svgBaseStyle}>
      {/* Left 2x2 Matrix Container */}
      <rect x="16" y="14" width="440" height="332" rx="12" fill="var(--surface-card)" stroke="var(--border)" />

      {/* Headers */}
      <text x="278" y="38" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--text)">
        Gold Standard (สถานะโรคจริง)
      </text>
      <rect x="136" y="48" width="142" height="28" rx="6" fill="#e11d48" fillOpacity="0.16" stroke="#e11d48" />
      <text x="207" y="66" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#e11d48">
        Disease (+) เป็นโรค
      </text>
      <rect x="288" y="48" width="150" height="28" rx="6" fill="#059669" fillOpacity="0.16" stroke="#059669" />
      <text x="363" y="66" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#059669">
        Disease (−) ไม่เป็นโรค
      </text>

      {/* Row Labels */}
      <rect x="28" y="88" width="96" height="84" rx="8" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="76" y="126" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)">
        Test (+)
      </text>
      <text x="76" y="144" textAnchor="middle" fontSize="10" fill="var(--text-muted)">
        ผลตรวจบวก
      </text>

      <rect x="28" y="182" width="96" height="84" rx="8" fill="var(--surface-subtle)" stroke="var(--border)" />
      <text x="76" y="220" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)">
        Test (−)
      </text>
      <text x="76" y="238" textAnchor="middle" fontSize="10" fill="var(--text-muted)">
        ผลตรวจลบ
      </text>

      {/* 4 Cells */}
      <rect x="136" y="88" width="142" height="84" rx="8" fill="#10b981" fillOpacity="0.18" stroke="#10b981" strokeWidth="1.8" />
      <text x="207" y="124" textAnchor="middle" fontSize="16" fontWeight="800" fill="#059669">
        TP (a)
      </text>
      <text x="207" y="146" textAnchor="middle" fontSize="10.5" fill="var(--text-sub)">
        True Positive
      </text>

      <rect x="288" y="88" width="150" height="84" rx="8" fill="#f59e0b" fillOpacity="0.16" stroke="#f59e0b" strokeWidth="1.6" />
      <text x="363" y="124" textAnchor="middle" fontSize="16" fontWeight="800" fill="#d97706">
        FP (b)
      </text>
      <text x="363" y="146" textAnchor="middle" fontSize="10.5" fill="var(--text-sub)">
        False Positive (Type I)
      </text>

      <rect x="136" y="182" width="142" height="84" rx="8" fill="#ef4444" fillOpacity="0.16" stroke="#ef4444" strokeWidth="1.6" />
      <text x="207" y="218" textAnchor="middle" fontSize="16" fontWeight="800" fill="#ef4444">
        FN (c)
      </text>
      <text x="207" y="240" textAnchor="middle" fontSize="10.5" fill="var(--text-sub)">
        False Negative (Type II)
      </text>

      <rect x="288" y="182" width="150" height="84" rx="8" fill="#0ea5e9" fillOpacity="0.16" stroke="#0ea5e9" strokeWidth="1.8" />
      <text x="363" y="218" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0284c7">
        TN (d)
      </text>
      <text x="363" y="240" textAnchor="middle" fontSize="10.5" fill="var(--text-sub)">
        True Negative
      </text>

      {/* Bottom Column Formulas */}
      <rect x="136" y="278" width="142" height="54" rx="8" fill="#059669" />
      <text x="207" y="299" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
        Sensitivity ↓
      </text>
      <text x="207" y="317" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff">
        TP / (TP + FN)
      </text>

      <rect x="288" y="278" width="150" height="54" rx="8" fill="#0284c7" />
      <text x="363" y="299" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
        Specificity ↓
      </text>
      <text x="363" y="317" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff">
        TN / (FP + TN)
      </text>

      {/* Right Summary Panel */}
      <rect x="470" y="14" width="274" height="104" rx="12" fill="var(--surface-card)" stroke="var(--border)" />
      <text x="486" y="38" fontSize="12" fontWeight="800" fill="var(--text)">
        ค่าทำนายผลแนวนอน (Predictive Values)
      </text>
      <text x="486" y="60" fontSize="11.5" fontWeight="800" fill="#059669">
        • PPV = TP / (TP + FP)
      </text>
      <text x="498" y="76" fontSize="10" fill="var(--text-sub)">
        โอกาสเป็นโรคจริงเมื่อผลตรวจบวก
      </text>
      <text x="486" y="96" fontSize="11.5" fontWeight="800" fill="#0284c7">
        • NPV = TN / (FN + TN)
      </text>
      <text x="498" y="110" fontSize="10" fill="var(--text-sub)">
        โอกาสไม่เป็นโรคจริงเมื่อผลตรวจลบ
      </text>

      <rect x="470" y="130" width="274" height="104" rx="12" fill="#f59e0b" fillOpacity="0.12" stroke="#f59e0b" strokeOpacity="0.5" />
      <text x="486" y="154" fontSize="12" fontWeight="800" fill="#d97706">
        ผลของ Prevalence ↑ (ความชุกโรคสูงขึ้น)
      </text>
      <text x="486" y="176" fontSize="11.5" fontWeight="800" fill="#059669">
        ➔ PPV เพิ่มขึ้น (↑)
      </text>
      <text x="486" y="196" fontSize="11.5" fontWeight="800" fill="#ef4444">
        ➔ NPV ลดลง (↓)
      </text>
      <text x="486" y="218" fontSize="11" fontWeight="800" fill="var(--text)">
        ★ Sensitivity & Specificity คงที่เสมอ!
      </text>

      <rect x="470" y="246" width="274" height="100" rx="12" fill="#6366f1" fillOpacity="0.12" stroke="#6366f1" strokeOpacity="0.45" />
      <text x="486" y="270" fontSize="12" fontWeight="800" fill="#6366f1">
        การเลือกใช้คัดกรอง vs ยืนยันโรค
      </text>
      <text x="486" y="292" fontSize="11" fontWeight="700" fill="var(--text-sub)">
        • SnNout: High Sensitivity + ผล (−) ➔ Rule OUT
      </text>
      <text x="486" y="312" fontSize="11" fontWeight="700" fill="var(--text-sub)">
        • SpPin: High Specificity + ผล (+) ➔ Rule IN
      </text>
      <text x="486" y="332" fontSize="10" fill="var(--text-muted)">
        (Likelihood Ratio+ = Sens / [1 − Spec])
      </text>
    </svg>
  );
}

export default function LectureSvgDiagram({ diagramKey, title = 'Textbook Diagram' }) {
  switch (diagramKey) {
    case 'iccms-caries-depth':
      return <IccmsCariesDepthSvg title={title} />;
    case 'stephan-curve':
      return <StephanCurveSvg title={title} />;
    case 'sta-ferrule-biologic-width':
      return <StaFerruleBiologicWidthSvg title={title} />;
    case 'perio-cal-rbl':
      return <PerioCalRblSvg title={title} />;
    case 'slob-rule':
      return <SlobRuleSvg title={title} />;
    case 'posselt-envelope':
      return <PosseltEnvelopeSvg title={title} />;
    case 'campers-interpupillary-vdo':
      return <CampersInterpupillaryVdoSvg title={title} />;
    case 'biostat-2x2-diagnostic':
      return <Biostat2x2DiagnosticSvg title={title} />;
    default:
      return <LectureSvgDiagramPart2 diagramKey={diagramKey} title={title} />;
  }
}

