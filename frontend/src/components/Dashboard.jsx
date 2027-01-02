import React, { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import {
  BookOpen, PlayCircle, ShieldAlert, Brain,
  Stethoscope, ChevronDown, ChevronUp, Settings2,
  Target, GraduationCap, Clock, AlertTriangle, Activity, Trophy,
  Search, ShieldCheck, ChevronRight, Calendar, Flame, Lock,
  Zap, RotateCcw, Scale, BarChart3, Bookmark, Layers, FileText,
  CheckCircle2, ArrowRight, ArrowLeft, FlaskConical, X, GitBranch, Compass
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE } from '../config';
import CategoryDetailModal from './CategoryDetailModal';
import { calculateTimeRemaining, formatElapsedSinceExam } from '../data/examSchedule';
import { lazyWithRetry } from '../utils/lazyWithRetry';

const Leaderboard = lazyWithRetry(() => import('./Leaderboard'));
const SearchPanel = lazyWithRetry(() => import('./SearchPanel'));
const BookmarksPanel = lazyWithRetry(() => import('./BookmarksPanel'));
const AdminPanel = lazyWithRetry(() => import('./AdminPanel'));
const MyReports = lazyWithRetry(() => import('./MyReports'));
const TOSAnalytics = lazyWithRetry(() => import('./TOSAnalytics'));
const ClinicalStudyHub = lazyWithRetry(() => import('./ClinicalStudyHub'));
const LawStudyHub = lazyWithRetry(() => import('./LawStudyHub'));
const NL2MindMapHub = lazyWithRetry(() => import('./NL2MindMapHub'));
const NL2ExamDayCram = lazyWithRetry(() => import('./NL2ExamDayCram'));
const VisualAtlas3DHub = lazyWithRetry(() => import('./VisualAtlas3DHub'));

const LAW_CATEGORY = 'กฎหมายและจรรยาบรรณ';

const UTILITY_TABS = new Set([
  'search',
  'mystats',
  'bookmarks',
  'leaderboard',
  'myreports',
  'admin',
]);

const UTILITY_META = {
  search: { title: 'ค้นหาข้อสอบทั้งคลัง', Icon: Search },
  mystats: { title: 'สถิติส่วนตัว & ความพร้อม', Icon: Activity },
  bookmarks: { title: 'บุ๊กมาร์ก & โน้ตส่วนตัว', Icon: Bookmark },
  leaderboard: { title: 'ตารางอันดับ (Leaderboard)', Icon: Trophy },
  myreports: { title: 'ประวัติการแจ้งปัญหาข้อสอบ', Icon: AlertTriangle },
  admin: { title: 'แผงควบคุมผู้ดูแลระบบ (Admin)', Icon: ShieldCheck },
};

const NL1_DOMAIN_GROUPS = [
  {
    id: 'nl1_structure',
    domainShort: 'โครงสร้าง & พัฒนาการช่องปาก',
    title: 'กลุ่มโครงสร้างร่างกายและพัฒนาการช่องปาก',
    sub: 'Head & Neck Anatomy, Oral Histology & Oral Biology',
    categoryNames: [
      'กายวิภาคศาสตร์และศีรษะ-ลำคอ',
      'จุลกายวิภาคศาสตร์และชีววิทยาช่องปาก',
    ],
  },
  {
    id: 'nl1_biomedical',
    domainShort: 'วิทยาศาสตร์ชีวการแพทย์',
    title: 'กลุ่มวิทยาศาสตร์ชีวการแพทย์ (Biomedical Sciences)',
    sub: 'Physiology, Biochemistry & Molecular Biology, Microbiology & Immunology',
    categoryNames: [
      'สรีรวิทยา',
      'ชีวเคมีและอณูชีววิทยา',
      'จุลชีววิทยาและวิทยาภูมิคุ้มกัน',
    ],
  },
  {
    id: 'nl1_path_pharm',
    domainShort: 'พยาธิวิทยา & เภสัชวิทยา',
    title: 'กลุ่มพยาธิวิทยาและเภสัชวิทยา',
    sub: 'General & Oral Pathology, Pharmacology',
    categoryNames: [
      'พยาธิวิทยาทั่วไปและพยาธิวิทยาช่องปาก',
      'เภสัชวิทยา',
    ],
  },
  {
    id: 'nl1_masticatory_materials',
    domainShort: 'ระบบบดเคี้ยว ทันตวัสดุ & วิจัย',
    title: 'กลุ่มระบบบดเคี้ยว ทันตวัสดุ และพฤติกรรมศาสตร์/วิจัย',
    sub: 'Dental Anatomy & Occlusion, Dental Materials, Behavioral Science & Epidemiology',
    categoryNames: [
      'ทันตกายวิภาคศาสตร์และการสบฟัน',
      'ทันตวัสดุศาสตร์',
      'พฤติกรรมศาสตร์ ระบาดวิทยา และวิจัย',
    ],
  },
];

const NL2_DOMAIN_GROUPS = [
  {
    id: 'restorative',
    domainShort: 'บูรณะ & ฟื้นฟูสภาพช่องปาก',
    title: 'กลุ่มทันตกรรมบูรณะและการฟื้นฟูสภาพช่องปาก',
    sub: 'Restorative, Endodontics, Prosthodontics, Periodontics & Occlusion',
    categoryNames: [
      'ทันตกรรมบูรณะ/หัตถการ',
      'วิทยาเอ็นโดดอนต์',
      'ปริทันตวิทยา',
      'ทันตกรรมประดิษฐ์',
      'ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า',
    ],
  },
  {
    id: 'surgery_diagnosis',
    domainShort: 'ศัลยศาสตร์ & วินิจฉัยโรคช่องปาก',
    title: 'กลุ่มศัลยศาสตร์และวิทยาการวินิจฉัยโรคช่องปาก',
    sub: 'Oral & Maxillofacial Surgery, Oral Medicine, Pathology & Radiology',
    categoryNames: [
      'วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก',
      'ศัลยศาสตร์ช่องปาก',
    ],
  },
  {
    id: 'pediatric_ortho_community',
    domainShort: 'เด็ก จัดฟัน & ทันตสาธารณสุข',
    title: 'กลุ่มทันตกรรมเด็ก จัดฟัน และทันตสาธารณสุข',
    sub: 'Pediatric Dentistry, Orthodontics & Dental Public Health',
    categoryNames: [
      'ทันตกรรมสำหรับเด็ก',
      'ทันตกรรมจัดฟัน',
      'ทันตกรรมชุมชน',
    ],
  },
];

const DSAT_SETS = [
  {
    setNum: 1,
    title: 'DSAT Mock Law ชุดที่ 1',
    subtitle: 'มาตรฐานสภา & ทันตกรรมทั่วไป',
    desc: 'อายุใบอนุญาต 5 ปี, CDEC 80 หน่วยที่ 4 ปี, ปริญญาบัตรยังไม่มีใบอนุญาต, ผู้ดำเนินการคลินิก, ภาวะแทรกซ้อนถอนฟัน, DVI 4 ขั้นตอน, ประเมินอายุแรงงาน',
    qRange: 'ข้อ 1–30 (IDs 2400–2429)',
    sourceExam: 'DSAT Mock Law ชุดที่ 1',
    stems: [
      { stem: 1, q: '1–3', title: 'การนับอายุใบอนุญาต 5 ปี และการเตือน CDEC 80 หน่วยที่ 4 ปี' },
      { stem: 2, q: '4–6', title: 'การสะสม CDEC ของทันตแพทย์ รพช. (คลินิก, วิทยากร, วารสาร)' },
      { stem: 3, q: '7–9', title: 'ผู้จบ ท.บ. ยังไม่มีใบอนุญาตกับการทำหน้าที่ผู้ช่วยทันตแพทย์' },
      { stem: 4, q: '10–12', title: 'ผู้รับอนุญาตสถานพยาบาลที่ไม่ใช่ทันตแพทย์ & ความรับผิดชอบร่วม' },
      { stem: 5, q: '13–15', title: 'วุฒิบัตรทันตกรรมประดิษฐ์ & การโฆษณาในสถานพยาบาล' },
      { stem: 6, q: '16–18', title: 'ถอนฟันกรามบนรากหักเข้า Maxillary Sinus & Informed Consent' },
      { stem: 7, q: '19–21', title: 'ขอบเขตงานทันตาภิบาลใน รพช. ตามระเบียบกระทรวงสาธารณสุข' },
      { stem: 8, q: '22–24', title: 'จรรยาบรรณความสัมพันธ์ & การวิจารณ์งานรักษาของเพื่อนร่วมวิชาชีพ' },
      { stem: 9, q: '25–27', title: 'ทันตนิติเวชเหตุเพลิงไหม้รถโดยสาร & กระบวนการ DVI INTERPOL 4 ขั้นตอน' },
      { stem: 10, q: '28–30', title: 'การตรวจประเมินอายุแรงงานต่างด้าว (Panoramic, Demirjian, Clavicle)' },
    ],
  },
  {
    setNum: 2,
    title: 'DSAT Mock Law ชุดที่ 2',
    subtitle: 'สถานพยาบาลเอกชน & การส่งต่อ',
    desc: 'การนับเวลา 5 ปีบริบูรณ์, ช่างทันตกรรมทำฟันปลอมเถื่อน, ผู้ดำเนินการสถานพยาบาล, วุฒิบัตร vs ป.โทห้ามอ้างผู้เชี่ยวชาญ, ถ่ายโอน รพ.สต. ไป อบจ., ทันตนิติเวชศพเน่าสลาย',
    qRange: 'ข้อ 1–30 (IDs 2430–2459)',
    sourceExam: 'DSAT Mock Law ชุดที่ 2',
    stems: [
      { stem: 1, q: '1–3', title: 'การนับระยะเวลาใบอนุญาต 5 ปีบริบูรณ์ (สิ้นสุดในวันก่อนหน้าวันตรงกัน)' },
      { stem: 2, q: '4–6', title: 'การสะสมหน่วย CDEC ในคลินิกเอกชน & เกณฑ์ขั้นต่ำในการต่ออายุ' },
      { stem: 3, q: '7–9', title: 'ช่างทันตกรรมทำฟันปลอมเถื่อน & การปราบปรามตาม พ.ร.บ.วิชาชีพ' },
      { stem: 4, q: '10–12', title: 'ผู้รับอนุญาต & ผู้ดำเนินการสถานพยาบาล (หน้าที่ทางกฎหมายและมาตรฐาน)' },
      { stem: 5, q: '13–15', title: 'จบ ป.โท จัดฟันแต่ยังไม่มีวุฒิบัตร/อนุมัติบัตร (ห้ามอ้างผู้เชี่ยวชาญ)' },
      { stem: 6, q: '16–18', title: 'การวางแผนการรักษาผู้ป่วยสูงอายุ & ทางเลือกรากเทียม vs ฟันปลอมถอดได้' },
      { stem: 7, q: '19–21', title: 'การถ่ายโอน รพ.สต. ไปยัง อบจ. & ขอบเขตงานทันตสาธารณสุข' },
      { stem: 8, q: '22–24', title: 'จรรยาบรรณในการให้ความเห็นต่องานรักษาของทันตแพทย์ท่านอื่น' },
      { stem: 9, q: '25–27', title: 'ทันตนิติเวชศพเน่าสลายในป่า (Ante-mortem vs Post-mortem Dental Records)' },
      { stem: 10, q: '28–30', title: 'การประมาณอายุผู้ใหญ่จากโครงกระดูก (Gustafson & Root Transparency)' },
    ],
  },
  {
    setNum: 3,
    title: 'DSAT Mock Law ชุดที่ 3',
    subtitle: 'จรรยาบรรณ สิทธิผู้ป่วย & นิติทันตวิทยา',
    desc: 'การถอนคำร้องจรรยาบรรณ, ใบอนุญาตสถานพยาบาลสิ้นปีที่สอง, ผู้ป่วย HIV ห้ามปฏิเสธ, นักวิชาการสาธารณสุข, รอยกัด ABFO No.2, สงสัย Child Abuse, DVI เครื่องบินตก',
    qRange: 'ข้อ 1–30 (IDs 2460–2489)',
    sourceExam: 'DSAT Mock Law ชุดที่ 3',
    stems: [
      { stem: 1, q: '1–3', title: 'การร้องเรียนจรรยาบรรณต่อทันตแพทยสภา & การถอนคำร้องไม่ระงับคดี' },
      { stem: 2, q: '4–6', title: 'ทันตแพทย์ทำงานหลายแห่ง & ข้อกำหนดการเป็นผู้ดำเนินการสถานพยาบาล' },
      { stem: 3, q: '7–9', title: 'นิติบุคคลเป็นผู้รับอนุญาตสถานพยาบาล & การแจ้งเปลี่ยนผู้ดำเนินการ' },
      { stem: 4, q: '10–12', title: 'อายุใบอนุญาตให้ประกอบกิจการสถานพยาบาล (สิ้นปีปฏิทินของปีที่สอง)' },
      { stem: 5, q: '13–15', title: 'วุฒิบัตรศัลยศาสตร์ช่องปาก & ขอบเขตการให้ข้อมูลความรู้ทางสื่อออนไลน์' },
      { stem: 6, q: '16–18', title: 'สิทธิผู้ป่วยติดเชื้อ HIV & การห้ามเลือกปฏิบัติหรือปฏิเสธการรักษา' },
      { stem: 7, q: '19–21', title: 'นักวิชาการสาธารณสุข (ทันตสาธารณสุข) ใน รพ.สต. & งานที่ทำได้' },
      { stem: 8, q: '22–24', title: 'ความสัมพันธ์ระหว่างทันตแพทย์ & การดึงผู้ป่วยข้ามคลินิก' },
      { stem: 9, q: '25–27', title: 'การตรวจชันสูตรรอยกัด (Bite Marks), ABFO No.2 & สงสัย Child Abuse' },
      { stem: 10, q: '28–30', title: 'ภัยพิบัติเครื่องบินตก 180 ราย & DVI Primary Identifiers (ฟัน, นิ้วมือ, DNA)' },
    ],
  },
];

const MOCK70_STEMS = [
  { stem: 1, qRange: 'ข้อ 1–3', title: 'โฆษณาจัดฟันใส Before–After & แอบอ้างผู้เชี่ยวชาญ', law: 'พ.ร.บ.วิชาชีพ ม.28, พ.ร.บ.สถานพยาบาล ม.34, อำนาจทันตแพทยสภา' },
  { stem: 2, qRange: 'ข้อ 4–6', title: 'การเปิดคลินิกเอกชน & อายุใบอนุญาตสถานพยาบาล', law: 'พ.ร.บ.สถานพยาบาล ม.16, ม.26 (สิ้นปีที่ 2), คลินิกเถื่อน ม.16' },
  { stem: 3, qRange: 'ข้อ 7–9', title: 'ขอบเขตงานทันตาภิบาล รพ.สต. & การควบคุมกำกับ', law: 'ประกาศกระทรวงฯ ขอบเขตงาน, ห้ามผ่าฟันคุด/รักษาราก, วินัยข้าราชการ' },
  { stem: 4, qRange: 'ข้อ 10–12', title: 'สิทธิผู้ป่วยขอเวชระเบียน & ข้อพิพาทการชำระเงิน', law: 'พ.ร.บ.สุขภาพแห่งชาติ ม.7, ห้ามยึดเวชระเบียนเพื่อทวงหนี้' },
  { stem: 5, qRange: 'ข้อ 13–15', title: 'ภาวะแทรกซ้อนผ่าฟันคุด, Informed Consent & คดีละเมิด', law: 'ป.พ.พ. ม.420 ละเมิด, ม.448 อายุความ 1 ปี/10 ปี, การส่งต่อผู้ป่วย' },
  { stem: 6, qRange: 'ข้อ 16–18', title: 'การคุ้มครองข้อมูลส่วนบุคคล (PDPA) & ความลับผู้ป่วย HIV', law: 'ป.อาญา ม.323 เปิดเผยความลับ, พ.ร.บ.สุขภาพแห่งชาติ, PDPA' },
  { stem: 7, qRange: 'ข้อ 19–21', title: 'ทันตนิติเวชศาสตร์ & ตรวจพิสูจน์เอกลักษณ์บุคคลเหตุเพลิงไหม้', law: 'Ante-mortem vs Post-mortem records, Root Transparency, ฟันกรามทนความร้อน' },
  { stem: 8, qRange: 'ข้อ 22–24', title: 'ทันตแพทย์ต้องคดีอาญา & ผลต่อใบประกอบวิชาชีพ', law: 'พ.ร.บ.วิชาชีพ ม.24 ลักษณะต้องห้าม, คณะกรรมการฯ วินิจฉัยพักใช้/เพิกถอน' },
  { stem: 9, qRange: 'ข้อ 25–27', title: 'การออกใบรับรองแพทย์เท็จ & โทษทางอาญาและวิชาชีพ', law: 'ป.อาญา ม.269 รับรองเอกสารเท็จ, ม.39 พักใช้/เพิกถอน, ขอใหม่ได้หลัง 2 ปี' },
  { stem: 10, qRange: 'ข้อ 28–30', title: 'สัญญาจ้างคลินิกเอกชน & ข้อกำหนดห้ามเปิดคลินิกแข่งขัน', law: 'พ.ร.บ.ข้อสัญญาไม่เป็นธรรม พ.ศ. 2540, บทบาทสภาในข้อพิพาทธุรกิจ' },
];

const LAW_YEAR_NOTES = {
  '2569': 'รอบ 1/2569 · ไฟล์จริง 10 ข้อ',
  '2568': 'รอบ 3/2568 · 10 STEMs เต็มชุด',
  '2567': 'ข้อสอบจริง ศ.ป.ท. 2567 (ตรวจทานแล้ว)',
  '2566': 'ข้อสอบจริง ศ.ป.ท. 2566 · 10 STEMs',
  '2565': 'ข้อสอบจริง ศ.ป.ท. 2565 · 10 STEMs',
  '2564': 'ข้อสอบจริง ศ.ป.ท. 2564',
  '2563': 'ข้อสอบจริง ศ.ป.ท. 2563',
};

const FALLBACK_CLINICAL_TASKS = [
  'การวินิจฉัยโรค',
  'การจัดการและการรักษาผู้ป่วย',
  'ขั้นตอนและวิธีการรักษา',
  'การเกิดและการดำเนินโรค',
  'การสร้างเสริมสุขภาพและการป้องกัน',
];

const FALLBACK_LAW_TASKS = [
  'พ.ร.บ. วิชาชีพทันตกรรม พ.ศ. 2537',
  'จรรยาบรรณแห่งวิชาชีพทันตกรรม',
  'พ.ร.บ. สถานพยาบาล พ.ศ. 2541',
  'กฎหมายอื่นๆ ที่เกี่ยวข้อง',
];

const FALLBACK_NL1_SECTIONS = [
  'Section I: อวัยวะ โครงสร้าง และหน้าที่ (Development, Structure & Function)',
  'Section II: วิทยาศาสตร์ชีวการแพทย์ที่เกี่ยวข้องกับทันตกรรม (Biomedical Sciences)',
  'Section III: พยาธิสภาพและกลไกการเกิดโรคในช่องปาก (Homeostasis & Pathology)',
  'Section IV: วิทยาการระบบบดเคี้ยวและทันตวัสดุ (Masticatory & Material Sciences)',
];

function formatYearRange(list, fallback) {
  if (!Array.isArray(list) || list.length === 0) return fallback;
  const nums = list
    .map((y) => Number(y.year))
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b);
  if (nums.length === 0) return fallback;
  return nums.length === 1 ? `พ.ศ. ${nums[0]}` : `พ.ศ. ${nums[0]}–${nums[nums.length - 1]}`;
}

export default function Dashboard({
  activeTrack = 'nl2',
  onSwitchTrack,
  examLevel = 'nl2',
  onSwitchExamLevel,
  categories,
  stats,
  taskStats,
  categoryTasks = {},
  mockSummary = null,
  years,
  activeTab: controlledTab,
  onTabChange,
  onStart,
  onOpenLawHub,
  onOpenScheduleModal,
  onOpenAccountModal,
  onOpenAuthModal,
  presenceStats,
  studyHubInitialSpecialty = null,
  onClearInitialSpecialty,
}) {
  const track = activeTrack || (examLevel === 'nl1' ? 'nl1' : 'nl2');
  const isNL1 = track === 'nl1';
  const isNL2 = track === 'nl2';
  const isLaw = track === 'law';
  const apiExamLevel = isNL1 ? 'nl1' : 'nl2';

  const { user, token } = useAuth();
  const [internalTab, setInternalTab] = useState('fullExam');
  const activeTab = controlledTab || internalTab;

  const setActiveTab = (tabId) => {
    setInternalTab(tabId);
    if (onTabChange) onTabChange(tabId);
  };

  const handleTrackSwitch = (nextTrack, targetTab) => {
    if (onSwitchTrack) {
      onSwitchTrack(nextTrack, targetTab);
    } else if (onSwitchExamLevel) {
      onSwitchExamLevel(nextTrack === 'nl1' ? 'nl1' : 'nl2');
      if (targetTab) setActiveTab(targetTab);
    } else if (targetTab) {
      setActiveTab(targetTab);
    }
  };

  // Practice vs Custom Builder segmented state (also opens automatically when activeTab === 'custom')
  const [practiceSubMode, setPracticeSubMode] = useState(activeTab === 'custom' ? 'custom' : 'cats');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTask, setSelectedTask] = useState('');
  const [questionCount, setQuestionCount] = useState(20);
  const [selectedYear, setSelectedYear] = useState('');
  const [customYear, setCustomYear] = useState('');
  const [userStats, setUserStats] = useState(null);
  const [reviewData, setReviewData] = useState(null);
  const [dailyPlan, setDailyPlan] = useState(null);
  const [dailyCollapsed, setDailyCollapsed] = useState(false);
  const [launchingDailyFix, setLaunchingDailyFix] = useState(false);
  const [studyHubLaunch, setStudyHubLaunch] = useState({
    topicId: null,
    classroomTab: 'synthesized',
    hubMode: 'by_specialty',
  });
  const [labLaunch, setLabLaunch] = useState({
    hubMode: 'visual_atlas',
  });
  const [visualAtlasSuite, setVisualAtlasSuite] = useState(null);
  const [activeCategoryModal, setActiveCategoryModal] = useState(null);
  const [expandedDsatSet, setExpandedDsatSet] = useState(null);
  const [showMock70Stems, setShowMock70Stems] = useState(false);
  const subnavTabRefs = useRef([]);

  // Live countdown to Saturday Mock 70 Exam (26 Sep 2026, 13:00)
  const [mock70TimeLeft, setMock70TimeLeft] = useState(() =>
    calculateTimeRemaining('2026-09-26T13:00:00+07:00', '2026-09-26T14:00:00+07:00')
  );

  useEffect(() => {
    if (mock70TimeLeft.isPassed || !isLaw || activeTab !== 'fullExam') return undefined;
    const timer = setInterval(() => {
      setMock70TimeLeft(
        calculateTimeRemaining('2026-09-26T13:00:00+07:00', '2026-09-26T14:00:00+07:00')
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [mock70TimeLeft.isPassed, isLaw, activeTab]);

  // Sync custom tab seamlessly into Practice & Custom view
  useEffect(() => {
    if (activeTab === 'custom') {
      setPracticeSubMode('custom');
    }
  }, [activeTab]);

  // Reset track-scoped selections on track switch
  useEffect(() => {
    setSelectedYear('');
    setCustomYear('');
    setSelectedCategory(isLaw ? LAW_CATEGORY : '');
    setSelectedTask('');
    setActiveCategoryModal(null);
    setExpandedDsatSet(null);
    setShowMock70Stems(false);
  }, [track, isLaw]);

  // Clear initial specialty once user leaves NL2 study_hub
  useEffect(() => {
    if (studyHubInitialSpecialty && (!isNL2 || activeTab !== 'study_hub') && onClearInitialSpecialty) {
      onClearInitialSpecialty();
    }
  }, [studyHubInitialSpecialty, isNL2, activeTab, onClearInitialSpecialty]);

  // Fetch MyStats when viewing mystats tab
  useEffect(() => {
    if (activeTab === 'mystats' && token) {
      fetch(`${API_BASE}/api/tracking/stats?exam_level=${encodeURIComponent(apiExamLevel)}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data === 'object' && Array.isArray(data.category_stats)) {
            setUserStats(data);
          } else {
            setUserStats({
              total_sessions: 0,
              total_questions_answered: 0,
              overall_accuracy: 0,
              category_stats: [],
            });
          }
        })
        .catch(() => {
          setUserStats({
            total_sessions: 0,
            total_questions_answered: 0,
            overall_accuracy: 0,
            category_stats: [],
          });
        });
    }
  }, [activeTab, token, apiExamLevel]);

  // Fetch SM-2 review due & daily plan keyed on apiExamLevel (0ms on nl2 <-> law!)
  useEffect(() => {
    if (token) {
      const qs = `?exam_level=${encodeURIComponent(apiExamLevel)}`;
      fetch(`${API_BASE}/api/tracking/review-due${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data === 'object') setReviewData(data);
        })
        .catch(() => {});

      fetch(`${API_BASE}/api/tracking/daily-plan${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) setDailyPlan(data);
        })
        .catch(() => {});
    } else {
      setReviewData(null);
      setDailyPlan(null);
    }
  }, [token, apiExamLevel]);

  // Track-scoped live DB counts (derived cleanly from props, zero hardcoded drift)
  const safeStats = useMemo(() => (Array.isArray(stats) ? stats : []), [stats]);
  const safeYears = useMemo(() => (Array.isArray(years) ? years : []), [years]);
  const lawYears = useMemo(
    () => safeYears.filter((y) => (y.law_count || 0) > 0),
    [safeYears]
  );

  const lawStat = useMemo(
    () => safeStats.find((s) => s.category === LAW_CATEGORY),
    [safeStats]
  );
  const clinicalStats = useMemo(
    () => safeStats.filter((s) => s.category && s.category !== LAW_CATEGORY),
    [safeStats]
  );

  const totalNL1Real = useMemo(
    () => safeStats.reduce((acc, cur) => acc + (cur.count || 0), 0),
    [safeStats]
  );
  const totalClinicalReal = useMemo(
    () => clinicalStats.reduce((acc, cur) => acc + (cur.count || 0), 0),
    [clinicalStats]
  );
  const totalLawReal = useMemo(() => {
    if (lawStat && typeof lawStat.count === 'number' && lawStat.count > 0) {
      return lawStat.count;
    }
    return lawYears.reduce((acc, y) => acc + (y.law_count || 0), 0);
  }, [lawStat, lawYears]);

  const aiClinicalMockCount = useMemo(() => {
    if (Array.isArray(mockSummary?.sets) && mockSummary.sets.length > 0) {
      return mockSummary.sets
        .filter((s) => !s.is_law)
        .reduce((acc, s) => acc + (s.count || 0), 0);
    }
    return 15;
  }, [mockSummary]);

  const dsatMockCount = mockSummary?.dsat_mock_total ?? 90;

  const lawMockTotal = useMemo(() => {
    if (Array.isArray(mockSummary?.sets) && mockSummary.sets.length > 0) {
      return mockSummary.sets
        .filter((s) => s.is_law)
        .reduce((acc, s) => acc + (s.count || 0), 0);
    }
    return 150;
  }, [mockSummary]);

  const aiLawMockCount = Math.max(0, lawMockTotal - dsatMockCount);
  const totalNL2ClinicalAll = totalClinicalReal + aiClinicalMockCount;
  const totalLawAll = totalLawReal + lawMockTotal;

  const selectedYearData = useMemo(
    () => (selectedYear ? safeYears.find((y) => String(y.year) === String(selectedYear)) : null),
    [selectedYear, safeYears]
  );

  // Scoped review count (filters client-side when switching between NL2 clinical vs Law)
  const scopedReviewQuestions = useMemo(() => {
    const list = Array.isArray(reviewData?.questions) ? reviewData.questions : [];
    if (isLaw) return list.filter((q) => q.category === LAW_CATEGORY);
    if (isNL2) return list.filter((q) => q.category !== LAW_CATEGORY);
    return list;
  }, [reviewData, isLaw, isNL2]);

  const scopedReviewCount = scopedReviewQuestions.length;

  // Exam launch helpers
  const handleStart = (
    category = '',
    task = '',
    count = 20,
    mode = 'exam',
    ordered = false,
    clinical_only = false,
    part = '',
    year = undefined,
    source_exam = '',
    exam_origin = ''
  ) => {
    if (typeof category === 'object' && category !== null) {
      onStart({
        exam_level: apiExamLevel,
        year: selectedYear || '',
        ...category,
      });
      return;
    }
    onStart({
      exam_level: apiExamLevel,
      category,
      task,
      count,
      mode,
      year: year !== undefined ? year : selectedYear || '',
      ordered,
      clinical_only,
      part,
      ...(source_exam ? { source_exam } : {}),
      ...(exam_origin ? { exam_origin } : {}),
    });
  };

  const handleStartReview = () => {
    const qs = scopedReviewQuestions.length > 0 ? scopedReviewQuestions : reviewData?.questions || [];
    if (qs.length > 0) {
      onStart({
        mode: 'practice',
        questions: qs,
        count: qs.length,
      });
    }
  };

  const handleStartPracticeQuestions = (questionSet) => {
    if (questionSet && questionSet.length > 0) {
      onStart({
        mode: 'practice',
        questions: questionSet,
        count: questionSet.length,
      });
    }
  };

  const handleOpenStudyTopic = (topicId, classroomTab = 'synthesized', hubMode = 'exam_topics') => {
    setStudyHubLaunch({
      topicId: topicId || null,
      classroomTab: classroomTab || 'synthesized',
      hubMode: hubMode || 'exam_topics',
    });
    if (!isNL2) {
      handleTrackSwitch('nl2', 'study_hub');
    } else {
      setActiveTab('study_hub');
    }
  };

  const handleStartQuestionIds = async (questionIds) => {
    if (!questionIds || questionIds.length === 0) return;
    try {
      setLaunchingDailyFix(true);
      const res = await fetch(`${API_BASE}/api/questions/by-ids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question_ids: questionIds }),
      });
      if (res.ok) {
        const qs = await res.json();
        handleStartPracticeQuestions(qs);
      }
    } catch (err) {
      console.error('Failed to launch daily weak-topic quiz:', err);
    } finally {
      setLaunchingDailyFix(false);
    }
  };

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    const clinicalTasks = categories?.clinical_tasks || FALLBACK_CLINICAL_TASKS;
    const lawTasks = categories?.law_tasks || FALLBACK_LAW_TASKS;
    if (cat === LAW_CATEGORY && clinicalTasks.includes(selectedTask)) {
      setSelectedTask('');
    } else if (cat && cat !== LAW_CATEGORY && lawTasks.includes(selectedTask)) {
      setSelectedTask('');
    }
  };

  // Track-specific Sub-Nav Tabs (exact Option A structure)
  const subnavTabs = useMemo(() => {
    if (isNL1) {
      return [
        { id: 'fullExam', label: `สนามสอบ ${safeYears.length || 9} ปี`, Icon: Target },
        { id: 'practice', label: 'ฝึก 10 สาขา & จัดชุดเอง', Icon: BookOpen },
        { id: 'visual_atlas', label: 'Visual Atlas & Histo/3D', Icon: Compass },
        { id: 'tos_analytics', label: 'TOS Analytics', Icon: BarChart3 },
      ];
    }
    if (isLaw) {
      return [
        { id: 'fullExam', label: 'ข้อสอบจริง & Mock', Icon: Scale },
        { id: 'practice', label: 'ฝึก 4 หมวด & จัดชุดเอง', Icon: BookOpen },
        { id: 'study_hub', label: 'สรุป & Flashcards', Icon: Layers },
        { id: 'mind_map', label: 'Mind Map กฎหมาย', Icon: GitBranch },
        { id: 'visual_atlas', label: '3D Atlas กฎหมาย', Icon: Compass },
        { id: 'tos_analytics', label: 'TOS กฎหมาย', Icon: BarChart3 },
      ];
    }
    return [
      { id: 'fullExam', label: `สนามสอบ ${safeYears.length || 7} ปี`, Icon: Target },
      { id: 'practice', label: 'ฝึก 10 สาขา & จัดชุดเอง', Icon: BookOpen },
      { id: 'study_hub', label: 'คลังเลกเชอร์ & Cram', Icon: GraduationCap },
      { id: 'mind_map', label: 'Mind Map 11 สาขา', Icon: GitBranch },
      { id: 'visual_atlas', label: 'Visual Atlas & 3D Lab', Icon: Compass },
      { id: 'labs', label: 'ห้องฝึก Labs', Icon: FlaskConical },
      { id: 'tos_analytics', label: 'TOS Analytics', Icon: BarChart3 },
    ];
  }, [isNL1, isLaw, safeYears.length]);

  const subnavNote = isNL1
    ? 'Radio + Histo 75 คู่ · 3D Atlas'
    : isLaw
      ? `ข้อสอบจริง ${totalLawReal || 151} · Mock ${lawMockTotal || 150}`
      : 'สลับ NL 2 ↔ กฎหมาย ทันที 0ms';

  const trackMeta = useMemo(() => {
    if (isNL1) {
      const range = formatYearRange(safeYears, 'พ.ศ. 2561–2569');
      return {
        short: 'NL 1',
        title: 'NL 1 พื้นฐานวิทยาศาสตร์การแพทย์',
        subtitle: `ข้อสอบจริง ${totalNL1Real.toLocaleString()} ข้อ · ${safeYears.length || 9} ปีการศึกษา (${range}) · 10 สาขาพื้นฐาน`,
        ctaLabel: 'สุ่มฝึก NL 1 (20 ข้อ)',
        totalLabel: totalNL1Real.toLocaleString(),
        onQuickStart: () => handleStart('', '', 20, 'practice', false, false, '', ''),
      };
    }
    if (isLaw) {
      const range = formatYearRange(lawYears, 'พ.ศ. 2563–2569');
      return {
        short: 'NL กฎหมาย',
        title: 'NL กฎหมายและจรรยาบรรณวิชาชีพ',
        subtitle: `กฎหมาย ${totalLawAll.toLocaleString()} ข้อ (จริง ${totalLawReal.toLocaleString()} + Mock ${lawMockTotal.toLocaleString()}) · ${lawYears.length || 7} ปี (${range}) · 4 หมวด`,
        ctaLabel: 'เริ่มสอบกฎหมาย 30 ข้อ',
        totalLabel: totalLawAll.toLocaleString(),
        onQuickStart: () => handleStart(LAW_CATEGORY, '', 30, 'exam', false, false, 'law', ''),
      };
    }
    const range = formatYearRange(safeYears, 'พ.ศ. 2563–2569');
    return {
      short: 'NL 2 คลินิก',
      title: 'NL 2 ทฤษฎีคลินิกทันตกรรม',
      subtitle: `คลินิก ${totalNL2ClinicalAll.toLocaleString()} ข้อ (จริง ${totalClinicalReal.toLocaleString()} + AI Mock ${aiClinicalMockCount}) · ${safeYears.length || 7} ปี (${range}) · 10 สาขาคลินิก`,
      ctaLabel: 'สุ่มฝึกคลินิก 20 ข้อ',
      totalLabel: totalNL2ClinicalAll.toLocaleString(),
      onQuickStart: () => handleStart('', '', 20, 'practice', false, true, '', ''),
    };
  }, [
    isNL1,
    isLaw,
    safeYears,
    lawYears,
    totalNL1Real,
    totalLawAll,
    totalLawReal,
    lawMockTotal,
    totalNL2ClinicalAll,
    totalClinicalReal,
    aiClinicalMockCount,
  ]);

  const isUtilityView = UTILITY_TABS.has(activeTab);
  const isReaderOrLabView = activeTab === 'study_hub' || activeTab === 'labs' || activeTab === 'mind_map' || activeTab === 'visual_atlas' || activeTab === 'cram';
  const showFocusStrip = !isUtilityView && !isReaderOrLabView;
  const showDailyStrip = Boolean(
    user &&
      dailyPlan &&
      activeTab === 'fullExam' &&
      !selectedYearData &&
      (!isNL1 || totalNL1Real > 0)
  );
  const showMobileOverflow = !isUtilityView;

  // Scoped custom builder lists
  const customCategories = useMemo(() => {
    const raw = Array.isArray(categories?.categories) ? categories.categories : [];
    if (isLaw) return [LAW_CATEGORY];
    if (isNL2) return raw.filter((c) => c !== LAW_CATEGORY);
    return raw;
  }, [categories, isLaw, isNL2]);

  const customTasksList = useMemo(() => {
    if (isNL1) {
      return categories?.tasks?.length > 0 ? categories.tasks : FALLBACK_NL1_SECTIONS;
    }
    if (isLaw) {
      return categories?.law_tasks?.length > 0 ? categories.law_tasks : FALLBACK_LAW_TASKS;
    }
    return categories?.clinical_tasks?.length > 0
      ? categories.clinical_tasks
      : FALLBACK_CLINICAL_TASKS;
  }, [categories, isNL1, isLaw]);

  const customYearsList = isLaw ? lawYears : safeYears;

  // Law 4 tasks list for Practice view
  const lawPracticeTasks = useMemo(() => {
    const fromApi = Array.isArray(categoryTasks?.[LAW_CATEGORY])
      ? categoryTasks[LAW_CATEGORY]
      : [];
    if (fromApi.length > 0) return fromApi;
    const names = categories?.law_tasks?.length > 0 ? categories.law_tasks : FALLBACK_LAW_TASKS;
    return names.map((name) => ({ task: name, count: 0 }));
  }, [categoryTasks, categories]);

  // Filtered MyStats categories for the active track
  const scopedUserCategoryStats = useMemo(() => {
    const raw = Array.isArray(userStats?.category_stats) ? userStats.category_stats : [];
    if (isLaw) return raw.filter((c) => c.category === LAW_CATEGORY);
    if (isNL2) return raw.filter((c) => c.category !== LAW_CATEGORY);
    return raw;
  }, [userStats, isLaw, isNL2]);

  return (
    <div className="animate-fade-in">
      {/* ══════════════════════════════════════════════════════════
          DESKTOP ADAPTIVE SUB-NAV BAR (.oa-subnav-bar)
      ══════════════════════════════════════════════════════════ */}
      <nav className="oa-subnav-bar" aria-label={`เมนูย่อยสนามสอบ ${trackMeta.short}`}>
        <div className="oa-subnav-inner">
          <div className="oa-subnav-tabs" role="tablist" aria-label="หัวข้อย่อยสนามสอบ">
            {subnavTabs.map((tab, idx) => {
              const TabIcon = tab.Icon;
              const isSelected =
                activeTab === tab.id || (tab.id === 'practice' && activeTab === 'custom');
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    subnavTabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  className={`oa-subnav-tab oa-tabular ${isSelected ? 'active' : ''}`}
                  onKeyDown={(e) => {
                    let nextIdx = null;
                    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % subnavTabs.length;
                    else if (e.key === 'ArrowLeft')
                      nextIdx = (idx - 1 + subnavTabs.length) % subnavTabs.length;
                    else if (e.key === 'Home') nextIdx = 0;
                    else if (e.key === 'End') nextIdx = subnavTabs.length - 1;
                    if (nextIdx !== null) {
                      e.preventDefault();
                      subnavTabRefs.current[nextIdx]?.focus();
                      setActiveTab(subnavTabs[nextIdx].id);
                    }
                  }}
                  onClick={() => {
                    if (tab.id === 'practice') {
                      setPracticeSubMode('cats');
                    }
                    setActiveTab(tab.id);
                  }}
                >
                  <TabIcon size={15} aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
          <span className="oa-subnav-note oa-tabular">{subnavNote}</span>
        </div>
      </nav>

      {/* ══════════════════════════════════════════════════════════
          CENTERED 1200PX WORKSPACE CONTAINER (.oa-container)
      ══════════════════════════════════════════════════════════ */}
      <div className="oa-container">
        {/* ── Utility View Breadcrumb Header ── */}
        {isUtilityView && (() => {
          const meta = UTILITY_META[activeTab] || { title: 'เครื่องมือ', Icon: Layers };
          const MetaIcon = meta.Icon;
          return (
            <div className="oa-utility-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="oa-btn-secondary"
                  onClick={() => setActiveTab('fullExam')}
                >
                  <ArrowLeft size={15} />
                  <span>กลับสู่สนาม {trackMeta.short}</span>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className={`oa-dot oa-dot-${track}`} aria-hidden="true" />
                  <MetaIcon size={17} style={{ color: 'var(--oa-track-ink)' }} aria-hidden="true" />
                  <h1 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0, color: 'var(--oa-text)' }}>
                    {meta.title}
                  </h1>
                </div>
              </div>
              <span className="oa-badge oa-badge-track oa-tabular">
                สนามปัจจุบัน: {trackMeta.short}
              </span>
            </div>
          );
        })()}

        {/* ── Compact Track Focus Strip (.oa-focus-strip) ── */}
        {showFocusStrip && (
          <section className="oa-focus-strip" aria-label={`ภาพรวมสนามสอบ ${trackMeta.short}`}>
            <div>
              <div className="oa-focus-title-row">
                <span
                  className={`oa-dot oa-dot-${track}`}
                  style={{ width: '9px', height: '9px' }}
                  aria-hidden="true"
                />
                <h1 className="oa-focus-title">{trackMeta.title}</h1>
              </div>
              <div className="oa-focus-meta oa-tabular">
                <span>{trackMeta.subtitle}</span>
              </div>
            </div>

            <div className="oa-focus-actions">
              {user && scopedReviewCount > 0 && (
                <button
                  type="button"
                  className="oa-btn-track-soft oa-tabular"
                  onClick={handleStartReview}
                >
                  <RotateCcw size={15} />
                  <span>ทบทวนค้าง {scopedReviewCount} ข้อ</span>
                </button>
              )}
              <button
                type="button"
                className="oa-btn-primary"
                onClick={trackMeta.onQuickStart}
              >
                <PlayCircle size={16} />
                <span>{trackMeta.ctaLabel}</span>
              </button>
            </div>
          </section>
        )}

        {/* ── Mobile Overflow Strip (<768px — 1-tap 44px chips for Labs / TOS) ── */}
        {showMobileOverflow && (
          <div
            className="oa-mobile-overflow-strip"
            aria-label={isLaw ? 'เครื่องมือเสริมกฎหมาย' : 'เครื่องมือเสริม NL 2'}
          >
            {isNL2 && (
              <>
                <button
                  type="button"
                  className={activeTab === 'mind_map' ? 'oa-btn-track-soft' : 'oa-btn-secondary'}
                  style={{ flex: 1, minWidth: 0, padding: '0 6px', fontSize: '12px' }}
                  onClick={() => setActiveTab('mind_map')}
                >
                  <GitBranch size={13} />
                  <span>Mind Map</span>
                </button>
                <button
                  type="button"
                  className={activeTab === 'visual_atlas' ? 'oa-btn-track-soft' : 'oa-btn-secondary'}
                  style={{ flex: 1, minWidth: 0, padding: '0 6px', fontSize: '12px' }}
                  onClick={() => {
                    setVisualAtlasSuite(null);
                    setActiveTab('visual_atlas');
                  }}
                >
                  <Compass size={13} />
                  <span>3D Atlas</span>
                </button>
                <button
                  type="button"
                  className={activeTab === 'labs' ? 'oa-btn-track-soft' : 'oa-btn-secondary'}
                  style={{ flex: 1, minWidth: 0, padding: '0 6px', fontSize: '12px' }}
                  onClick={() => setActiveTab('labs')}
                >
                  <FlaskConical size={13} />
                  <span>Labs</span>
                </button>
                <button
                  type="button"
                  className={activeTab === 'tos_analytics' ? 'oa-btn-track-soft' : 'oa-btn-secondary'}
                  style={{ flex: 1, minWidth: 0, padding: '0 6px', fontSize: '12px' }}
                  onClick={() => setActiveTab('tos_analytics')}
                >
                  <BarChart3 size={13} />
                  <span>TOS</span>
                </button>
              </>
            )}
            {isLaw && (
              <>
                <button
                  type="button"
                  className={activeTab === 'mind_map' ? 'oa-btn-track-soft' : 'oa-btn-secondary'}
                  style={{ flex: 1, minWidth: 0, padding: '0 8px', fontSize: '12px' }}
                  onClick={() => setActiveTab('mind_map')}
                >
                  <GitBranch size={13} />
                  <span>Mind Map</span>
                </button>
                <button
                  type="button"
                  className={activeTab === 'visual_atlas' ? 'oa-btn-track-soft' : 'oa-btn-secondary'}
                  style={{ flex: 1, minWidth: 0, padding: '0 8px', fontSize: '12px' }}
                  onClick={() => {
                    setVisualAtlasSuite('law');
                    setActiveTab('visual_atlas');
                  }}
                >
                  <Compass size={13} />
                  <span>3D กฎหมาย</span>
                </button>
                <button
                  type="button"
                  className={activeTab === 'tos_analytics' ? 'oa-btn-track-soft' : 'oa-btn-secondary'}
                  style={{ flex: 1, minWidth: 0, padding: '0 8px', fontSize: '12px' }}
                  onClick={() => setActiveTab('tos_analytics')}
                >
                  <BarChart3 size={13} />
                  <span>TOS</span>
                </button>
              </>
            )}
            {isNL1 && (
              <>
                <button
                  type="button"
                  className={activeTab === 'visual_atlas' ? 'oa-btn-track-soft' : 'oa-btn-secondary'}
                  style={{ flex: 1, minWidth: 0, padding: '0 10px', fontSize: '12px' }}
                  onClick={() => {
                    setVisualAtlasSuite('radio_histo');
                    setActiveTab('visual_atlas');
                  }}
                >
                  <Compass size={14} />
                  <span>Visual Atlas &amp; Histo/3D (11 ชุด)</span>
                </button>
              </>
            )}
          </div>
        )}

        {/* ── Compact Collapsible Daily Study Strip (.oa-daily-strip) ── */}
        {showDailyStrip && (
          dailyCollapsed ? (
            <div className="oa-daily-strip" style={{ padding: '6px 12px 6px 14px' }}>
              <span className="oa-daily-label oa-tabular">
                <Clock size={14} style={{ color: 'var(--oa-track-ink)' }} />
                แผนทบทวนวันนี้ · ทำแล้ว{' '}
                <strong>
                  {dailyPlan.answered_today}/{dailyPlan.daily_target_questions}
                </strong>{' '}
                ข้อ
              </span>
              <button
                type="button"
                className="oa-btn-ghost"
                style={{ padding: '0 10px', fontSize: '12.5px' }}
                onClick={() => setDailyCollapsed(false)}
              >
                แสดงรายละเอียด
              </button>
            </div>
          ) : (
            <div className="oa-daily-strip" aria-label="แผนการอ่านประจำวัน">
              <div className="oa-daily-left">
                <div className="oa-daily-goal">
                  <span className="oa-daily-label">เป้าหมายวันนี้</span>
                  <div className="oa-daily-bar-wrap oa-tabular">
                    <div className="oa-daily-bar" aria-hidden="true">
                      <div
                        className="oa-daily-bar-fill"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (dailyPlan.answered_today /
                                Math.max(1, dailyPlan.daily_target_questions)) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                    <span>
                      <strong>{dailyPlan.answered_today}</strong> / {dailyPlan.daily_target_questions} ข้อ
                    </span>
                  </div>
                </div>

                {dailyPlan.readiness_summary?.unique_answered > 0 && (
                  <>
                    <span className="oa-daily-divider" aria-hidden="true" />
                    <button
                      type="button"
                      className="oa-daily-chip oa-tabular"
                      onClick={() => setActiveTab('tos_analytics')}
                    >
                      <BarChart3 size={14} />
                      <span>TOS Readiness {dailyPlan.readiness_summary.weighted_accuracy_pct}%</span>
                    </button>
                  </>
                )}

                {!isNL1 && (
                  <>
                    <span className="oa-daily-divider" aria-hidden="true" />
                    <button
                      type="button"
                      className="oa-daily-chip oa-tabular"
                      onClick={() => {
                        if (isLaw) {
                          setActiveTab('study_hub');
                        } else {
                          handleOpenStudyTopic(
                            dailyPlan.recommended_weak_topic?.topic_id ||
                              'Endo-Pulp-Periapical-Diagnosis',
                            'flashcards',
                            'exam_topics'
                          );
                        }
                      }}
                    >
                      <Layers size={14} />
                      <span>
                        Flashcards ครบกำหนด {dailyPlan.due_flashcards_count || 0} ใบ
                      </span>
                    </button>
                  </>
                )}

                {dailyPlan.recommended_weak_topic && (
                  <>
                    <span className="oa-daily-divider" aria-hidden="true" />
                    <button
                      type="button"
                      disabled={launchingDailyFix}
                      className="oa-daily-chip"
                      onClick={() => {
                        if (dailyPlan.recommended_weak_topic.question_ids?.length > 0) {
                          handleStartQuestionIds(dailyPlan.recommended_weak_topic.question_ids);
                        } else if (isNL2) {
                          handleOpenStudyTopic(
                            dailyPlan.recommended_weak_topic.topic_id,
                            'synthesized',
                            'exam_topics'
                          );
                        } else {
                          setActiveTab('practice');
                        }
                      }}
                    >
                      <Zap size={14} />
                      <span>
                        {launchingDailyFix
                          ? 'กำลังเปิดชุดซ่อม...'
                          : `จุดอ่อน: ${dailyPlan.recommended_weak_topic.title_th} · ติวชุดซ่อม`}
                      </span>
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                className="oa-daily-close"
                onClick={() => setDailyCollapsed(true)}
                title="ซ่อนแถบแผนวันนี้"
                aria-label="ซ่อนแถบแผนวันนี้"
              >
                <X size={16} />
              </button>
            </div>
          )
        )}

        {/* ══════════════════════════════════════════════════════════
            VIEW: FULL EXAM LIBRARY (TRACK-CLEAN)
        ══════════════════════════════════════════════════════════ */}
        {activeTab === 'fullExam' && (
          <div className="animate-fade-in">
            {/* ── YEAR DETAIL VIEW (NL 1 & NL 2 Clinical Part 1–4 drilldown) ── */}
            {(isNL1 || isNL2) && selectedYearData ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="oa-section-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="oa-btn-secondary"
                      onClick={() => setSelectedYear('')}
                    >
                      <ArrowLeft size={15} />
                      <span>กลับดูทุกปี ({trackMeta.short})</span>
                    </button>
                    <div>
                      <h2 className="oa-section-title oa-tabular">
                        ข้อสอบจริง {isNL1 ? 'NL 1' : 'NL 2 คลินิก'} ปี พ.ศ. {selectedYearData.year}
                      </h2>
                      <p className="oa-section-sub oa-tabular">
                        {isNL1
                          ? `วิทยาศาสตร์พื้นฐาน ${selectedYearData.total} ข้อ · 4 Parts`
                          : `คลินิกทันตกรรม ${selectedYearData.clinical_count} ข้อ · 4 Parts (10 สาขาคลินิก)`}
                      </p>
                    </div>
                  </div>

                  {isNL2 && (selectedYearData.law_count || 0) > 0 && (
                    <button
                      type="button"
                      className="oa-btn-secondary oa-tabular"
                      onClick={() => handleTrackSwitch('law', 'fullExam')}
                      style={{ color: 'var(--oa-law-ink)', borderColor: 'var(--oa-law-border)' }}
                    >
                      <span className="oa-dot oa-dot-law" aria-hidden="true" />
                      <span>ดูกฎหมายปี {selectedYearData.year} ({selectedYearData.law_count} ข้อ)</span>
                    </button>
                  )}
                </div>

                {/* Day 1 & Day 2 Cards */}
                <div className="oa-two-col-grid">
                  {/* Day 1 */}
                  <div className="oa-card" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
                      <div>
                        <div className="oa-section-title" style={{ fontSize: '15px' }}>
                          <Calendar size={15} style={{ color: 'var(--oa-track-ink)' }} />
                          <span>Day 1 — Part 1 &amp; Part 2</span>
                        </div>
                        <div className="oa-section-sub oa-tabular">
                          150 ข้อ · รวม 210 นาที (Part ละ 105 นาที)
                        </div>
                      </div>
                      <button
                        type="button"
                        className="oa-btn-primary"
                        onClick={() =>
                          handleStart('', '', 200, 'exam', true, isNL2, 'day1', selectedYearData.year)
                        }
                      >
                        <PlayCircle size={15} /> สอบรวม Day 1
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {['1', '2'].map((pNum) => {
                        const partInfo = selectedYearData.parts?.[pNum];
                        const pCount = partInfo?.count || 0;
                        const pStems = partInfo?.stems || 0;
                        return (
                          <div
                            key={pNum}
                            style={{
                              padding: '12px 14px',
                              borderRadius: '10px',
                              background: 'var(--oa-well)',
                              border: '1px solid var(--oa-border)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <div>
                              <div className="oa-tabular" style={{ fontWeight: 700, fontSize: '14px', color: 'var(--oa-text)' }}>
                                Part {pNum} · {pCount} ข้อ
                              </div>
                              <div className="oa-tabular" style={{ fontSize: '12px', color: 'var(--oa-text-muted)' }}>
                                {pStems > 0 ? `${pStems} STEM · ` : ''}105 นาที
                              </div>
                            </div>
                            {pCount > 0 ? (
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                  type="button"
                                  className="oa-btn-primary"
                                  style={{ padding: '0 12px', fontSize: '12.5px' }}
                                  onClick={() =>
                                    handleStart('', '', 100, 'exam', true, isNL2, pNum, selectedYearData.year)
                                  }
                                >
                                  จับเวลา
                                </button>
                                <button
                                  type="button"
                                  className="oa-btn-secondary"
                                  style={{ padding: '0 12px', fontSize: '12.5px' }}
                                  onClick={() =>
                                    handleStart('', '', 100, 'practice', true, isNL2, pNum, selectedYearData.year)
                                  }
                                >
                                  ฝึกซ้อม
                                </button>
                              </div>
                            ) : (
                              <span style={{ fontSize: '12px', color: 'var(--oa-text-muted)' }}>ไม่มีข้อมูล</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Day 2 */}
                  <div className="oa-card" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
                      <div>
                        <div className="oa-section-title" style={{ fontSize: '15px' }}>
                          <Calendar size={15} style={{ color: 'var(--oa-track-ink)' }} />
                          <span>Day 2 — Part 3 &amp; Part 4</span>
                        </div>
                        <div className="oa-section-sub oa-tabular">
                          150 ข้อ · รวม 210 นาที (Part ละ 105 นาที)
                        </div>
                      </div>
                      <button
                        type="button"
                        className="oa-btn-primary"
                        onClick={() =>
                          handleStart('', '', 200, 'exam', true, isNL2, 'day2', selectedYearData.year)
                        }
                      >
                        <PlayCircle size={15} /> สอบรวม Day 2
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {['3', '4'].map((pNum) => {
                        const partInfo = selectedYearData.parts?.[pNum];
                        const pCount = partInfo?.count || 0;
                        const pStems = partInfo?.stems || 0;
                        return (
                          <div
                            key={pNum}
                            style={{
                              padding: '12px 14px',
                              borderRadius: '10px',
                              background: 'var(--oa-well)',
                              border: '1px solid var(--oa-border)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <div>
                              <div className="oa-tabular" style={{ fontWeight: 700, fontSize: '14px', color: 'var(--oa-text)' }}>
                                Part {pNum} · {pCount} ข้อ
                              </div>
                              <div className="oa-tabular" style={{ fontSize: '12px', color: 'var(--oa-text-muted)' }}>
                                {pStems > 0 ? `${pStems} STEM · ` : ''}105 นาที
                              </div>
                            </div>
                            {pCount > 0 ? (
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                  type="button"
                                  className="oa-btn-primary"
                                  style={{ padding: '0 12px', fontSize: '12.5px' }}
                                  onClick={() =>
                                    handleStart('', '', 100, 'exam', true, isNL2, pNum, selectedYearData.year)
                                  }
                                >
                                  จับเวลา
                                </button>
                                <button
                                  type="button"
                                  className="oa-btn-secondary"
                                  style={{ padding: '0 12px', fontSize: '12.5px' }}
                                  onClick={() =>
                                    handleStart('', '', 100, 'practice', true, isNL2, pNum, selectedYearData.year)
                                  }
                                >
                                  ฝึกซ้อม
                                </button>
                              </div>
                            ) : (
                              <span style={{ fontSize: '12px', color: 'var(--oa-text-muted)' }}>ไม่มีข้อมูล</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Full 4-Part Marathon Launch Bar */}
                <div
                  className="oa-card"
                  style={{
                    padding: '16px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div className="oa-section-title" style={{ fontSize: '15px' }}>
                      <Trophy size={16} style={{ color: 'var(--oa-track-ink)' }} />
                      <span>
                        สอบครบทั้ง 4 Parts มาราธอน ({isNL1 ? selectedYearData.total : selectedYearData.clinical_count} ข้อ · 420 นาที)
                      </span>
                    </div>
                    <div className="oa-section-sub">
                      จำลองสอบต่อเนื่องทั้งชุดสำหรับปี พ.ศ. {selectedYearData.year}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="oa-btn-primary"
                      onClick={() => handleStart('', '', 500, 'exam', true, isNL2, '', selectedYearData.year)}
                    >
                      <PlayCircle size={15} /> เริ่มสอบ 4 Parts
                    </button>
                    <button
                      type="button"
                      className="oa-btn-secondary"
                      onClick={() => handleStart('', '', 500, 'practice', true, isNL2, '', selectedYearData.year)}
                    >
                      <BookOpen size={15} /> ฝึกซ้อมทั้งหมด
                    </button>
                  </div>
                </div>

                {/* Year Top Subjects & Tasks Insights */}
                {Array.isArray(selectedYearData.categories) && selectedYearData.categories.length > 0 && (
                  <div className="oa-two-col-grid">
                    <div className="oa-card" style={{ padding: '18px 20px' }}>
                      <h3 className="oa-section-title" style={{ fontSize: '14.5px', marginBottom: '12px' }}>
                        สาขาที่ออกสอบบ่อยในปี {selectedYearData.year}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {selectedYearData.categories
                          .filter((c) => isNL1 || c.name !== LAW_CATEGORY)
                          .slice(0, 6)
                          .map((cat, idx) => (
                            <div
                              key={cat.name}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '10px',
                                paddingBottom: '8px',
                                borderBottom: '1px solid var(--oa-border)',
                                fontSize: '13.5px',
                              }}
                            >
                              <span style={{ color: 'var(--oa-text)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                <strong className="oa-mono" style={{ color: 'var(--oa-text-muted)', marginRight: '8px' }}>
                                  {idx + 1}.
                                </strong>
                                {cat.name}
                              </span>
                              <span className="oa-badge oa-badge-track oa-tabular">{cat.count} ข้อ</span>
                            </div>
                          ))}
                      </div>
                    </div>

                    {Array.isArray(selectedYearData.tasks) && selectedYearData.tasks.length > 0 && (
                      <div className="oa-card" style={{ padding: '18px 20px' }}>
                        <h3 className="oa-section-title" style={{ fontSize: '14.5px', marginBottom: '12px' }}>
                          {isNL1 ? 'หมวด Section ที่เน้น' : 'สมรรถนะคลินิกที่เน้น (Top Tasks)'}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {selectedYearData.tasks
                            .filter(
                              (t) =>
                                t.name &&
                                t.name.trim() !== '' &&
                                (isNL1 || !['พ.ร.บ.', 'กฎหมาย', 'จรรยาบรรณ'].some((kw) => t.name.includes(kw)))
                            )
                            .slice(0, 5)
                            .map((task, idx) => (
                              <div
                                key={task.name}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '10px',
                                  paddingBottom: '8px',
                                  borderBottom: '1px solid var(--oa-border)',
                                  fontSize: '13.5px',
                                }}
                              >
                                <span style={{ color: 'var(--oa-text)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  <strong className="oa-mono" style={{ color: 'var(--oa-text-muted)', marginRight: '8px' }}>
                                    {idx + 1}.
                                  </strong>
                                  {task.name}
                                </span>
                                <span className="oa-badge oa-tabular">{task.count} ข้อ</span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : isNL1 ? (
              /* ── NL 1 PAST-YEAR LIBRARY (9 YEARS 2561–2569) ── */
              <>
                <div className="oa-section-head">
                  <div>
                    <h2 className="oa-section-title oa-tabular">
                      คลังข้อสอบจริง NL 1 ย้อนหลัง {safeYears.length || 9} ปี ({formatYearRange(safeYears, 'พ.ศ. 2561–2569')})
                    </h2>
                    <div className="oa-section-sub oa-tabular">
                      ครบ 4 Parts ทุกปี · แบ่งสอบ Day 1 (150 ข้อ / 210 นาที) และ Day 2 (150 ข้อ / 210 นาที)
                    </div>
                  </div>
                  <span className="oa-badge">คลังสรุป NL 1 (กำลังพัฒนาจาก 10 หมวด)</span>
                </div>

                {safeYears.length === 0 ? (
                  <div className="oa-card" style={{ padding: '24px' }}>
                    <h3 className="oa-section-title" style={{ marginBottom: '6px' }}>
                      กำลังโหลดคลังข้อสอบ NL 1
                    </h3>
                    <p className="oa-section-sub">
                      หากยังไม่มีข้อมูล กรุณารอสักครู่หรือตรวจสอบการเชื่อมต่อฐานข้อมูล
                    </p>
                  </div>
                ) : (
                  <div className="oa-year-grid">
                    {safeYears.map((y, idx) => {
                      const isLatest = idx === 0 || String(y.year) === '2569';
                      const day1Count = (y.parts?.['1']?.count || 0) + (y.parts?.['2']?.count || 0);
                      const day2Count = (y.parts?.['3']?.count || 0) + (y.parts?.['4']?.count || 0);
                      return (
                        <article
                          key={y.year}
                          className={`oa-card oa-card-interactive oa-year-card ${isLatest ? 'oa-card-featured' : ''}`}
                        >
                          <div className="oa-year-card-top">
                            <div>
                              <div className="oa-year-title oa-tabular">NL 1 ปี พ.ศ. {y.year}</div>
                              <div className="oa-year-sub oa-tabular">
                                วิทยาศาสตร์พื้นฐาน {y.total} ข้อ · 4 Parts
                              </div>
                            </div>
                            <span className="oa-year-count oa-tabular">
                              {isLatest ? 'ล่าสุด · ' : ''}
                              {y.total} ข้อ
                            </span>
                          </div>

                          <div className="oa-year-actions">
                            <button
                              type="button"
                              className="oa-year-action-btn oa-tabular"
                              onClick={() => handleStart('', '', 200, 'exam', true, false, 'day1', y.year)}
                            >
                              Day 1 ({day1Count || 150})
                            </button>
                            <button
                              type="button"
                              className="oa-year-action-btn oa-tabular"
                              onClick={() => handleStart('', '', 200, 'exam', true, false, 'day2', y.year)}
                            >
                              Day 2 ({day2Count || Math.max(1, y.total - (day1Count || 150))})
                            </button>
                          </div>

                          <div className="oa-year-footer oa-tabular">
                            <button
                              type="button"
                              className="oa-inline-link"
                              style={{ color: 'var(--oa-text-sub)' }}
                              onClick={() => setSelectedYear(y.year)}
                            >
                              แยก Part 1–4
                            </button>
                            <button
                              type="button"
                              className="oa-inline-link"
                              onClick={() => handleStart('', '', 500, 'exam', true, false, '', y.year)}
                            >
                              ทำเต็มชุด <ChevronRight size={14} />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            ) : isNL2 ? (
              /* ── NL 2 CLINICAL PAST-YEAR LIBRARY (7 YEARS 2563–2569) + AI CLINICAL MOCK ONLY ── */
              <>
                <div className="oa-section-head">
                  <div>
                    <h2 className="oa-section-title oa-tabular">
                      สนามสอบจำลอง NL 2 คลินิก ({formatYearRange(safeYears, 'พ.ศ. 2563–2569')})
                    </h2>
                    <div className="oa-section-sub oa-tabular">
                      แยกข้อสอบคลินิก {totalClinicalReal.toLocaleString()} ข้อ ชัดเจนจากวิชากฎหมาย · กดสลับไปสนามกฎหมายได้ทันที 0ms
                    </div>
                  </div>
                  <span className="oa-badge oa-badge-track oa-tabular">
                    คลินิกล้วน · {safeYears.length || 7} ปีการศึกษา
                  </span>
                </div>

                <div className="oa-year-grid">
                  {safeYears.map((y, idx) => {
                    const isLatest = idx === 0 || String(y.year) === '2569';
                    const clinicalCount = y.clinical_count || 0;
                    const lawCount = y.law_count || 0;
                    return (
                      <article
                        key={y.year}
                        className={`oa-card oa-card-interactive oa-year-card ${isLatest ? 'oa-card-featured' : ''}`}
                      >
                        <div className="oa-year-card-top">
                          <div>
                            <div className="oa-year-title oa-tabular">NL 2 ปี พ.ศ. {y.year}</div>
                            <div className="oa-year-sub oa-tabular">
                              คลินิกทันตกรรม {clinicalCount} ข้อ · 10 สาขา
                            </div>
                          </div>
                          <span className="oa-year-count oa-tabular">
                            {isLatest ? 'ล่าสุด · ' : ''}
                            {clinicalCount} ข้อ
                          </span>
                        </div>

                        <div className="oa-year-actions">
                          <button
                            type="button"
                            className="oa-year-action-btn oa-tabular"
                            onClick={() => handleStart('', '', 200, 'exam', true, true, 'day1', y.year)}
                          >
                            Day 1 (Part 1–2)
                          </button>
                          <button
                            type="button"
                            className="oa-year-action-btn oa-tabular"
                            onClick={() => handleStart('', '', 200, 'exam', true, true, 'day2', y.year)}
                          >
                            Day 2 (Part 3–4)
                          </button>
                        </div>

                        <div className="oa-year-footer oa-tabular">
                          {lawCount > 0 ? (
                            <button
                              type="button"
                              className="oa-inline-link oa-inline-link-law"
                              onClick={() => handleTrackSwitch('law', 'fullExam')}
                              title={`สลับไปสนามกฎหมายเพื่อทำข้อสอบปี ${y.year}`}
                            >
                              <span className="oa-dot oa-dot-law" aria-hidden="true" />
                              <span>กฎหมายปี {y.year} ({lawCount} ข้อ)</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="oa-inline-link"
                              style={{ color: 'var(--oa-text-sub)' }}
                              onClick={() => setSelectedYear(y.year)}
                            >
                              แยก Part 1–4
                            </button>
                          )}

                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            {lawCount > 0 && (
                              <button
                                type="button"
                                className="oa-inline-link"
                                style={{ color: 'var(--oa-text-sub)' }}
                                onClick={() => setSelectedYear(y.year)}
                              >
                                Part 1–4
                              </button>
                            )}
                            <button
                              type="button"
                              className="oa-inline-link"
                              onClick={() => handleStart('', '', 500, 'exam', true, true, '', y.year)}
                            >
                              ทำเต็มชุด <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Separate clean card for AI Clinical Mock 2569 (15 ข้อ) ONLY — no Law mocks here */}
                <hr className="oa-section-divider" />

                <div className="oa-section-head">
                  <div>
                    <h2 className="oa-section-title">ชุดข้อสอบจำลองคลินิกเสริม (Clinical Mock)</h2>
                    <div className="oa-section-sub">
                      แยกออกจากข้อสอบจริงและแยกออกจากชุด Mock กฎหมายชัดเจน เพื่อให้สถิติคลินิกแม่นยำ
                    </div>
                  </div>
                </div>

                <article
                  className="oa-card"
                  style={{
                    padding: '20px',
                    maxWidth: '640px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: '1 1 260px', minWidth: 0 }}>
                    <span className="oa-badge oa-badge-track oa-tabular">
                      AI Clinical Mock 2569 · {aiClinicalMockCount} ข้อ
                    </span>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '8px 0 4px', color: 'var(--oa-text)' }}>
                      AI Mock ทฤษฎีคลินิกประยุกต์ 2569
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--oa-text-sub)', margin: 0, lineHeight: 1.5 }}>
                      เคสคลินิกบูรณาการ ({aiClinicalMockCount} ข้อ) ศัลยศาสตร์ เอ็นโด ปริทันต์ และทันตกรรมเด็ก แยกจากสถิติจริงปี 2569
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="oa-btn-primary oa-tabular"
                      onClick={() =>
                        handleStart({
                          category: '',
                          count: aiClinicalMockCount,
                          mode: 'exam',
                          ordered: true,
                          clinical_only: true,
                          year: '',
                          source_exam: 'AI Mock Test 2569',
                          exam_origin: 'ai_mock',
                        })
                      }
                    >
                      <PlayCircle size={15} /> สอบ {aiClinicalMockCount} ข้อ
                    </button>
                    <button
                      type="button"
                      className="oa-btn-secondary"
                      onClick={() =>
                        handleStart({
                          category: '',
                          count: aiClinicalMockCount,
                          mode: 'practice',
                          ordered: true,
                          clinical_only: true,
                          year: '',
                          source_exam: 'AI Mock Test 2569',
                          exam_origin: 'ai_mock',
                        })
                      }
                    >
                      <BookOpen size={15} /> ฝึกซ้อม
                    </button>
                  </div>
                </article>
              </>
            ) : (
              /* ── LAW TRACK FIRST-CLASS EXAM LIBRARY ── */
              <>
                <div className="oa-section-head">
                  <div>
                    <h2 className="oa-section-title oa-tabular">
                      ข้อสอบจำลองมาตรฐานกฎหมาย (Mock Law · {lawMockTotal} ข้อ)
                    </h2>
                    <div className="oa-section-sub">
                      รวบรวม DSAT Mock ชุด 1–3, Mock Test 70 และ Mock Law ชุด 4 ไว้ครบในสนามกฎหมาย
                    </div>
                  </div>
                  <button
                    type="button"
                    className="oa-btn-track-soft"
                    onClick={() => setActiveTab('study_hub')}
                  >
                    <BookOpen size={15} />
                    <span>เปิดสรุป 10 นาที &amp; 48 Cards</span>
                  </button>
                </div>

                {/* Top 2-Column Mock Grid */}
                <div className="oa-two-col-grid" style={{ marginBottom: '24px' }}>
                  {/* Card 1: DSAT Mock Law Sets 1-3 + 90Q Marathon + Expandable STEMs */}
                  <article className="oa-card oa-card-featured" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
                      <div>
                        <span className="oa-badge oa-badge-track oa-tabular">
                          DSAT Mock Law · {dsatMockCount} ข้อ (สนทท.)
                        </span>
                        <h3 style={{ fontSize: '16.5px', fontWeight: 700, margin: '8px 0 3px', color: 'var(--oa-text)' }}>
                          ข้อสอบจำลอง DSAT ชุดที่ 1–3
                        </h3>
                        <p className="oa-tabular" style={{ fontSize: '13px', color: 'var(--oa-text-sub)', margin: 0 }}>
                          ชุดละ 30 ข้อ (10 STEMs) · จับเวลา 60 นาที (สอบจริง ศ.ป.ท. 45 นาที)
                        </p>
                      </div>
                    </div>

                    {/* Sets 1–3 with Exam / Practice / Expandable STEMs */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {DSAT_SETS.map((set) => {
                        const isExpanded = expandedDsatSet === set.setNum;
                        return (
                          <div
                            key={set.setNum}
                            style={{
                              padding: '12px 14px',
                              borderRadius: '10px',
                              background: 'var(--oa-well)',
                              border: '1px solid var(--oa-border)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '8px',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--oa-text)' }}>
                                  {set.title} · <span style={{ fontWeight: 500, color: 'var(--oa-text-sub)' }}>{set.subtitle}</span>
                                </div>
                                <div className="oa-tabular" style={{ fontSize: '12px', color: 'var(--oa-text-muted)' }}>
                                  {set.qRange}
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  className="oa-btn-primary"
                                  style={{ padding: '0 12px', fontSize: '12.5px' }}
                                  onClick={() =>
                                    handleStart({
                                      category: LAW_CATEGORY,
                                      count: 30,
                                      mode: 'exam',
                                      ordered: true,
                                      part: 'law',
                                      year: '',
                                      source_exam: set.sourceExam,
                                      exam_origin: 'dsat_mock',
                                    })
                                  }
                                >
                                  จับเวลา 30
                                </button>
                                <button
                                  type="button"
                                  className="oa-btn-secondary"
                                  style={{ padding: '0 12px', fontSize: '12.5px' }}
                                  onClick={() =>
                                    handleStart({
                                      category: LAW_CATEGORY,
                                      count: 30,
                                      mode: 'practice',
                                      ordered: true,
                                      part: 'law',
                                      year: '',
                                      source_exam: set.sourceExam,
                                      exam_origin: 'dsat_mock',
                                    })
                                  }
                                >
                                  ฝึกซ้อม
                                </button>
                                <button
                                  type="button"
                                  className="oa-btn-ghost"
                                  style={{ padding: '0 10px', fontSize: '12px' }}
                                  onClick={() => setExpandedDsatSet(isExpanded ? null : set.setNum)}
                                  aria-expanded={isExpanded}
                                >
                                  {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                  <span>STEMs</span>
                                </button>
                              </div>
                            </div>

                            {isExpanded && (
                              <div
                                className="animate-fade-in"
                                style={{
                                  padding: '10px 12px',
                                  borderRadius: '8px',
                                  background: 'var(--oa-surface)',
                                  border: '1px solid var(--oa-border)',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '6px',
                                  maxHeight: '220px',
                                  overflowY: 'auto',
                                  fontSize: '12.5px',
                                }}
                              >
                                {set.stems.map((s) => (
                                  <div
                                    key={s.stem}
                                    style={{
                                      paddingBottom: '5px',
                                      borderBottom: '1px solid var(--oa-border)',
                                    }}
                                  >
                                    <strong className="oa-tabular" style={{ color: 'var(--oa-track-ink)' }}>
                                      STEM {s.stem} (ข้อ {s.q}):
                                    </strong>{' '}
                                    <span style={{ color: 'var(--oa-text-sub)' }}>{s.title}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="oa-year-footer" style={{ paddingTop: '10px' }}>
                      <span className="oa-tabular">DSAT Marathon ครบ 3 ชุด ({dsatMockCount} ข้อ)</span>
                      <div style={{ display: 'inline-flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="oa-inline-link"
                          onClick={() =>
                            handleStart({
                              category: LAW_CATEGORY,
                              count: dsatMockCount,
                              mode: 'exam',
                              ordered: true,
                              part: 'law',
                              year: '',
                              source_exam: 'DSAT Mock Law',
                              exam_origin: 'dsat_mock',
                            })
                          }
                        >
                          มาราธอน {dsatMockCount} ข้อ <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  </article>

                  {/* Card 2: Mock Test 70 (30 ข้อ, scheduled gate) + Mock Law ชุด 4 (30 ข้อ) */}
                  <article className="oa-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                          <span className="oa-badge oa-badge-warn oa-tabular">
                            รอบจำลองปี 2570 · {aiLawMockCount || 60} ข้อ
                          </span>
                          <span className={`oa-badge ${mock70TimeLeft.isExpired ? 'oa-badge-pass' : 'oa-badge-track'} oa-tabular`}>
                            {mock70TimeLeft.isPassed ? (
                              <>
                                <Clock size={12} /> เปิดทำย้อนหลังได้ทันที
                              </>
                            ) : mock70TimeLeft.isExpired ? (
                              <>
                                <Flame size={12} /> เปิดห้องสอบแล้ว
                              </>
                            ) : (
                              <>
                                <Lock size={12} /> เปิดสอบ 26 ก.ย. 69 · 13:00 น.
                              </>
                            )}
                          </span>
                        </div>
                        <h3 style={{ fontSize: '16.5px', fontWeight: 700, margin: '0 0 3px', color: 'var(--oa-text)' }}>
                          Mock Test 70 &amp; Mock Law ชุดที่ 4
                        </h3>
                        <p className="oa-tabular" style={{ fontSize: '13px', color: 'var(--oa-text-sub)', margin: 0 }}>
                          ชุดจำลองเสมือนจริงชุดละ 30 ข้อ (10 STEMs) ·{' '}
                          {mock70TimeLeft.isPassed
                            ? `ผ่านรอบสอบมาแล้ว (${formatElapsedSinceExam(mock70TimeLeft)})`
                            : `เหลือเวลา ${mock70TimeLeft.days} วัน ${String(mock70TimeLeft.hours).padStart(2, '0')}:${String(mock70TimeLeft.minutes).padStart(2, '0')} ชม.`}
                        </p>
                      </div>

                      {/* Mock 70 Block */}
                      <div
                        style={{
                          padding: '14px',
                          borderRadius: '10px',
                          background: 'var(--oa-well)',
                          border: '1px solid var(--oa-border)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--oa-text)' }}>
                              Mock Test 70 (จำลอง 2570 · 30 ข้อ)
                            </div>
                            <div className="oa-tabular" style={{ fontSize: '12px', color: 'var(--oa-text-muted)' }}>
                              10 STEMs · เกณฑ์ผ่าน 60% (18/30 ข้อ) · จับเวลา 60 นาที
                            </div>
                          </div>
                          <button
                            type="button"
                            className="oa-btn-ghost"
                            style={{ padding: '0 10px', fontSize: '12px' }}
                            onClick={() => setShowMock70Stems((prev) => !prev)}
                            aria-expanded={showMock70Stems}
                          >
                            {showMock70Stems ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            <span>10 STEMs</span>
                          </button>
                        </div>

                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="oa-btn-primary"
                            style={{ flex: 1 }}
                            onClick={() =>
                              handleStart({
                                category: LAW_CATEGORY,
                                count: 30,
                                mode: 'exam',
                                ordered: true,
                                part: 'law',
                                year: '',
                                source_exam: 'NL Law 2570 (Mock Test 70).pdf',
                                exam_origin: 'ai_mock',
                                targetExamId: 'mock-law-2570',
                              })
                            }
                          >
                            {mock70TimeLeft.isExpired ? <PlayCircle size={15} /> : <Lock size={15} />}
                            <span>สอบ Mock 70 (30)</span>
                          </button>
                          <button
                            type="button"
                            className="oa-btn-secondary"
                            style={{ flex: 1 }}
                            onClick={() =>
                              handleStart({
                                category: LAW_CATEGORY,
                                count: 30,
                                mode: 'practice',
                                ordered: true,
                                part: 'law',
                                year: '',
                                source_exam: 'NL Law 2570 (Mock Test 70).pdf',
                                exam_origin: 'ai_mock',
                                targetExamId: 'mock-law-2570',
                              })
                            }
                          >
                            <BookOpen size={15} />
                            <span>ฝึกซ้อม</span>
                          </button>
                        </div>

                        {showMock70Stems && (
                          <div
                            className="animate-fade-in"
                            style={{
                              padding: '10px 12px',
                              borderRadius: '8px',
                              background: 'var(--oa-surface)',
                              border: '1px solid var(--oa-border)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                              maxHeight: '220px',
                              overflowY: 'auto',
                              fontSize: '12.5px',
                            }}
                          >
                            {MOCK70_STEMS.map((item) => (
                              <div
                                key={item.stem}
                                style={{ paddingBottom: '5px', borderBottom: '1px solid var(--oa-border)' }}
                              >
                                <strong className="oa-tabular" style={{ color: 'var(--oa-track-ink)' }}>
                                  STEM {item.stem} ({item.qRange}):
                                </strong>{' '}
                                <span style={{ color: 'var(--oa-text)' }}>{item.title}</span>
                                <div style={{ fontSize: '11.5px', color: 'var(--oa-text-muted)' }}>
                                  {item.law}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Mock Law ชุดที่ 4 Block */}
                      <div
                        style={{
                          padding: '14px',
                          borderRadius: '10px',
                          background: 'var(--oa-well)',
                          border: '1px solid var(--oa-border)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--oa-text)' }}>
                            Mock กฎหมายเสริม ชุดที่ 4 (30 ข้อ)
                          </div>
                          <div className="oa-tabular" style={{ fontSize: '12px', color: 'var(--oa-text-muted)' }}>
                            สถานพยาบาล, CDEC, สิทธิผู้ป่วย, PDPA &amp; DVI · IDs 2490–2519
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="oa-btn-secondary"
                            style={{ flex: 1 }}
                            onClick={() =>
                              handleStart({
                                category: LAW_CATEGORY,
                                count: 30,
                                mode: 'exam',
                                ordered: true,
                                part: 'law',
                                year: '',
                                source_exam: 'DSAT Mock Law ชุดที่ 4 (2570)',
                                exam_origin: 'ai_mock',
                              })
                            }
                          >
                            <PlayCircle size={15} /> สอบชุด 4 (30)
                          </button>
                          <button
                            type="button"
                            className="oa-btn-secondary"
                            style={{ flex: 1 }}
                            onClick={() =>
                              handleStart({
                                category: LAW_CATEGORY,
                                count: 30,
                                mode: 'practice',
                                ordered: true,
                                part: 'law',
                                year: '',
                                source_exam: 'DSAT Mock Law ชุดที่ 4 (2570)',
                                exam_origin: 'ai_mock',
                              })
                            }
                          >
                            <BookOpen size={15} /> ฝึกซ้อม
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="oa-year-footer" style={{ paddingTop: '10px' }}>
                      <span>รองรับระบบ Scheduled Exam Gate</span>
                      {onOpenScheduleModal && (
                        <button
                          type="button"
                          className="oa-inline-link"
                          onClick={onOpenScheduleModal}
                        >
                          ดูกำหนดการ ศ.ป.ท. <ChevronRight size={14} />
                        </button>
                      )}
                    </div>
                  </article>
                </div>

                {/* Bottom Section: Real Past-Year Law Exams (7 Years, 151 Questions) */}
                <hr className="oa-section-divider" />

                <div className="oa-section-head">
                  <div>
                    <h2 className="oa-section-title oa-tabular">
                      คลังข้อสอบจริง ศ.ป.ท. ย้อนหลัง {lawYears.length || 7} ปี ({totalLawReal || 151} ข้อ)
                    </h2>
                    <div className="oa-section-sub oa-tabular">
                      คัดแยกเฉพาะข้อสอบจริง {formatYearRange(lawYears, 'พ.ศ. 2563–2569')} (ตัวเลขตรงฐานข้อมูลจริง)
                    </div>
                  </div>
                  <button
                    type="button"
                    className="oa-btn-secondary oa-tabular"
                    onClick={() =>
                      handleStart(
                        LAW_CATEGORY,
                        '',
                        totalLawReal || 151,
                        'practice',
                        false,
                        false,
                        'law',
                        '',
                        '',
                        'real_exam'
                      )
                    }
                  >
                    ฝึกข้อสอบจริงทั้งหมด {totalLawReal || 151} ข้อ
                  </button>
                </div>

                <div className="oa-year-grid">
                  {lawYears.map((y, idx) => {
                    const isLatest = idx === 0 || String(y.year) === '2569';
                    return (
                      <article
                        key={y.year}
                        className={`oa-card oa-card-interactive oa-year-card ${isLatest ? 'oa-card-featured' : ''}`}
                      >
                        <div className="oa-year-card-top">
                          <div>
                            <div className="oa-year-title oa-tabular">กฎหมาย ปี พ.ศ. {y.year}</div>
                            <div className="oa-year-sub">
                              {LAW_YEAR_NOTES[String(y.year)] || 'ข้อสอบจริง ศ.ป.ท.'}
                            </div>
                          </div>
                          <span className="oa-year-count oa-tabular">{y.law_count} ข้อ</span>
                        </div>

                        <div className="oa-year-actions">
                          <button
                            type="button"
                            className="oa-year-action-btn"
                            onClick={() =>
                              handleStart(
                                LAW_CATEGORY,
                                '',
                                y.law_count,
                                'exam',
                                true,
                                false,
                                'law',
                                y.year,
                                '',
                                'real_exam'
                              )
                            }
                          >
                            จับเวลา 60 นาที
                          </button>
                          <button
                            type="button"
                            className="oa-year-action-btn"
                            onClick={() =>
                              handleStart(
                                LAW_CATEGORY,
                                '',
                                y.law_count,
                                'practice',
                                true,
                                false,
                                'law',
                                y.year,
                                '',
                                'real_exam'
                              )
                            }
                          >
                            ฝึกพร้อมเฉลย
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            VIEW: PRACTICE BY SUBJECT & CUSTOM EXAM BUILDER
        ══════════════════════════════════════════════════════════ */}
        {(activeTab === 'practice' || activeTab === 'custom') && (
          <div className="animate-fade-in">
            <div className="oa-mode-bar">
              <div className="oa-seg-control" role="tablist" aria-label="สลับโหมดฝึกซ้อม">
                <button
                  type="button"
                  role="tab"
                  aria-selected={practiceSubMode === 'cats'}
                  className={`oa-seg-btn ${practiceSubMode === 'cats' ? 'active' : ''}`}
                  onClick={() => {
                    setPracticeSubMode('cats');
                    if (activeTab === 'custom') setActiveTab('practice');
                  }}
                >
                  <BookOpen size={15} />
                  <span>ฝึกแยกตาม{isLaw ? ' 4 หมวดกฎหมาย' : ' 10 สาขาวิชา'}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={practiceSubMode === 'custom'}
                  className={`oa-seg-btn ${practiceSubMode === 'custom' ? 'active' : ''}`}
                  onClick={() => {
                    setPracticeSubMode('custom');
                    if (activeTab === 'custom') setActiveTab('practice');
                  }}
                >
                  <Settings2 size={15} />
                  <span>จัดชุดข้อสอบเอง (Custom Builder)</span>
                </button>
              </div>
              <span className="oa-section-sub oa-tabular">
                ขอบเขตปัจจุบัน: {trackMeta.short} ({trackMeta.totalLabel} ข้อ)
              </span>
            </div>

            {practiceSubMode === 'cats' ? (
              isLaw ? (
                /* ── LAW 4 TASKS PRACTICE GRID ── */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="oa-cat-grid">
                    {lawPracticeTasks.map((tItem) => {
                      const tName = typeof tItem === 'string' ? tItem : tItem.task;
                      const tCount = typeof tItem === 'object' ? tItem.count || 0 : 0;
                      return (
                        <article key={tName} className="oa-card oa-card-interactive oa-cat-card">
                          <div className="oa-cat-info">
                            <div className="oa-cat-name">{tName}</div>
                            <div className="oa-cat-meta oa-tabular">
                              <span>{tCount > 0 ? `${tCount} ข้อในคลังจริง` : 'หมวดกฎหมาย ศ.ป.ท.'}</span>
                              <span>·</span>
                              <span>NL กฎหมาย</span>
                            </div>
                          </div>
                          <div className="oa-cat-actions">
                            <button
                              type="button"
                              className="oa-btn-secondary"
                              style={{ padding: '0 12px', fontSize: '12.5px' }}
                              onClick={() =>
                                handleStart(
                                  LAW_CATEGORY,
                                  tName,
                                  tCount > 0 ? Math.min(tCount, 20) : 20,
                                  'exam',
                                  false,
                                  false,
                                  'law',
                                  ''
                                )
                              }
                            >
                              สอบ
                            </button>
                            <button
                              type="button"
                              className="oa-btn-track-soft oa-tabular"
                              style={{ padding: '0 12px', fontSize: '12.5px' }}
                              onClick={() =>
                                handleStart(
                                  LAW_CATEGORY,
                                  tName,
                                  tCount > 0 ? Math.min(tCount, 20) : 20,
                                  'practice',
                                  false,
                                  false,
                                  'law',
                                  ''
                                )
                              }
                            >
                              ฝึก {tCount > 0 ? Math.min(tCount, 20) : 20}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  <div
                    className="oa-card"
                    style={{
                      padding: '16px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--oa-text)' }}>
                        ต้องการทบทวนตัวเลขสำคัญและ Flashcards ก่อนฝึกโจทย์?
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--oa-text-sub)' }}>
                        เปิดสรุป 10 นาทีสุดท้าย ผัง 5 เสาหลัก และ 48 Flashcards กฎหมายได้ทันที
                      </div>
                    </div>
                    <button
                      type="button"
                      className="oa-btn-track-soft"
                      onClick={() => setActiveTab('study_hub')}
                    >
                      <Scale size={15} /> เปิดคลังสรุปกฎหมาย
                    </button>
                  </div>
                </div>
              ) : (
                /* ── NL 1 (10 BASIC SCIENCE) or NL 2 (10 CLINICAL, EXCLUDING LAW) ── */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {(isNL1 ? NL1_DOMAIN_GROUPS : NL2_DOMAIN_GROUPS).map((grp) => {
                    const items = grp.categoryNames
                      .map((cName) => {
                        const found = safeStats.find((s) => s.category === cName);
                        return { category: cName, count: found ? found.count : 0 };
                      })
                      .filter((item) => isNL1 || item.count > 0);
                    if (items.length === 0) return null;
                    const groupTotal = items.reduce((a, b) => a + b.count, 0);

                    return (
                      <section key={grp.id}>
                        <div className="oa-section-head" style={{ marginBottom: '10px' }}>
                          <div>
                            <h2 className="oa-section-title" style={{ fontSize: '15px' }}>
                              {grp.title}
                            </h2>
                            <div className="oa-section-sub">{grp.sub}</div>
                          </div>
                          <span className="oa-badge oa-badge-track oa-tabular">{groupTotal} ข้อ</span>
                        </div>

                        <div className="oa-cat-grid">
                          {items.map((stat) => {
                            const subtasks = categoryTasks[stat.category] || [];
                            return (
                              <article
                                key={stat.category}
                                className="oa-card oa-card-interactive oa-cat-card"
                              >
                                <div className="oa-cat-info">
                                  <div className="oa-cat-name">{stat.category}</div>
                                  <div className="oa-cat-meta oa-tabular">
                                    <span>{stat.count} ข้อ</span>
                                    <span>·</span>
                                    <span>{grp.domainShort}</span>
                                  </div>
                                </div>
                                <div className="oa-cat-actions">
                                  {subtasks.length > 0 && (
                                    <button
                                      type="button"
                                      className="oa-btn-secondary oa-tabular"
                                      style={{ padding: '0 11px', fontSize: '12.5px' }}
                                      onClick={() =>
                                        setActiveCategoryModal({
                                          name: stat.category,
                                          count: stat.count,
                                          color: 'var(--oa-track-ink)',
                                          bg: 'var(--oa-track-tint)',
                                          borderColor: 'var(--oa-track-border)',
                                          isLaw: false,
                                          tasks: subtasks,
                                        })
                                      }
                                      title={`เลือกฝึกตาม${isNL1 ? ' Section ' : 'สมรรถนะ'}ของ ${stat.category}`}
                                    >
                                      {isNL1 ? 'Sections' : 'Tasks'} ({subtasks.length})
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className="oa-btn-secondary"
                                    disabled={stat.count === 0}
                                    style={{ padding: '0 11px', fontSize: '12.5px' }}
                                    onClick={() =>
                                      handleStart(
                                        stat.category,
                                        '',
                                        Math.min(stat.count, 20),
                                        'exam',
                                        false,
                                        false,
                                        '',
                                        ''
                                      )
                                    }
                                  >
                                    สอบ
                                  </button>
                                  <button
                                    type="button"
                                    className="oa-btn-track-soft oa-tabular"
                                    disabled={stat.count === 0}
                                    style={{ padding: '0 11px', fontSize: '12.5px' }}
                                    onClick={() =>
                                      handleStart(
                                        stat.category,
                                        '',
                                        Math.min(stat.count, 20),
                                        'practice',
                                        false,
                                        false,
                                        '',
                                        ''
                                      )
                                    }
                                  >
                                    ฝึก {Math.min(stat.count || 20, 20)}
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                </div>
              )
            ) : (
              /* ── CUSTOM EXAM BUILDER (TRACK-SCOPED, ALL CONTROLS PRESERVED) ── */
              <div className="oa-card" style={{ padding: '22px', maxWidth: '820px' }}>
                <div style={{ marginBottom: '18px' }}>
                  <h2 className="oa-section-title" style={{ marginBottom: '4px' }}>
                    <Settings2 size={17} style={{ color: 'var(--oa-track-ink)' }} />
                    <span>จัดชุดข้อสอบแบบกำหนดเอง ({trackMeta.short})</span>
                  </h2>
                  <p className="oa-section-sub">
                    เลือกสาขา สมรรถนะ/Section ปี พ.ศ. จำนวนข้อ (1–500) และรูปแบบจับเวลาหรือฝึกซ้อมได้อิสระ
                  </p>
                </div>

                <div className="oa-two-col-grid" style={{ marginBottom: '18px' }}>
                  {/* Category Select */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
                    <label htmlFor="oa-custom-cat" style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--oa-text-sub)' }}>
                      {isLaw ? 'หมวดวิชา (สนามกฎหมาย)' : 'วิชา / สาขา'}
                    </label>
                    <select
                      id="oa-custom-cat"
                      className="oa-select"
                      style={{ width: '100%', maxWidth: '100%', minWidth: 0 }}
                      value={isLaw ? LAW_CATEGORY : selectedCategory}
                      disabled={isLaw}
                      onChange={(e) => handleCategorySelect(e.target.value)}
                    >
                      {!isLaw && (
                        <option value="">
                          ทุกสาขาใน {trackMeta.short} ({trackMeta.totalLabel} ข้อ)
                        </option>
                      )}
                      {customCategories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Task / Section Select */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
                    <label htmlFor="oa-custom-task" style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--oa-text-sub)' }}>
                      {isNL1
                        ? 'หมวด Section (ศ.ป.ท. NL1)'
                        : isLaw
                          ? 'หมวดกฎหมาย (4 หมวด)'
                          : 'ทักษะวิชาชีพ (Clinical Task)'}
                    </label>
                    <select
                      id="oa-custom-task"
                      className="oa-select"
                      style={{ width: '100%', maxWidth: '100%', minWidth: 0 }}
                      value={selectedTask}
                      onChange={(e) => setSelectedTask(e.target.value)}
                    >
                      <option value="">
                        {isNL1
                          ? 'ทุก Section (ทั้งหมด)'
                          : isLaw
                            ? 'ทุกหมวดกฎหมาย (ทั้งหมด)'
                            : 'ทุก Task (ทั้งหมด)'}
                      </option>
                      {customTasksList.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Year Select */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
                    <label htmlFor="oa-custom-year" style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--oa-text-sub)' }}>
                      ปีข้อสอบ (พ.ศ.)
                    </label>
                    <select
                      id="oa-custom-year"
                      className="oa-select"
                      style={{ width: '100%', maxWidth: '100%', minWidth: 0 }}
                      value={customYear}
                      onChange={(e) => setCustomYear(e.target.value)}
                    >
                      <option value="">ทุกปีการศึกษา (ทั้งหมด)</option>
                      {customYearsList.map((yData) => (
                        <option key={yData.year} value={yData.year}>
                          พ.ศ. {yData.year}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Question Count + Quick Presets */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
                    <label htmlFor="oa-custom-count" style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--oa-text-sub)' }}>
                      จำนวนข้อ (1–500)
                    </label>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <input
                        id="oa-custom-count"
                        type="number"
                        className="oa-input oa-tabular"
                        style={{ width: '96px', maxWidth: '100%', fontSize: '16px' }}
                        value={questionCount}
                        min="1"
                        max="500"
                        onChange={(e) => {
                          const v = Math.max(1, Math.min(500, Number(e.target.value) || 1));
                          setQuestionCount(v);
                        }}
                      />
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {[10, 20, 30, 75, 150].map((n) => (
                          <button
                            key={n}
                            type="button"
                            className={`oa-year-action-btn oa-tabular ${
                              questionCount === n ? 'oa-btn-track-soft' : ''
                            }`}
                            style={{ minWidth: '44px', padding: '0 12px' }}
                            onClick={() => setQuestionCount(n)}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    paddingTop: '16px',
                    borderTop: '1px solid var(--oa-border)',
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="oa-section-sub oa-tabular">
                    เวลาสอบโดยประมาณ: <strong>{Math.round((questionCount || 1) * 1.4)} นาที</strong>{' '}
                    (1.4 นาที/ข้อ)
                  </span>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="oa-btn-primary"
                      onClick={() =>
                        handleStart(
                          isLaw ? LAW_CATEGORY : selectedCategory,
                          selectedTask,
                          questionCount,
                          'exam',
                          false,
                          isNL2 && !selectedCategory,
                          isLaw ? 'law' : '',
                          customYear
                        )
                      }
                    >
                      <PlayCircle size={16} /> เริ่มสอบ (Exam Mode)
                    </button>
                    <button
                      type="button"
                      className="oa-btn-secondary"
                      onClick={() =>
                        handleStart(
                          isLaw ? LAW_CATEGORY : selectedCategory,
                          selectedTask,
                          questionCount,
                          'practice',
                          false,
                          isNL2 && !selectedCategory,
                          isLaw ? 'law' : '',
                          customYear
                        )
                      }
                    >
                      <BookOpen size={16} /> ฝึกซ้อม (Practice Mode)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            VIEW: STUDY HUB (TRACK-ADAPTIVE: NL2 Lectures / Law Hub / NL1 Empty)
        ══════════════════════════════════════════════════════════ */}
        {activeTab === 'study_hub' && (
          <div className="animate-fade-in">
            {isNL2 ? (
              <Suspense
                fallback={
                  <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                    กำลังโหลดคลังเลกเชอร์คลินิก...
                  </div>
                }
              >
                <ClinicalStudyHub
                  embedded={true}
                  sectionView="lectures"
                  onStartExam={handleStart}
                  onOpenAuthModal={onOpenAuthModal}
                  initialTopicId={studyHubLaunch.topicId}
                  initialClassroomTab={studyHubLaunch.classroomTab}
                  initialHubMode={studyHubLaunch.hubMode}
                  initialSpecialty={studyHubInitialSpecialty}
                  onSwitchToLaw={() => handleTrackSwitch('law', 'study_hub')}
                  onOpenLabMode={(labMode) => {
                    setLabLaunch({ hubMode: labMode || 'visual_atlas' });
                    setActiveTab('labs');
                  }}
                />
              </Suspense>
            ) : isLaw ? (
              <Suspense
                fallback={
                  <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                    กำลังโหลดคลังสรุปกฎหมายและ Flashcards...
                  </div>
                }
              >
                <LawStudyHub
                  embedded={true}
                  realLawCount={totalLawReal || null}
                  totalLawCount={totalLawAll || null}
                  years={lawYears}
                  onBack={() => setActiveTab('fullExam')}
                  onStartExam={handleStart}
                />
              </Suspense>
            ) : (
              /* Honest NL 1 Empty State (Zero fake lectures!) */
              <div
                className="oa-card"
                style={{
                  padding: '32px 24px',
                  maxWidth: '680px',
                  margin: '8px auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                <span className="oa-badge oa-badge-track" style={{ width: 'fit-content' }}>
                  NL 1 · 10 สาขาวิทยาศาสตร์พื้นฐาน
                </span>
                <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: 'var(--oa-text)' }}>
                  คลังสรุป NL 1 กำลังพัฒนา
                </h2>
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--oa-text-sub)', lineHeight: 1.65 }}>
                  ขณะนี้ระบบกำลังเรียบเรียงสรุปเนื้อหาจากข้อสอบจริง NL 1 ทั้ง 10 หมวดวิทยาศาสตร์การแพทย์และทันตกรรมพื้นฐาน
                  ระหว่างนี้คุณสามารถฝึกทำข้อสอบจริงย้อนหลังครบ {safeYears.length || 9} ปี ({totalNL1Real.toLocaleString()} ข้อ)
                  และดูสัดส่วนพิมพ์เขียว TOS ได้ทันที
                </p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', paddingTop: '6px' }}>
                  <button
                    type="button"
                    className="oa-btn-primary"
                    onClick={() => setActiveTab('fullExam')}
                  >
                    <Target size={16} /> ไปสนามสอบ {safeYears.length || 9} ปี
                  </button>
                  <button
                    type="button"
                    className="oa-btn-secondary"
                    onClick={() => setActiveTab('practice')}
                  >
                    <BookOpen size={16} /> ฝึก 10 สาขาพื้นฐาน
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            VIEW: INTERACTIVE LABS (NL 2: VisualAtlas / Calc / Cloze / MistakeClinic)
        ══════════════════════════════════════════════════════════ */}
        {activeTab === 'labs' && (
          <div className="animate-fade-in">
            {isNL2 ? (
              <Suspense
                fallback={
                  <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                    กำลังโหลดห้องฝึก Labs...
                  </div>
                }
              >
                <ClinicalStudyHub
                  embedded={true}
                  sectionView="labs"
                  initialHubMode={labLaunch.hubMode}
                  onStartExam={handleStart}
                  onOpenAuthModal={onOpenAuthModal}
                  onSwitchToLaw={() => handleTrackSwitch('law', 'study_hub')}
                  onOpenLectureTopic={(topicId, nextTab) =>
                    handleOpenStudyTopic(topicId, nextTab || 'synthesized', 'exam_topics')
                  }
                />
              </Suspense>
            ) : (
              <div className="oa-card" style={{ padding: '28px 24px', maxWidth: '620px', margin: '8px auto' }}>
                <h2 className="oa-section-title" style={{ marginBottom: '6px' }}>
                  ห้องฝึกทักษะคลินิก (Interactive Labs) อยู่ในสนาม NL 2
                </h2>
                <p className="oa-section-sub" style={{ marginBottom: '16px' }}>
                  Visual Atlas (112 ภาพ), Calc Simulator, Cloze &amp; กับดัก 25 วิ และ Mistake Clinic ออกแบบสำหรับเตรียมสอบคลินิก NL 2
                </p>
                <button
                  type="button"
                  className="oa-btn-primary"
                  onClick={() => handleTrackSwitch('nl2', 'labs')}
                >
                  <FlaskConical size={16} /> เปิดห้องฝึก Labs ในสนาม NL 2
                </button>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            VIEW: INTERACTIVE MIND MAP (NL 2 & LAW: All 11 Specialties + Active Recall)
        ══════════════════════════════════════════════════════════ */}
        {activeTab === 'mind_map' && (
          <div className="animate-fade-in">
            {isNL2 || isLaw ? (
              <Suspense
                fallback={
                  <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                    กำลังโหลด Mind Map เจาะลึก 11 สาขา...
                  </div>
                }
              >
                <NL2MindMapHub
                  initialTab={isLaw ? 'law' : 'endo'}
                  onStartExam={handleStart}
                  onOpenVisualAtlas={(suiteId) => {
                    if (suiteId) setVisualAtlasSuite(suiteId);
                    setActiveTab('visual_atlas');
                  }}
                />
              </Suspense>
            ) : (
              <div className="oa-card" style={{ padding: '28px 24px', maxWidth: '620px', margin: '8px auto' }}>
                <h2 className="oa-section-title" style={{ marginBottom: '6px' }}>
                  Mind Map เจาะลึก 11 สาขา (Active Recall) อยู่ในสนาม NL 2
                </h2>
                <p className="oa-section-sub" style={{ marginBottom: '16px' }}>
                  รวมผังเชื่อมโยงกลไก ตารางแยกโรค 13 หัวข้อค้างออก 2570 และกับดักข้อสอบจริงครบทั้ง 11 สาขาคลินิกและกฎหมาย
                </p>
                <button
                  type="button"
                  className="oa-btn-primary"
                  onClick={() => handleTrackSwitch('nl2', 'mind_map')}
                >
                  <GitBranch size={16} /> เปิด Mind Map 11 สาขาใน NL 2
                </button>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            VIEW: VISUAL ATLAS & 3D MOTION LAB (#/nl2/atlas · #/law/atlas · #/nl1/atlas)
        ══════════════════════════════════════════════════════════ */}
        {activeTab === 'visual_atlas' && (
          <div className="animate-fade-in">
            <Suspense
              fallback={
                <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                  กำลังโหลด Visual Atlas &amp; 3D Motion Lab (11 ชุด)...
                </div>
              }
            >
              <VisualAtlas3DHub
                activeTrack={track}
                initialSuite={visualAtlasSuite}
                onStartExam={handleStart}
                onOpenMindMap={(tabId) => {
                  setActiveTab('mind_map');
                }}
                onOpenCram={() => setActiveTab('cram')}
              />
            </Suspense>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            VIEW: EXAM-DAY 60-MIN SURVIVAL CRAM (#/nl2/cram)
        ══════════════════════════════════════════════════════════ */}
        {activeTab === 'cram' && (
          <div className="animate-fade-in">
            {isNL2 || isLaw ? (
              <Suspense
                fallback={
                  <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                    กำลังโหลดคัมภีร์หน้าห้องสอบ 60 นาทีสุดท้าย...
                  </div>
                }
              >
                <NL2ExamDayCram onOpenMindMap={() => setActiveTab('mind_map')} />
              </Suspense>
            ) : (
              <div className="oa-card" style={{ padding: '28px 24px', maxWidth: '620px', margin: '8px auto' }}>
                <h2 className="oa-section-title" style={{ marginBottom: '6px' }}>
                  คัมภีร์หน้าห้องสอบ 60 นาทีสุดท้าย อยู่ในสนาม NL 2
                </h2>
                <button
                  type="button"
                  className="oa-btn-primary"
                  onClick={() => handleTrackSwitch('nl2', 'cram')}
                >
                  <Zap size={16} /> เปิดคัมภีร์หน้าห้องสอบ NL 2
                </button>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            VIEW: TOS ANALYTICS (TRACK-SCOPED)
        ══════════════════════════════════════════════════════════ */}
        {activeTab === 'tos_analytics' && (
          <div className="animate-fade-in">
            <Suspense
              fallback={
                <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                  กำลังโหลด TOS Analytics...
                </div>
              }
            >
              <TOSAnalytics
                activeTrack={track}
                examLevel={apiExamLevel}
                onStartPractice={handleStartPracticeQuestions}
                onOpenTopic={
                  isNL2
                    ? (topicId) => handleOpenStudyTopic(topicId, 'synthesized', 'exam_topics')
                    : undefined
                }
              />
            </Suspense>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            SHARED UTILITY VIEWS (ZERO LOST FEATURES)
        ══════════════════════════════════════════════════════════ */}
        {activeTab === 'search' && (
          <div className="animate-fade-in">
            <Suspense
              fallback={
                <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                  กำลังโหลดระบบค้นหา...
                </div>
              }
            >
              <SearchPanel
                activeTrack={track}
                examLevel={apiExamLevel}
                categories={categories?.categories}
                onStartPractice={handleStartPracticeQuestions}
              />
            </Suspense>
          </div>
        )}

        {activeTab === 'bookmarks' && (
          <div className="animate-fade-in">
            {user ? (
              <Suspense
                fallback={
                  <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                    กำลังโหลดบุ๊กมาร์ก...
                  </div>
                }
              >
                <BookmarksPanel
                  examLevel={apiExamLevel}
                  onStartPractice={handleStartPracticeQuestions}
                />
              </Suspense>
            ) : (
              <div className="oa-card" style={{ padding: '28px', textAlign: 'center' }}>
                <p style={{ margin: '0 0 14px', color: 'var(--oa-text-sub)' }}>
                  เข้าสู่ระบบเพื่อดูข้อสอบที่บันทึกบุ๊กมาร์กและโน้ตส่วนตัวของคุณ
                </p>
                {onOpenAuthModal && (
                  <button type="button" className="oa-btn-primary" onClick={onOpenAuthModal}>
                    เข้าสู่ระบบ
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="animate-fade-in">
            <Suspense
              fallback={
                <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                  กำลังโหลด Leaderboard...
                </div>
              }
            >
              <Leaderboard
                examLevel={apiExamLevel}
                onStartMock={() =>
                  onStart({
                    exam_level: apiExamLevel,
                    category: isLaw ? LAW_CATEGORY : '',
                    task: '',
                    count: isLaw ? 30 : 100,
                    mode: 'exam',
                    clinical_only: isNL2,
                    examType: 'mock',
                  })
                }
              />
            </Suspense>
          </div>
        )}

        {activeTab === 'myreports' && (
          <div className="animate-fade-in">
            {user ? (
              <Suspense
                fallback={
                  <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                    กำลังโหลดประวัติแจ้งปัญหา...
                  </div>
                }
              >
                <MyReports />
              </Suspense>
            ) : (
              <div className="oa-card" style={{ padding: '28px', textAlign: 'center' }}>
                <p style={{ margin: '0 0 14px', color: 'var(--oa-text-sub)' }}>
                  เข้าสู่ระบบเพื่อตรวจสอบสถานะรายการแจ้งปัญหาข้อสอบของคุณ
                </p>
                {onOpenAuthModal && (
                  <button type="button" className="oa-btn-primary" onClick={onOpenAuthModal}>
                    เข้าสู่ระบบ
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'admin' && user && user.role === 'admin' && (
          <div className="animate-fade-in">
            <Suspense
              fallback={
                <div className="oa-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--oa-text-muted)' }}>
                  กำลังโหลดหน้าผู้ดูแลระบบ...
                </div>
              }
            >
              <AdminPanel />
            </Suspense>
          </div>
        )}

        {activeTab === 'mystats' && (
          <div className="animate-fade-in">
            {!user ? (
              <div className="oa-card" style={{ padding: '28px', textAlign: 'center' }}>
                <p style={{ margin: '0 0 14px', color: 'var(--oa-text-sub)' }}>
                  เข้าสู่ระบบเพื่อดูประวัติการทำข้อสอบและความแม่นยำรายสาขา
                </p>
                {onOpenAuthModal && (
                  <button type="button" className="oa-btn-primary" onClick={onOpenAuthModal}>
                    เข้าสู่ระบบ
                  </button>
                )}
              </div>
            ) : (
              <div className="oa-card" style={{ padding: '22px' }}>
                <div className="oa-section-head" style={{ marginBottom: '18px' }}>
                  <div>
                    <h2 className="oa-section-title">
                      สถิติส่วนตัวของคุณ {user?.username} ({trackMeta.short})
                    </h2>
                    <div className="oa-section-sub">
                      สลับสนามสอบด้านบนเพื่อดูสถิติแยกตาม NL 1, NL 2 คลินิก และ NL กฎหมาย
                    </div>
                  </div>
                  {onOpenAccountModal && (
                    <button
                      type="button"
                      className="oa-btn-secondary"
                      onClick={() => onOpenAccountModal('profile')}
                    >
                      ตั้งเป้าหมายสอบ
                    </button>
                  )}
                </div>

                {!userStats ? (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--oa-text-muted)' }}>
                    กำลังโหลดข้อมูลสถิติ...
                  </div>
                ) : (
                  <>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                        gap: '12px',
                        marginBottom: '22px',
                      }}
                    >
                      <div className="oa-card" style={{ padding: '18px', textAlign: 'center', boxShadow: 'none', background: 'var(--oa-well)' }}>
                        <div className="oa-tabular" style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--oa-text)' }}>
                          {userStats.total_sessions}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--oa-text-muted)', marginTop: '2px' }}>
                          จำนวนครั้งที่ทำข้อสอบ ({apiExamLevel.toUpperCase()})
                        </div>
                      </div>
                      <div className="oa-card" style={{ padding: '18px', textAlign: 'center', boxShadow: 'none', background: 'var(--oa-well)' }}>
                        <div className="oa-tabular" style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--oa-track-ink)' }}>
                          {userStats.total_questions_answered}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--oa-text-muted)', marginTop: '2px' }}>
                          จำนวนข้อที่ตอบทั้งหมด
                        </div>
                      </div>
                      <div className="oa-card" style={{ padding: '18px', textAlign: 'center', boxShadow: 'none', background: 'var(--oa-well)' }}>
                        <div
                          className="oa-tabular"
                          style={{
                            fontSize: '1.85rem',
                            fontWeight: 700,
                            color:
                              userStats.overall_accuracy >= 60
                                ? 'var(--oa-status-pass)'
                                : 'var(--oa-status-warn)',
                          }}
                        >
                          {userStats.overall_accuracy}%
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--oa-text-muted)', marginTop: '2px' }}>
                          ความแม่นยำรวม (เกณฑ์ผ่าน 60%)
                        </div>
                      </div>
                    </div>

                    <h3 className="oa-section-title" style={{ fontSize: '15px', marginBottom: '12px' }}>
                      สถิติแยกตามรายวิชา ({trackMeta.short})
                    </h3>
                    <div className="oa-cat-grid">
                      {scopedUserCategoryStats.map((cat, idx) => {
                        const isPass = cat.accuracy >= 60;
                        return (
                          <div
                            key={`${cat.category}-${idx}`}
                            className="oa-card"
                            style={{
                              padding: '14px 16px',
                              boxShadow: 'none',
                              borderLeft: `3px solid ${
                                isPass ? 'var(--oa-status-pass)' : 'var(--oa-status-danger)'
                              }`,
                            }}
                          >
                            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--oa-text)', marginBottom: '6px' }}>
                              {cat.category}
                            </div>
                            <div
                              className="oa-tabular"
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: '12.5px',
                                color: 'var(--oa-text-muted)',
                                marginBottom: '8px',
                              }}
                            >
                              <span>
                                ตอบถูก {cat.correct}/{cat.total} ข้อ
                              </span>
                              <span
                                style={{
                                  fontWeight: 700,
                                  color: isPass ? 'var(--oa-status-pass)' : 'var(--oa-status-danger)',
                                }}
                              >
                                {cat.accuracy}%
                              </span>
                            </div>
                            <div style={{ height: '6px', background: 'var(--oa-well)', borderRadius: '99px', overflow: 'hidden' }}>
                              <div
                                style={{
                                  height: '100%',
                                  width: `${cat.accuracy}%`,
                                  background: isPass ? 'var(--oa-status-pass)' : 'var(--oa-status-danger)',
                                  borderRadius: '99px',
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                      {scopedUserCategoryStats.length === 0 && (
                        <div
                          style={{
                            color: 'var(--oa-text-muted)',
                            fontSize: '13.5px',
                            gridColumn: '1 / -1',
                            textAlign: 'center',
                            padding: '1.5rem 1rem',
                          }}
                        >
                          คุณยังไม่มีประวัติการทำข้อสอบในสนาม {trackMeta.short} — เริ่มฝึกทำข้อสอบเพื่อดูสถิติแยกรายสาขาได้ที่นี่
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Category Detail Drill-down Modal */}
      {activeCategoryModal && (
        <CategoryDetailModal
          category={activeCategoryModal}
          tasks={activeCategoryModal.tasks}
          onClose={() => setActiveCategoryModal(null)}
          onStart={(cat, task, count, mode) =>
            handleStart(cat, task, count, mode, false, false, '', '')
          }
          onOpenLawHub={onOpenLawHub || (() => handleTrackSwitch('law', 'study_hub'))}
        />
      )}
    </div>
  );
}
