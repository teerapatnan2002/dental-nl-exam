import React, { useState, useMemo, useCallback, useEffect, Suspense } from 'react';
import {
  Lightbulb, AlertTriangle, BookOpen, Sparkles,
  CheckCircle2, XCircle, Eye, EyeOff, Target, Layers, GitBranch,
  BookmarkCheck, Hash, ShieldCheck, FileText, ChevronDown, ChevronUp, Loader2,
  Image as ImageIcon, Compass, Network
} from 'lucide-react';
import { API_BASE } from '../config';
import { findGuideForQuestion, hasFiguresForQuestion } from '../data/studyGuideMeta';
import { CLINICAL_CONCEPT_MAPS } from '../data/clinicalConceptMaps';
import { getLectureCrossLinks } from '../data/lectureCrossLinks';
import { loadKnowledgeGraph, getCachedKnowledgeGraph, resolveQuestionKG, KB_GROUP_META } from '../utils/knowledgeGraph';
import { buildDynamicPathwayFromText } from '../utils/pathwayBuilder';
import ClinicalPathwayDiagram from './ClinicalPathwayDiagram';
import { lazyWithRetry } from '../utils/lazyWithRetry';

const ClinicalStudyHub = lazyWithRetry(() => import('./ClinicalStudyHub'));
const LazyLectureFigureGallery = lazyWithRetry(() => import('./LectureFigureGallery'));

const topicPathwayCache = new Map();

const EXTRACT_NUMBER_REGEX = /(?:(?:มาตรา|ม\.)\s*\d+(?:\s*\/\s*\d+)?(?:\s*\(\d+\))?|หมวด\s*\d+(?:\s*ข้อ\s*\d+)?|พ\.ร\.บ\.[^,.\n()]{2,38}?พ\.ศ\.\s*\d{4}|\bCN\s*(?:XII|XI|IX|X|VIII|VII|VI|IV|V|III|II|I)\b|\b1\s*:\s*(?:50|80|100|200),000(?:\s*epinephrine)?\b|(?:[<>≤≥≈]\s*)?\d+(?:,\d{3})*(?:\.\d+)?(?:\s*(?:[–\-~]|ถึง)\s*\d+(?:,\d{3})*(?:\.\d+)?)?\s*(?:mg\s*F\/kg|mg\/kg\/dose|mg\/kg\/day|mg\/kg|mL\/min|ml\/min|mg\/dL|mg\/L|mm\/yr|mcg|µg|mg|g|kg|mL|ml|mmHg|mm|มม\.|cm|ซม\.|µm|ppm|%|°|องศา|สัปดาห์|อาทิตย์|วัน|เดือน|ปี|ขวบ|นาที|ชั่วโมง|ชม\.|บาท|ซี่|คู่สบ|เท่า|สถาน|หน่วยกิต|รอบ|INR|RDT)(?:\/\s*(?:\d+(?:\.\d+)?\s*)?(?:ml|mL|cc|day|dose|hr|วัน|ชม\.))?|\b(?:Stage\s*(?:IV|III|II|I|[1-4])|Grade\s*[A-D]|Class\s*(?:IV|III|II|I|[1-5]))\b)/gi;

function isVignetteNumberJS(src, start, end, matchStr) {
  const ms = (matchStr || '').trim();
  if (ms.length < 2) return true;
  const before = src.slice(Math.max(0, start - 34), start);
  const after = src.slice(end, Math.min(src.length, end + 26));
  const combined = `${before} ${ms} ${after}`;

  const hasThreshold =
    /^[<>≤≥≈]/.test(ms) ||
    /(?:[<>≤≥≈]|ไม่เกิน|อย่างน้อย|ตั้งแต่|เกินอายุ|หลังอายุ|ก่อนอายุ|จนถึงอายุ|อายุความ|ต่ออายุ|กำหนดเวลา|ครบรอบ|1\s*รอบ|ภายใน|พ้นกำหนด|ระวางโทษ|จำคุก|ปรับ|พักใช้|เพิกถอน|ช่วงอายุ|เกณฑ์|ค่าปกติ|ตัดยอด|จุดตัด|เพดาน|ใบอนุญาต|ขึ้นไป|ต่ำกว่า|สูงกว่า|น้อยกว่า|มากกว่า|เท่ากับ)/i.test(before) ||
    /^\s*(?:ขึ้นไป|ต่อรอบ|ต่อปี|ต่อวัน|ต่อสัปดาห์|ก่อนทำหัตถการ|อย่างน้อย|ไม่เกิน)/.test(after);

  if (/(?:BP|ความดัน|ชีพจร|eGFR|CrCl|FBS|HbA1c|Hb|INR)\s*(?:ได้|คือ)?\s*[=:]?\s*$/i.test(before) && !hasThreshold) {
    return true;
  }
  if (/=/.test(before.slice(-8)) && !hasThreshold) return true;

  if (/^(?:มาตรา|ม\.|หมวด|พ\.ร\.บ\.|CN\s*[IVX]+|1\s*:|Stage|Grade|Class)/i.test(ms)) return false;
  if (/(?:mg\/kg|mg\s*F\/kg|mL\/min|ml\/min|mg\/dL|mg\/L|mm\/yr|ppm|หน่วยกิต|สถาน|INR|RDT|epinephrine)/i.test(ms)) return false;

  if (/ซี่$/.test(ms)) {
    const n = parseInt(ms, 10);
    if (![20, 28, 32].includes(n)) return true;
  }
  if (/(?:^|\d\s*)kg$/i.test(ms)) {
    if (/(?:น้ำหนัก|หนัก|เด็ก|ผู้ป่วย)/.test(before) || !hasThreshold) return true;
  }
  if (/(?:ปี|ขวบ|เดือน)$/.test(ms)) {
    const isLicenseAge = combined.includes('ใบอนุญาต') && /(?:อายุ|ต่ออายุ|ปี)/.test(combined);
    if (isLicenseAge) return false;
    if (/(?:อายุ|วัย|ขวบ|เด็ก|ทารก|ผู้ป่วย|ชาย|หญิง|คนไข้|นักเรียน|สามเณร|ประถม)/.test(before) && !hasThreshold) return true;
    if (/^\s*ก่อน/.test(after)) return true;
    if (/(?:เมื่อ\s*$|เมื่อ\s+\S+\s*$|มานาน|เป็นเวลา|มาแล้ว\s*$|มาตรวจ|มาหา|มาด้วย|มา\s*$|ทำครอบ.{0,8}มา)/.test(before) && !hasThreshold) return true;
  }
  if (/(?:วัน|สัปดาห์|อาทิตย์|นาที|ชั่วโมง|ชม\.)$/.test(ms)) {
    if (/(?:เมื่อ\s*$|มานาน|เป็นเวลา|มาแล้ว\s*$|มาตรวจ|มาหา|มาด้วย|มา\s*$)/.test(before) && !hasThreshold) return true;
    if (/^\s*ก่อน/.test(after) && !after.includes('ก่อนทำหัตถการ') && !after.includes('ก่อนนอน')) return true;
  }
  return false;
}

function extractHighYieldTokens(texts) {
  const seen = new Set();
  const tokens = [];
  for (const txt of texts) {
    if (!txt) continue;
    const src = String(txt);
    const re = new RegExp(EXTRACT_NUMBER_REGEX.source, 'gi');
    for (const m of src.matchAll(re)) {
      const clean = (m[0] || '').trim();
      const idx = m.index ?? 0;
      if (isVignetteNumberJS(src, idx, idx + (m[0] || '').length, clean)) continue;
      const key = clean.toLowerCase();
      if (clean.length >= 2 && !seen.has(key)) {
        seen.add(key);
        tokens.push(clean);
      }
      if (tokens.length >= 8) return tokens;
    }
  }
  return tokens;
}

function splitReadableSteps(text) {
  if (!text) return [];
  const trimmed = String(text).trim();
  if (trimmed.length < 220 && !trimmed.includes('\n')) return [trimmed];
  // Split by newlines or numbered steps or Thai/English sentence breaks when long
  const byLine = trimmed.split(/\n+/).map(s => s.trim()).filter(Boolean);
  if (byLine.length >= 2) return byLine;
  // Split long single paragraph every ~2-3 sentences or on numbered list tokens (1) (2)
  const numberedSplit = trimmed.split(/(?=(?:\(\d+\)|\b\d\.\s+[ก-ฮA-Z]))/).map(s => s.trim()).filter(Boolean);
  if (numberedSplit.length >= 2) return numberedSplit;
  const protectedText = trimmed
    .replace(/(ศ\.ป\.ท\.|พ\.ร\.บ\.|พ\.ร\.ฎ\.|พ\.ร\.ก\.|พ\.ศ\.|ค\.ศ\.|ป\.พ\.พ\.|ป\.วิ\.พ\.|ป\.วิ\.อ\.|ป\.อ\.|สสจ\.|สบส\.|สปสช\.|รพ\.สต\.|รพ\.|กทม\.|สธ\.|อย\.|มม\.|ซม\.|ชม\.|กก\.|ม\.|ด\.ร\.|ดร\.|ผศ\.|รศ\.|ศ\.|นพ\.|ทพ\.|ทพญ\.|อสม\.|ฯลฯ|etc\.|e\.g\.|i\.e\.|vs\.|approx\.|Dr\.|Fig\.)/gi, m => m.replace(/\./g, '\u0000'))
    .replace(/(\d)\.(\d)/g, '$1\u0000$2');
  const sentences = protectedText
    .replace(/\.\s+(?=[A-Zก-ฮ0-9])/g, '.\n')
    .split('\n')
    .map(s => s.replace(/\u0000/g, '.').trim())
    .filter(Boolean);
  if (sentences.length <= 2) return [trimmed];
  const chunks = [];
  for (let i = 0; i < sentences.length; i += 2) {
    chunks.push(sentences.slice(i, i + 2).join(' '));
  }
  return chunks;
}

const CLOZE_SKIP_EN_JS = new Set([
  'the', 'and', 'for', 'with', 'this', 'that', 'from', 'into', 'only', 'most',
  'more', 'less', 'high', 'low', 'normal', 'common', 'severe', 'mild', 'moderate',
  'acute', 'chronic', 'primary', 'secondary', 'type', 'stage', 'class', 'grade',
  'group', 'step', 'note', 'case', 'stem', 'patient', 'dental', 'dentist',
  'treatment', 'management', 'diagnosis', 'clinical', 'oral', 'tooth', 'teeth',
  'root', 'bone', 'pain', 'risk', 'care', 'before', 'after', 'first', 'second',
  'however', 'therefore', 'because', 'known complication',
]);

const KNOWN_SHORT_EN_JS = new Set([
  'RMGIC', 'GIC', 'MTA', 'NaOCl', 'EDTA', 'CHX', 'MRONJ', 'CBCT',
  'ANUG', 'DMFT', 'ICDAS', 'PRGF', 'PRF', 'DNA', 'BOP', 'CEJ', 'CAL',
]);

function maskKeyTerms(text) {
  if (!text) return '';
  const src = String(text);
  let out = src;

  const numRe = new RegExp(EXTRACT_NUMBER_REGEX.source, 'gi');
  const validNums = [];
  for (const m of src.matchAll(numRe)) {
    const val = (m[0] || '').trim();
    if (!isVignetteNumberJS(src, m.index ?? 0, (m.index ?? 0) + m[0].length, val)) {
      validNums.push(val);
    }
  }
  for (const n of validNums.slice(0, 3)) {
    out = out.replace(n, '【 ____?____ 】');
  }

  if (out === src) {
    const enRe = /(?:^|[^A-Za-z0-9])([A-Z][A-Za-z0-9'\-\/]{1,}(?:\s+(?:[A-Z][A-Za-z0-9'\-\/]*|[a-z]{2,}(?:-[a-z]+)?)){0,3})(?![A-Za-z0-9])/g;
    const standalone = [];
    const fallbackParen = [];
    for (const m of src.matchAll(enRe)) {
      let term = (m[1] || '').trim();
      const prefixOffset = (m[0] || '').length - (m[1] || '').length;
      const idx = (m.index ?? 0) + prefixOffset;
      const beforeAll = src.slice(0, idx);
      const lastOpen = beforeAll.lastIndexOf('(');
      const lastClose = beforeAll.lastIndexOf(')');
      const inParens = lastOpen > lastClose && src.slice(idx + term.length, idx + term.length + 30).includes(')');
      const low = term.toLowerCase();
      const isShortKnown = KNOWN_SHORT_EN_JS.has(term) || KNOWN_SHORT_EN_JS.has(term.toUpperCase());
      if (CLOZE_SKIP_EN_JS.has(low)) continue;
      if (term.length < 5 && (inParens || !isShortKnown)) continue;

      const afterAlias = src.slice(idx + term.length).match(/^\s*\([A-Za-z0-9\s.\-\/]{2,20}\)/);
      if (!inParens && afterAlias && term.length + afterAlias[0].length <= 44) {
        term = `${term}${afterAlias[0]}`;
      }
      if (inParens) {
        const preParen = src.slice(Math.max(0, lastOpen - 20), lastOpen).trim();
        if (!/[\u0E00-\u0E7F]$/.test(preParen)) {
          fallbackParen.push(term);
        }
      } else {
        standalone.push(term);
      }
    }
    const chosen = (standalone.length ? standalone : fallbackParen)
      .sort((a, b) => b.length - a.length)
      .slice(0, 2);
    for (const t of chosen) {
      out = out.replace(t, '【 ____?____ 】');
    }
  }
  if (out === text) {
    // Fallback mask trailing conclusion clause
    const half = Math.floor(out.length * 0.55);
    return out.slice(0, half) + ' 【 ... คลิก "เฉลยคำสำคัญ" เพื่อดูส่วนที่เหลือ ... 】';
  }
  return out;
}

function normalizeCogBadge(raw) {
  if (!raw) return null;
  const val = String(raw).trim().toUpperCase();
  if (val === 'P' || val.includes('PROBLEM')) {
    return { code: 'P', label: 'P: วิเคราะห์แก้ปัญหา (Problem Solving)', bg: 'rgba(239, 68, 68, 0.12)', color: 'var(--ink-rose)', border: 'rgba(239, 68, 68, 0.28)' };
  }
  if (val === 'A' || val.includes('APP')) {
    return { code: 'A', label: 'A: ประยุกต์คลินิก (Application)', bg: 'rgba(56, 189, 248, 0.12)', color: 'var(--ink-sky)', border: 'rgba(56, 189, 248, 0.28)' };
  }
  if (val === 'R' || val.includes('RECALL')) {
    return { code: 'R', label: 'R: ความจำความเข้าใจ (Recall)', bg: 'rgba(16, 185, 129, 0.12)', color: 'var(--ink-emerald)', border: 'rgba(16, 185, 129, 0.28)' };
  }
  return { code: raw, label: `ระดับ ${raw}`, bg: 'rgba(37, 99, 235, 0.12)', color: 'var(--primary-light)', border: 'rgba(37, 99, 235, 0.28)' };
}

const THAI_ASSOCIATION_BY_CATEGORY = {
  'วิทยาเอ็นโดดอนต์': {
    org: 'สมาคมวิทยาเอ็นโดดอนต์ไทย (TAE) & ราชวิทยาลัยทันตแพทย์แห่งประเทศไทย',
    protocol: 'ใช้เกณฑ์การวินิจฉัย AAE Consensus มาตรฐานโรงเรียนทันตแพทย์ไทย 18 สถาบัน, การทำ VPT ด้วย Calcium Silicate Cement (MTA/Biodentine) และงดจ่ายยาปฏิชีวนะใน Pulpitis ตามเกณฑ์ RDU Thailand'
  },
  'ศัลยศาสตร์ช่องปาก': {
    org: 'สมาคมศัลยศาสตร์ช่องปากและแม็กซิลโลเฟเชียลแห่งประเทศไทยฯ (TAOMS) & ราชวิทยาลัยทันตแพทย์ฯ',
    protocol: 'มาตรฐานหลอดยาชาในไทยใช้ 1.8 mL/หลอด (2% Lidocaine = 36 mg/หลอด, MRD 4.4 mg/kg); ผู้ป่วยรับประทาน Warfarin ถอนฟันได้โดยไม่หยุดยาเมื่อ INR ≤ 3.0–3.5 ร่วมกับ Gelfoam + เย็บแผล + 5% Tranexamic acid mouthwash'
  },
  'ปริทันตวิทยา': {
    org: 'สมาคมปริทันตวิทยาแห่งประเทศไทย (TAP) & ราชวิทยาลัยทันตแพทย์แห่งประเทศไทย',
    protocol: 'อ้างอิงเกณฑ์จำแนกโรคปริทันต์ AAP/EFP 2017 (Stage I–IV, Grade A–C; Gingivitis BOP ≥ 10%), เกณฑ์พยากรณ์โรค TAP Guideline 2025 (Tooth-level 4 ระดับ: Favorable/Questionable/Unfavorable/Hopeless พร้อมเงื่อนไข DM HbA1c ≥ 7.0% หรือสูบบุหรี่ ≥ 10 มวน ปรับ Questionable → Unfavorable; Patient-level 3 ระดับ: Good/Fair/Poor + 4 Shifters), นัด Re-evaluation หลัง SRP ที่ 4–6 สัปดาห์ และควบคุม O\'Leary Plaque Index ≤ 10–20% ก่อนผ่าตัดปริทันต์'
  },
  'ทันตกรรมบูรณะ/หัตถการ': {
    org: 'สมาคมทันตกรรมหัตถการแห่งประเทศไทย (TODS) & แนวทางอนุสัญญามินามาตะ กรมอนามัย',
    protocol: 'เน้น Selective Caries Removal ในฟันผุลึกเพื่อรักษาความมีชีวิตของพัลพ์ (ปกป้องพัลพ์เมื่อ RDT < 0.5 mm) และหลีกเลี่ยงการใช้อมัลกัมในเด็ก < 15 ปี หญิงตั้งครรภ์ และหญิงให้นมบุตรตามแนวทางกรมอนามัย'
  },
  'ทันตกรรมประดิษฐ์': {
    org: 'สมาคมทันตกรรมประดิษฐ์ไทย (TPA) & โครงการฟันเทียมพระราชทาน กรมอนามัย-สปสช.',
    protocol: 'มาตรฐานการออกแบบ RPD (RPI Stress-releasing system), กฎ Ferrule Effect สูงอย่างน้อย 1.5–2.0 mm และเกณฑ์ใส่ฟันเทียมผู้สูงอายุไทยเมื่อมีฟันแท้ < 20 ซี่ หรือมีคู่สบฟันหลัง < 4 คู่สบ'
  },
  'ทันตกรรมสำหรับเด็ก': {
    org: 'สมาคมทันตกรรมสำหรับเด็กแห่งประเทศไทย (TSPD) • ทันตแพทยสภา • กรมอนามัย (ฉบับปรับปรุง 2560/2566)',
    protocol: 'ยาสีฟันฟลูออไรด์ในไทยใช้ 1,000 ppm ตั้งแต่ฟันซี่แรกขึ้น (< 3 ปี = แตะพอเปียก/เมล็ดข้าวสาร, 3–<6 ปี = เมล็ดถั่วเขียว, ≥ 6 ปี = ยาวเต็มแปรง); ฟลูออไรด์เสริมชนิดกินจ่ายเฉพาะเด็กเสี่ยงผุสูงอายุ 6 เดือน–16 ปี เมื่อน้ำดื่มมี F < 0.6 ppm เท่านั้น'
  },
  'วิทยาการวินิจฉัยและเวชศาสตร์ช่องปาก': {
    org: 'ชมรมเวชศาสตร์ช่องปากฯ • สมาคมพยาธิวิทยาช่องปากฯ • สมาคมรังสีวิทยาช่องปากฯ • RDU Thailand',
    protocol: 'อ้างอิงคู่มือการใช้ยาอย่างสมเหตุผลในงานทันตกรรม (RDU) & บัญชียาหลักแห่งชาติ (NLEM), เกณฑ์ AHA 2021 (แพ้ Penicillin งดใช้ Clindamycin ให้ใช้ Azithromycin 500 mg แทน) และการคัดกรอง OPMDs จากการเคี้ยวหมากในผู้สูงอายุไทย'
  },
  'ทันตกรรมบดเคี้ยวและอาการปวดบริเวณช่องปากและใบหน้า': {
    org: 'ชมรมทันตกรรมบดเคี้ยวและความเจ็บปวดช่องปากใบหน้าแห่งประเทศไทย & ราชวิทยาลัยทันตแพทย์ฯ',
    protocol: 'อ้างอิงเกณฑ์วินิจฉัย DC/TMD ฉบับภาษาไทย และการรักษาเริ่มต้นแบบ Conservative & Reversible Therapy (Self-care + กายภาพบำบัด + Hard Acrylic Stabilization Splint) โดยห้ามกรอปรับสบฟันถาวรเป็นอันดับแรก'
  },
  'ทันตกรรมจัดฟัน': {
    org: 'สมาคมทันตแพทย์จัดฟันแห่งประเทศไทย (TAO) & ราชวิทยาลัยทันตแพทย์แห่งประเทศไทย',
    protocol: 'ระวังค่ามาตรฐาน Cephalometric Norms ของคนไทยมีลักษณะ Bimaxillary Protrusion มากกว่า Caucasian (คนไทย SNA ~84–85°, SNB ~81°, ANB ~3–4°, L1-MP ~96–98° จึงต้องเทียบกับค่า Norm ของไทยที่โจทย์กำหนด)'
  },
  'ทันตกรรมชุมชน': {
    org: 'สำนักทันตสาธารณสุข กรมอนามัย กระทรวงสาธารณสุข & สำนักงานหลักประกันสุขภาพแห่งชาติ (สปสช.)',
    protocol: 'อ้างอิงผลสำรวจสภาวะสุขภาพช่องปากแห่งชาติ กรมอนามัย (กลุ่มอายุ 3, 5, 12, 15, 35–44, 60–74, 80–85 ปี), สิทธิทันตกรรม 3 กองทุน (บัตรทอง UCS / ประกันสังคม 900 บ./ปี / ข้าราชการ), เกณฑ์ F น้ำบริโภคไทย ≤ 0.7 ppm และสูตรแปรงฟัน 2-2-2'
  },
  'กฎหมายและจรรยาบรรณ': {
    org: 'ทันตแพทยสภา (Dental Council of Thailand) & กรมสนับสนุนบริการสุขภาพ (สบส. กระทรวงสาธารณสุข)',
    protocol: 'อ้างอิง พ.ร.บ.วิชาชีพทันตกรรม พ.ศ. 2537 (แก้ไข 2559), พ.ร.บ.สถานพยาบาล พ.ศ. 2541 (แก้ไข 2559), ข้อบังคับจรรยาบรรณวิชาชีพ พ.ศ. 2560, ระเบียบกระทรวงสาธารณสุขว่าด้วยทันตาภิบาล และ พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล (PDPA)'
  }
};

export default function ExplanationBox({
  explanation,
  correctAnswer,
  userAnswer = null,
  isCached = false,
  question = null,
  onPracticeTopic = null,
  displayLabelMap = null,
  visualChoiceOrder = null,
}) {
  const toDisplayLabel = useCallback((orig) => {
    if (!displayLabelMap || orig === null || orig === undefined) return orig;
    const raw = String(orig).trim();
    return displayLabelMap[raw] || displayLabelMap[raw.toUpperCase()] || displayLabelMap[raw.toLowerCase()] || raw;
  }, [displayLabelMap]);
  const [studyModalGuideId, setStudyModalGuideId] = useState(null);
  const [studyModalTab, setStudyModalTab] = useState('synthesized');
  const [selfTestMask, setSelfTestMask] = useState(false);
  const [showAllChoices, setShowAllChoices] = useState(false);
  const [principleViewMode, setPrincipleViewMode] = useState('pathway'); // 'pathway' | 'text'
  const [showTopicPathway, setShowTopicPathway] = useState(false);
  const [topicPathways, setTopicPathways] = useState(null);
  const [loadingTopicPathway, setLoadingTopicPathway] = useState(false);
  const [showTopicFigures, setShowTopicFigures] = useState(false);
  const [topicFigures, setTopicFigures] = useState(null);
  const [loadingTopicFigures, setLoadingTopicFigures] = useState(false);
  const [kgData, setKgData] = useState(() => getCachedKnowledgeGraph());
  const [showDeepContext, setShowDeepContext] = useState(false);
  const [showConnectExtend, setShowConnectExtend] = useState(false);

  useEffect(() => {
    setShowTopicFigures(false);
    setTopicFigures(null);
    setLoadingTopicFigures(false);
    setShowDeepContext(false);
    setShowConnectExtend(false);
  }, [question?.id]);

  useEffect(() => {
    if (kgData) return undefined;
    let active = true;
    loadKnowledgeGraph().then((res) => {
      if (active && res) setKgData(res);
    });
    return () => { active = false; };
  }, [kgData]);

  const parsed = useMemo(() => {
    if (!explanation) return null;
    if (typeof explanation === 'object') return explanation;
    try {
      return JSON.parse(explanation);
    } catch {
      return null;
    }
  }, [explanation]);

  const handleCloseStudyModal = useCallback(() => {
    setStudyModalGuideId(null);
  }, []);

  // Find matching clinical masterclass study guide or exact DB must_know_topic
  const matchingGuide = findGuideForQuestion(question || parsed);
  const targetTopicId = question?.must_know_topic || parsed?.must_know_topic || matchingGuide?.id;
  const hasTopicFigures = hasFiguresForQuestion(targetTopicId, question || parsed);

  const isJsonExplanation = Boolean(parsed && typeof parsed === 'object' && (parsed.core_principle || parsed.key_takeaway));
  const key_takeaway = parsed?.key_takeaway || parsed?.why_correct || '';
  const legal_citation = parsed?.legal_citation || parsed?.reference || '';
  const core_principle = parsed?.core_principle || (!isJsonExplanation && typeof explanation === 'string' ? explanation : '');
  const choice_explanations = parsed?.choice_explanations;
  const common_pitfall = parsed?.common_pitfall;
  const future_prediction = parsed?.future_prediction || parsed?.clinical_pearl;
  const qCategory = question?.category || parsed?.category || matchingGuide?.category || '';

  const qKG = useMemo(
    () => resolveQuestionKG(kgData, question?.id, qCategory, targetTopicId, question?.exam_level || 'nl2'),
    [kgData, question?.id, qCategory, targetTopicId, question?.exam_level]
  );

  const umbrellaMatch = useMemo(() => {
    if (!qCategory && !targetTopicId) return null;
    for (const map of CLINICAL_CONCEPT_MAPS) {
      if (targetTopicId) {
        const hit = map.branches.find((b) => b.relatedTopicId === targetTopicId);
        if (hit) return { map, branch: hit };
      }
    }
    if (qCategory) {
      const map = CLINICAL_CONCEPT_MAPS.find((m) => m.specialty === qCategory);
      if (map) {
        const focusText = `${targetTopicId || ''} ${key_takeaway || ''} ${question?.question_text || ''} ${question?.proposition || ''}`.toLowerCase();
        const stopWords = new Set([
          'with', 'from', 'that', 'this', 'class', 'stage', 'grade', 'type',
          'oral', 'dental', 'tooth', 'teeth', 'root', 'bone', 'pain', 'test',
          'rule', 'system', 'rules', 'level', 'more', 'less', 'than', 'when',
          'into', 'over', 'under', 'only', 'both', 'most', 'high', 'care',
          'normal', 'acute', 'chronic', 'primary', 'secondary', 'diagnosis',
          'diagnostic', 'criteria', 'analysis', 'technique', 'techniques',
          'management', 'treatment', 'clinical', 'disease', 'lesions', 'lesion',
          'disorder', 'disorders', 'therapy', 'error', 'errors', 'medical',
          'patient', 'patients', 'space', 'design', 'schemes', 'indices',
        ]);
        const extractTerms = (raw) => {
          const text = String(raw || '').toLowerCase();
          const terms = new Set();
          for (const m of text.matchAll(/[a-z]{4,}/g)) {
            const w = m[0];
            if (!stopWords.has(w)) terms.add(w);
          }
          for (const m of text.matchAll(/[\u0E00-\u0E7F]{3,}/g)) {
            const th = m[0];
            if (!['โรค', 'การ', 'และ', 'หรือ', 'ใน', 'ที่', 'ของ', 'เป็น', 'ได้', 'มี', 'ไม่'].includes(th)) {
              terms.add(th);
            }
          }
          return terms;
        };
        let bestBranch = null;
        let bestScore = 0;
        for (const b of map.branches) {
          const branchTerms = extractTerms(`${b.topic} ${b.relatedTopicId || ''} ${(b.points || []).join(' ')}`);
          let score = 0;
          for (const term of branchTerms) {
            if (focusText.includes(term)) score += 1;
          }
          if (score > bestScore) {
            bestScore = score;
            bestBranch = b;
          }
        }
        return { map, branch: bestScore >= 2 ? bestBranch : null };
      }
    }
    return null;
  }, [qCategory, targetTopicId, key_takeaway, question?.question_text, question?.proposition]);

  const labCrossLinks = useMemo(
    () => getLectureCrossLinks(targetTopicId || '', qCategory, umbrellaMatch?.branch?.topic || ''),
    [targetTopicId, qCategory, umbrellaMatch]
  );

  const connectLinkCount =
    (qKG?.stemSiblings?.length || 0) +
    (qKG?.bridgeLinks?.length || 0) +
    (qKG?.similarLinks?.length || 0);

  // Map choices label -> choice text for clear contextual breakdown
  const choiceTextMap = useMemo(() => {
    const map = {};
    if (question?.choices && Array.isArray(question.choices)) {
      for (const c of question.choices) {
        if (c?.label) {
          map[String(c.label).trim().toUpperCase()] = c.text || '';
        }
      }
    }
    return map;
  }, [question]);

  const highYieldTokens = useMemo(
    () => extractHighYieldTokens([key_takeaway, core_principle, future_prediction]),
    [key_takeaway, core_principle, future_prediction]
  );

  const coreSteps = useMemo(() => splitReadableSteps(core_principle), [core_principle]);

  const modalQuestion = useMemo(() => {
    if (!question && !explanation) return null;
    return {
      ...(question || {}),
      explanation: question?.explanation || explanation,
      correct_answer: question?.correct_answer || parsed?.correct_answer || correctAnswer || '',
    };
  }, [question, explanation, parsed, correctAnswer]);

  const questionPathway = useMemo(() => {
    if (!core_principle && !key_takeaway) return null;
    return buildDynamicPathwayFromText({
      title: question?.id ? `แผนผังกลไก & แนวทางคิดข้อสอบ (Q#${question.id})` : 'แผนผังกลไกและขั้นตอนการตัดสินใจ',
      corePrinciple: core_principle,
      keyTakeaway: key_takeaway,
      clinicalPearl: future_prediction,
      commonPitfall: common_pitfall,
      reference: legal_citation,
      category: qCategory,
      task: question?.task || '',
      isLegal: Boolean(parsed?.legal_citation && !parsed?.reference),
    });
  }, [question, core_principle, key_takeaway, future_prediction, common_pitfall, legal_citation, qCategory, parsed]);

  // Sort choices cleanly following visualChoiceOrder (when shuffled) or question.choices order
  const orderedChoiceEntries = useMemo(() => {
    if (!choice_explanations || typeof choice_explanations !== 'object') return [];
    const entries = Object.entries(choice_explanations);
    if (Array.isArray(visualChoiceOrder) && visualChoiceOrder.length > 0) {
      const orderIdx = {};
      visualChoiceOrder.forEach((lbl, idx) => {
        orderIdx[String(lbl).trim().toUpperCase()] = idx;
      });
      entries.sort(([a], [b]) => {
        const ia = orderIdx[String(a).trim().toUpperCase()] ?? 99;
        const ib = orderIdx[String(b).trim().toUpperCase()] ?? 99;
        return ia - ib;
      });
    } else if (question?.choices && question.choices.length > 0) {
      const orderIdx = {};
      question.choices.forEach((c, idx) => {
        orderIdx[String(c.label).trim().toUpperCase()] = idx;
      });
      entries.sort(([a], [b]) => {
        const ia = orderIdx[String(a).trim().toUpperCase()] ?? 99;
        const ib = orderIdx[String(b).trim().toUpperCase()] ?? 99;
        return ia - ib;
      });
    }
    return entries;
  }, [choice_explanations, question, visualChoiceOrder]);

  const handleToggleTopicPathway = async () => {
    const nextOpen = !showTopicPathway;
    setShowTopicPathway(nextOpen);
    if (!nextOpen || !targetTopicId) return;
    if (topicPathwayCache.has(targetTopicId)) {
      setTopicPathways(topicPathwayCache.get(targetTopicId));
      return;
    }
    setLoadingTopicPathway(true);
    try {
      const res = await fetch(`${API_BASE}/api/learning/pathway/${encodeURIComponent(targetTopicId)}`);
      if (res.ok) {
        const data = await res.json();
        const pList = data?.pathways || [];
        topicPathwayCache.set(targetTopicId, pList);
        setTopicPathways(pList);
      }
    } catch (err) {
      console.error('Failed to fetch topic pathway:', err);
    } finally {
      setLoadingTopicPathway(false);
    }
  };

  const handleToggleTopicFigures = async () => {
    const nextOpen = !showTopicFigures;
    setShowTopicFigures(nextOpen);
    if (!nextOpen || topicFigures !== null) return;
    setLoadingTopicFigures(true);
    try {
      const mod = await import('../data/lectureFigures');
      const imgs = mod.getFiguresForQuestionExplanation(targetTopicId, question || parsed);
      setTopicFigures(imgs || []);
    } catch (err) {
      console.error('Failed to load topic figures:', err);
      setTopicFigures([]);
    } finally {
      setLoadingTopicFigures(false);
    }
  };

  if (!explanation) return null;

  // Plain text fallback
  if (!isJsonExplanation) {
    return (
      <div className="explanation-box">
        <div className="expl-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Lightbulb size={16} color="var(--primary-light)" />
            <strong style={{ fontSize: '0.92rem', color: 'var(--text)' }}>เฉลยและคำอธิบาย</strong>
            {correctAnswer && (
              <span className="expl-status-chip expl-status-chip--correct">
                เฉลย {correctAnswer}
              </span>
            )}
          </div>
          {targetTopicId && (
            <button
              type="button"
              className="expl-study-btn"
              onClick={(e) => {
                e.stopPropagation();
                setStudyModalTab('synthesized');
                setStudyModalGuideId(targetTopicId);
              }}
            >
              <BookOpen size={14} /> บทเรียน & Textbook
            </button>
          )}
        </div>
        {questionPathway ? (
          <ClinicalPathwayDiagram pathway={questionPathway} compact={true} />
        ) : (
          <div style={{ color: 'var(--text-sub)', fontSize: '0.92rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {explanation}
          </div>
        )}

        {studyModalGuideId && (
          <Suspense fallback={null}>
            <ClinicalStudyHub
              isModal={true}
              initialTopicId={studyModalGuideId}
              initialClassroomTab={studyModalTab}
              initialQuestion={modalQuestion}
              initialQuestionId={question?.id || null}
              onStartExam={onPracticeTopic}
              onClose={handleCloseStudyModal}
            />
          </Suspense>
        )}
      </div>
    );
  }

  const rawCog = question?.cognitive_level || parsed.cognitive_level;
  const cogBadge = normalizeCogBadge(rawCog);
  const tos_code = parsed.tos_code || question?.must_know_topic || parsed.must_know_topic;

  const actualCorrect = String(parsed.correct_answer || correctAnswer || '').trim();
  const userAnsClean = userAnswer ? String(userAnswer).trim() : null;
  const isUserCorrect = Boolean(userAnsClean && actualCorrect && userAnsClean.toUpperCase() === actualCorrect.toUpperCase());
  const hasUserWrong = Boolean(userAnsClean && actualCorrect && !isUserCorrect);

  const thaiRefInfo = THAI_ASSOCIATION_BY_CATEGORY[qCategory] || null;

  const userWrongExplanation = hasUserWrong && choice_explanations
    ? (choice_explanations[userAnsClean] || choice_explanations[userAnsClean.toUpperCase()] || choice_explanations[userAnsClean.toLowerCase()] || '')
    : '';
  const correctExplanation = actualCorrect && choice_explanations
    ? (choice_explanations[actualCorrect] || choice_explanations[actualCorrect.toUpperCase()] || choice_explanations[actualCorrect.toLowerCase()] || '')
    : '';

  return (
    <div className="explanation-box">
      
      {/* ── Header: Diagnosis + Metadata + Study Hub Link ── */}
      <div className="expl-header">
        <div style={{ minWidth: 0, flex: '1 1 280px' }}>
          <div className="expl-answer-headline">
            <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem', fontWeight: 500 }}>เฉลยที่ถูกต้อง</span>
            <span className="expl-answer-letter">{toDisplayLabel(actualCorrect)}</span>
            {choiceTextMap[actualCorrect.toUpperCase()] && (
              <span style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text)' }}>
                {choiceTextMap[actualCorrect.toUpperCase()].slice(0, 72)}{choiceTextMap[actualCorrect.toUpperCase()].length > 72 ? '...' : ''}
              </span>
            )}
          </div>
          <div className="expl-meta-chips">
            {userAnsClean && (
              <span className={`expl-status-chip ${isUserCorrect ? 'expl-status-chip--correct' : 'expl-status-chip--wrong'}`}>
                {isUserCorrect ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                {isUserCorrect ? 'คุณตอบถูกข้อนี้' : `คุณเลือกข้อ ${toDisplayLabel(userAnsClean)} (พลาด)`}
              </span>
            )}
            {displayLabelMap && (
              <span className="badge" style={{ fontSize: '0.7rem' }}>สลับช้อยส์แล้ว</span>
            )}
            {cogBadge && (
              <span style={{
                fontSize: '0.73rem',
                fontWeight: 600,
                padding: '0.16rem 0.55rem',
                borderRadius: '999px',
                background: cogBadge.bg,
                color: cogBadge.color,
                border: `1px solid ${cogBadge.border}`
              }}>
                {cogBadge.label}
              </span>
            )}
            {tos_code && (
              <span className="badge" style={{ fontSize: '0.72rem', gap: '4px' }}>
                <FileText size={11} /> {tos_code}
              </span>
            )}
            {isCached && <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>คลังข้อสอบ</span>}
          </div>
        </div>

        {targetTopicId && (
          <button
            type="button"
            className="expl-study-btn"
            onClick={(e) => {
              e.stopPropagation();
              setStudyModalTab('synthesized');
              setStudyModalGuideId(targetTopicId);
            }}
            title="คลิกเพื่อเปิดห้องเรียน Textbook & Evidence เจาะลึกหัวข้อนี้"
          >
            <BookOpen size={14} /> <span>บทเรียน & Textbook</span>
          </button>
        )}
      </div>

      {/* ── Layer 1 Enhancement: Slim Umbrella Breadcrumb ── */}
      {(qCategory || targetTopicId || qKG?.profile) && (
        <div className="expl-kg-umbrella-bar" aria-label="ตำแหน่งหัวข้อในแผนที่ความรู้">
          <div className="expl-kg-crumbs">
            <Compass size={13} style={{ flexShrink: 0, color: 'var(--oa-track-ink, var(--primary-light))' }} />
            {qCategory && <span className="expl-kg-crumb-root">{qCategory}</span>}
            {umbrellaMatch?.branch?.topic && (
              <>
                <span className="expl-kg-crumb-sep">›</span>
                <span className="expl-kg-crumb-branch">{umbrellaMatch.branch.topic}</span>
              </>
            )}
            {targetTopicId && targetTopicId !== qCategory && (
              <>
                <span className="expl-kg-crumb-sep">›</span>
                <span className="expl-kg-crumb-topic">{targetTopicId}</span>
              </>
            )}
          </div>
          <div className="expl-kg-crumb-badges">
            {qKG?.profile && (
              <span className="expl-kg-meta-pill oa-tabular">
                ออก {qKG.profile.yrs}/{qKG.profile.yrs_tot} ปี · {qKG.profile.n} ข้อ
              </span>
            )}
            {qKG?.hasCrossSpecStem && (
              <span className="expl-kg-meta-pill is-cross">เคสข้ามสาขา</span>
            )}
          </div>
        </div>
      )}

      {/* ── 0. Head-to-Head Comparison when User Missed the Question ── */}
      {hasUserWrong && (userWrongExplanation || correctExplanation) && (
        <div className="expl-compare-grid">
          <div className="expl-compare-card expl-compare-card--wrong">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: 'var(--ink-rose)', marginBottom: '0.35rem' }}>
              <XCircle size={15} />
              <span>ตัวเลือกที่คุณตอบ ({toDisplayLabel(userAnsClean)}){choiceTextMap[userAnsClean.toUpperCase()] ? `: ${choiceTextMap[userAnsClean.toUpperCase()]}` : ''}</span>
            </div>
            <div style={{ color: 'var(--text-sub)', lineHeight: 1.6 }}>
              {userWrongExplanation || 'ไม่ตรงกับเกณฑ์วินิจฉัยหรือแนวทางการรักษาหลักของเคสนี้'}
            </div>
          </div>
          <div className="expl-compare-card expl-compare-card--right">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: 'var(--ink-emerald)', marginBottom: '0.35rem' }}>
              <CheckCircle2 size={15} />
              <span>คำตอบที่ถูกต้อง ({toDisplayLabel(actualCorrect)}){choiceTextMap[actualCorrect.toUpperCase()] ? `: ${choiceTextMap[actualCorrect.toUpperCase()]}` : ''}</span>
            </div>
            <div style={{ color: 'var(--text)', lineHeight: 1.6 }}>
              {correctExplanation || key_takeaway}
            </div>
          </div>
        </div>
      )}

      {/* ── 1. Key Takeaway (with Active Recall Self-Test Masking) ── */}
      {key_takeaway && (
        <div className="expl-takeaway">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.45rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary-light)', fontWeight: 700, fontSize: '0.86rem' }}>
              <BookmarkCheck size={15} />
              <span>{parsed.why_correct && !parsed.key_takeaway ? 'เหตุผลที่ตอบข้อนี้ (Why Correct)' : 'Key Takeaway (หัวใจสำคัญจำไปสอบ)'}</span>
            </div>
            <button
              type="button"
              onClick={() => setSelfTestMask(m => !m)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '0.24rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                background: selfTestMask ? 'var(--primary)' : 'var(--surface-card)',
                color: selfTestMask ? '#fff' : 'var(--text-sub)',
                border: `1px solid ${selfTestMask ? 'var(--primary)' : 'var(--border)'}`,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
              title="ปิดคำสำคัญไว้ชั่วคราวเพื่อฝึกสมองทวนความจำแบบ Active Recall"
            >
              {selfTestMask ? <><Eye size={13} /> เฉลยคำสำคัญ</> : <><EyeOff size={13} /> ปิดคำสำคัญทดสอบจำ</>}
            </button>
          </div>
          <div style={{ color: 'var(--text)', fontSize: '0.94rem', fontWeight: 600, lineHeight: 1.65 }}>
            {selfTestMask ? maskKeyTerms(key_takeaway) : key_takeaway}
          </div>
          {highYieldTokens.length > 0 && !selfTestMask && (
            <div style={{ marginTop: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Hash size={12} /> ตัวเลข/เกณฑ์ต้องจำ:
              </span>
              {highYieldTokens.map((tok, i) => (
                <span key={i} className="expl-token-chip">
                  {tok}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── 2. Common Pitfall & Traps (หลุมพรางข้อสอบ) ── */}
      {common_pitfall && (
        <div className="expl-callout expl-callout--warning">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--ink-amber)', fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.3rem' }}>
            <AlertTriangle size={15} /> ข้อควรระวัง & กับดักข้อสอบ (Common Trap)
          </div>
          <div style={{ color: 'var(--text-sub)', fontSize: '0.89rem', lineHeight: 1.6 }}>
            {common_pitfall}
          </div>
        </div>
      )}

      {/* ── 3. Core Principle: Visual Pathway Flowchart <-> Text Toggle + Topic Master Protocol ── */}
      {core_principle && (
        <div style={{ marginBottom: '1.1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
            <h4 style={{ color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
              <Lightbulb size={16} color="var(--primary-light)" /> {parsed.legal_citation && !parsed.reference ? 'กลไก & กระบวนการทางกฎหมาย (Pathway & Steps)' : 'กลไกการเกิด & แนวทางคลินิก (Pathway & Mechanism)'}
            </h4>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              {questionPathway && (
                <div style={{
                  display: 'inline-flex',
                  padding: '2px',
                  borderRadius: 'var(--radius-inner)',
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--border)',
                }}>
                  <button
                    type="button"
                    onClick={() => setPrincipleViewMode('pathway')}
                    style={{
                      padding: '0.25rem 0.65rem',
                      borderRadius: '6px',
                      border: 'none',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      background: principleViewMode === 'pathway' ? 'var(--primary)' : 'transparent',
                      color: principleViewMode === 'pathway' ? '#fff' : 'var(--text-sub)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <GitBranch size={12} /> แผนผัง Pathway
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrincipleViewMode('text')}
                    style={{
                      padding: '0.25rem 0.65rem',
                      borderRadius: '6px',
                      border: 'none',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      background: principleViewMode === 'text' ? 'var(--primary)' : 'transparent',
                      color: principleViewMode === 'text' ? '#fff' : 'var(--text-sub)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <FileText size={12} /> ข้อความ
                  </button>
                </div>
              )}

              {targetTopicId && (
                <button
                  type="button"
                  onClick={handleToggleTopicPathway}
                  style={{
                    padding: '0.28rem 0.7rem',
                    borderRadius: 'var(--radius-inner)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    background: showTopicPathway ? 'rgba(37, 99, 235, 0.16)' : 'var(--surface-card)',
                    border: `1px solid ${showTopicPathway ? 'var(--primary)' : 'var(--border)'}`,
                    color: showTopicPathway ? 'var(--primary-light)' : 'var(--text-sub)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <GitBranch size={12} /> {showTopicPathway ? 'ซ่อน Master Protocol' : 'ดู Master Protocol'}
                </button>
              )}
              {hasTopicFigures && (
                <button
                  type="button"
                  onClick={handleToggleTopicFigures}
                  style={{
                    padding: '0.28rem 0.7rem',
                    borderRadius: 'var(--radius-inner)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    background: showTopicFigures ? 'rgba(16, 185, 129, 0.16)' : 'var(--surface-card)',
                    border: `1px solid ${showTopicFigures ? 'var(--success)' : 'var(--border)'}`,
                    color: showTopicFigures ? 'var(--ink-emerald)' : 'var(--text-sub)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <ImageIcon size={12} /> {showTopicFigures ? 'ซ่อนภาพประกอบทบทวน' : 'ภาพประกอบทบทวน'}
                </button>
              )}
            </div>
          </div>

          {principleViewMode === 'pathway' && questionPathway ? (
            <ClinicalPathwayDiagram pathway={questionPathway} compact={true} />
          ) : coreSteps.length > 1 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {coreSteps.map((stepTxt, sIdx) => (
                <div key={sIdx} style={{
                  display: 'flex',
                  gap: '0.65rem',
                  alignItems: 'flex-start',
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-inner)',
                  padding: '0.65rem 0.85rem',
                  lineHeight: 1.65,
                  color: 'var(--text-sub)',
                  fontSize: '0.9rem'
                }}>
                  <span className="expl-step-num">{sIdx + 1}</span>
                  <div style={{ flex: 1, whiteSpace: 'pre-wrap' }}>{stepTxt}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ lineHeight: 1.7, whiteSpace: 'pre-wrap', color: 'var(--text-sub)', fontSize: '0.92rem' }}>
              {core_principle}
            </div>
          )}

          {showTopicPathway && (
            <div style={{ marginTop: '0.75rem' }}>
              {loadingTopicPathway ? (
                <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-inner)', background: 'var(--surface-subtle)', border: '1px solid var(--border)', color: 'var(--text-sub)', fontSize: '0.84rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Loader2 size={15} className="spin" /> กำลังโหลดแผนผัง Master Protocol & Pathogenesis...
                </div>
              ) : topicPathways && topicPathways.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {topicPathways.slice(0, 2).map(tp => (
                    <ClinicalPathwayDiagram key={tp.id} pathway={tp} compact={true} />
                  ))}
                </div>
              ) : (
                <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-inner)', background: 'var(--surface-subtle)', border: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  ยังไม่พบแผนผัง Master Protocol สำหรับหัวข้อนี้ ลองเปิดในห้องเรียน Textbook & Evidence ด้านล่าง
                </div>
              )}
            </div>
          )}

          {showTopicFigures && (
            <div style={{ marginTop: '0.75rem' }}>
              {loadingTopicFigures ? (
                <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-inner)', background: 'var(--surface-subtle)', border: '1px solid var(--border)', color: 'var(--text-sub)', fontSize: '0.84rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Loader2 size={15} className="spin" /> กำลังโหลดภาพประกอบทบทวน...
                </div>
              ) : topicFigures && topicFigures.length > 0 ? (
                <Suspense fallback={
                  <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-inner)', background: 'var(--surface-subtle)', border: '1px solid var(--border)', color: 'var(--text-sub)', fontSize: '0.84rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <Loader2 size={15} className="spin" /> กำลังเตรียมภาพประกอบ...
                  </div>
                }>
                  <LazyLectureFigureGallery
                    figures={topicFigures}
                    anchorId={`expl-figs-${question?.id || 'cur'}`}
                    compact={true}
                  />
                </Suspense>
              ) : (
                <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-inner)', background: 'var(--surface-subtle)', border: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  ยังไม่พบภาพประกอบสำหรับหัวข้อนี้
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── 4. Choice-by-Choice Breakdown (Accordion for Scannability) ── */}
      {orderedChoiceEntries.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <button
            type="button"
            className="expl-choice-toggle-btn"
            onClick={() => setShowAllChoices(v => !v)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              textAlign: 'left',
              padding: '0.65rem 0.9rem',
              borderRadius: 'var(--radius-inner)',
              background: 'var(--surface-subtle)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
              fontFamily: 'inherit',
              fontSize: '0.86rem',
              fontWeight: 700,
              cursor: 'pointer',
              marginBottom: showAllChoices ? '0.6rem' : 0,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: 0, textAlign: 'left' }}>
              <Target size={15} color="var(--primary-light)" style={{ flexShrink: 0 }} />
              <span>วิเคราะห์ตัวเลือกรายข้อ (เปรียบเทียบทั้ง {orderedChoiceEntries.length} ตัวเลือก)</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--primary-light)', fontSize: '0.78rem', fontWeight: 600, flexShrink: 0, whiteSpace: 'nowrap' }}>
              {showAllChoices ? (
                <>ซ่อนลง <ChevronUp size={15} /></>
              ) : (
                <>ดูทั้ง {orderedChoiceEntries.length} ข้อ <ChevronDown size={15} /></>
              )}
            </span>
          </button>
          {showAllChoices && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {orderedChoiceEntries.map(([label, text]) => {
                const lblUp = String(label).trim().toUpperCase();
                const isCorrect = lblUp === actualCorrect.toUpperCase();
                const isUserPickedWrong = Boolean(userAnsClean && lblUp === userAnsClean.toUpperCase() && !isCorrect);
                const cText = choiceTextMap[lblUp];
                return (
                  <div key={label} style={{
                    background: isCorrect
                      ? 'rgba(16, 185, 129, 0.08)'
                      : isUserPickedWrong
                      ? 'rgba(239, 68, 68, 0.07)'
                      : 'var(--surface-subtle)',
                    border: `1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.3)' : isUserPickedWrong ? 'rgba(239, 68, 68, 0.28)' : 'var(--border)'}`,
                    borderLeft: `3px solid ${isCorrect ? 'var(--success)' : isUserPickedWrong ? 'var(--danger)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-inner)',
                    padding: '0.7rem 0.9rem',
                    fontSize: '0.88rem',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                      <strong style={{ color: isCorrect ? 'var(--ink-emerald)' : isUserPickedWrong ? 'var(--ink-rose)' : 'var(--text)' }}>
                        ตัวเลือก {toDisplayLabel(label)}{cText ? `: ${cText}` : ''}
                      </strong>
                      {isCorrect && (
                        <span className="expl-status-chip expl-status-chip--correct" style={{ fontSize: '0.68rem', padding: '0.06rem 0.45rem' }}>
                          คำตอบที่ถูก
                        </span>
                      )}
                      {isUserPickedWrong && (
                        <span className="expl-status-chip expl-status-chip--wrong" style={{ fontSize: '0.68rem', padding: '0.06rem 0.45rem' }}>
                          ข้อที่คุณเลือก
                        </span>
                      )}
                    </div>
                    <div style={{ color: isCorrect ? 'var(--text)' : 'var(--text-sub)', lineHeight: 1.58 }}>
                      {text}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── 5. Future Prediction / Clinical Pearl ── */}
      {future_prediction && (
        <div className="expl-callout expl-callout--teal">
          <div style={{ color: 'var(--primary-light)', fontWeight: 700, marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.86rem' }}>
            <Sparkles size={14} /> {parsed.clinical_pearl && !parsed.future_prediction ? 'Clinical Pearl / จุดเน้นและแนวทางพลิกแพลงข้อสอบ' : "Professor's Wisdom / แนวโน้มข้อสอบ"}
          </div>
          <div style={{ color: 'var(--text-sub)', fontSize: '0.88rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
            {future_prediction}
          </div>
        </div>
      )}

      {/* ── 6. Textbook Reference + Thai Dental Council / Specialty Society Protocol Reference ── */}
      {legal_citation && (
        <div className="expl-callout" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.82rem', color: 'var(--text-sub)' }}>
          <BookOpen size={14} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--primary-light)' }} />
          <span><strong style={{ color: 'var(--text)' }}>แหล่งอ้างอิง:</strong> {legal_citation}</span>
        </div>
      )}

      {thaiRefInfo && (
        <div className="expl-callout expl-callout--thai" style={{ marginBottom: 0 }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-emerald)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} /> เกณฑ์ประเทศไทย: {thaiRefInfo.org}
          </div>
          <div style={{ fontSize: '0.83rem', color: 'var(--text-sub)', lineHeight: 1.55 }}>
            {thaiRefInfo.protocol}
          </div>
        </div>
      )}

      {/* ── Layer 2: Big Picture, Umbrella Map & Obsidian Differential / Algorithm ── */}
      {(umbrellaMatch?.branch || (qKG?.kbCards && qKG.kbCards.length > 0) || qKG?.profile?.sibs?.length > 0) && (
        <div className="expl-kg-section">
          <button
            type="button"
            className="expl-kg-toggle"
            aria-expanded={showDeepContext}
            onClick={() => setShowDeepContext((v) => !v)}
          >
            <span className="expl-kg-toggle-left">
              <Layers size={15} className="expl-kg-toggle-icon" />
              <span>ภาพรวมร่มใหญ่ & ความรู้เชิงลึกจาก Obsidian</span>
              {qKG?.hasDiffOrAlgo && (
                <span className="expl-kg-mini-tag">มีตาราง/Algorithm</span>
              )}
            </span>
            <span className="expl-kg-toggle-right">
              <span>{showDeepContext ? 'ซ่อนลง' : `${(qKG?.kbCards?.length || 0) + (umbrellaMatch?.branch ? 1 : 0)} การ์ด`}</span>
              {showDeepContext ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </span>
          </button>

          {showDeepContext && (
            <div className="expl-kg-body">
              {umbrellaMatch?.branch && (
                <div className="expl-kg-card is-umbrella">
                  <div className="expl-kg-card-head">
                    <span className="expl-kg-source-badge tone-blue">Umbrella Concept Map · {umbrellaMatch.map.shortName}</span>
                    <span className="expl-kg-card-sub">{umbrellaMatch.map.badge}</span>
                  </div>
                  <div className="expl-kg-card-title">{umbrellaMatch.branch.topic}</div>
                  <ul className="expl-kg-bullets">
                    {umbrellaMatch.branch.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                  {qKG?.profile?.sibs?.length > 0 && (
                    <div className="expl-kg-sib-row">
                      <span className="expl-kg-sib-label">หัวข้อพี่น้องในสาขานี้:</span>
                      {qKG.profile.sibs.map((sib) => (
                        <button
                          key={sib}
                          type="button"
                          className="expl-kg-chip-btn"
                          onClick={() => onPracticeTopic && onPracticeTopic({ mode: 'practice', must_know_topic: sib, count: 5 })}
                          disabled={!onPracticeTopic}
                        >
                          {sib}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {!umbrellaMatch?.branch && qKG?.profile?.sibs?.length > 0 && (
                <div className="expl-kg-card is-umbrella">
                  <div className="expl-kg-sib-row" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
                    <span className="expl-kg-sib-label">หัวข้อพี่น้องในสาขา {qCategory}:</span>
                    {qKG.profile.sibs.map((sib) => (
                      <button
                        key={sib}
                        type="button"
                        className="expl-kg-chip-btn"
                        onClick={() => onPracticeTopic && onPracticeTopic({ mode: 'practice', must_know_topic: sib, count: 5 })}
                        disabled={!onPracticeTopic}
                      >
                        {sib}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {qKG?.kbCards?.map((card) => {
                const meta = KB_GROUP_META[card.g] || KB_GROUP_META.ebd;
                return (
                  <div key={card.id} className="expl-kg-card">
                    <div className="expl-kg-card-head">
                      <span className={`expl-kg-source-badge tone-${meta.tone}`}>{meta.label}</span>
                      <span className="expl-kg-card-sub">{card.src}</span>
                    </div>
                    <div className="expl-kg-card-title">{card.t}</div>

                    {card.a?.length > 0 && (
                      <div className="expl-kg-algo-box">
                        {card.a.map((step, i) => (
                          <div key={i} className="expl-kg-algo-line">{step}</div>
                        ))}
                      </div>
                    )}

                    {card.b?.length > 0 && (
                      <ul className="expl-kg-bullets">
                        {card.b.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}

                    {card.tb?.map((tbl, tIdx) => (
                      <div key={tIdx} className="expl-kg-table-wrap">
                        <table className="expl-kg-table">
                          <thead>
                            <tr>
                              {tbl.headers.map((h, hIdx) => (
                                <th key={hIdx}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {tbl.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx}>{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Layer 3: Connect & Extend (Same-Stem / NL1↔NL2 Bridge / Recycled / Labs) ── */}
      {(connectLinkCount > 0 || labCrossLinks.length > 0) && (
        <div className="expl-kg-section">
          <button
            type="button"
            className="expl-kg-toggle"
            aria-expanded={showConnectExtend}
            onClick={() => setShowConnectExtend((v) => !v)}
          >
            <span className="expl-kg-toggle-left">
              <Network size={15} className="expl-kg-toggle-icon" />
              <span>เชื่อมโยง & ต่อยอด (เคสเดียวกัน · NL1↔NL2 · ข้อแนวเดียวกัน)</span>
            </span>
            <span className="expl-kg-toggle-right">
              <span className="oa-tabular">{showConnectExtend ? 'ซ่อนลง' : `${connectLinkCount} จุดเชื่อม`}</span>
              {showConnectExtend ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </span>
          </button>

          {showConnectExtend && (
            <div className="expl-kg-body">
              {qKG?.stemSiblings?.length > 0 && (
                <div className="expl-kg-link-group">
                  <div className="expl-kg-link-title">โจทย์ต่อยอดในเคสคนไข้เดียวกัน (Same Stem)</div>
                  <div className="expl-kg-link-list">
                    {qKG.stemSiblings.map((s) => (
                      <div key={s.id} className="expl-kg-link-item">
                        <div className="expl-kg-link-main">
                          <span className="expl-kg-link-meta">
                            #{s.id} · {s.cat} {s.cross && <b className="expl-kg-cross-tag">ข้ามสาขา</b>}
                          </span>
                          <div className="expl-kg-link-q">{s.q}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {qKG?.bridgeLinks?.length > 0 && (
                <div className="expl-kg-link-group">
                  <div className="expl-kg-link-title">
                    สะพานความรู้ข้ามสนาม ({question?.exam_level === 'nl1' ? 'ต่อยอดสู่คลินิก NL 2' : 'ทวนฐานพรีคลินิก NL 1'})
                  </div>
                  <div className="expl-kg-link-list">
                    {qKG.bridgeLinks.map((b) => (
                      <div key={b.id} className="expl-kg-link-item is-bridge">
                        <div className="expl-kg-link-main">
                          <span className="expl-kg-link-meta oa-tabular">
                            {b.lvl.toUpperCase()} {b.yr ? `ปี ${b.yr}` : ''} · {b.cat} · คล้าย {b.sim}%
                          </span>
                          <div className="expl-kg-link-q">{b.q}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {qKG?.similarLinks?.length > 0 && (
                <div className="expl-kg-link-group">
                  <div className="expl-kg-link-title">ข้อสอบแนวเดียวกันจากปีอื่น (Recycled / Related)</div>
                  <div className="expl-kg-link-list">
                    {qKG.similarLinks.map((sm) => (
                      <div key={sm.id} className="expl-kg-link-item">
                        <div className="expl-kg-link-main">
                          <span className="expl-kg-link-meta oa-tabular">
                            #{sm.id} {sm.yr ? `ปี ${sm.yr}` : ''} · {sm.cat} · คล้าย {sm.sim}%
                          </span>
                          <div className="expl-kg-link-q">{sm.q}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {qKG?.profile?.cross?.length > 0 && (
                <div className="expl-kg-sib-row">
                  <span className="expl-kg-sib-label">สาขาที่มักออกคู่กันในเคสเดียวกัน:</span>
                  {qKG.profile.cross.map((cr) => (
                    <span key={cr} className="expl-kg-meta-pill">{cr}</span>
                  ))}
                </div>
              )}

              {labCrossLinks.length > 0 && targetTopicId && (
                <div className="expl-kg-sib-row">
                  <span className="expl-kg-sib-label">ฝึกเสริมใน Study Hub:</span>
                  {labCrossLinks.map((lk) => (
                    <button
                      key={lk.id}
                      type="button"
                      className="expl-kg-chip-btn"
                      onClick={() => {
                        setStudyModalTab('synthesized');
                        setStudyModalGuideId(targetTopicId);
                      }}
                    >
                      {lk.label.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+/u, '')}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── 7. Interactive Mentor Action Bar ── */}
      {(targetTopicId || (onPracticeTopic && question?.must_know_topic)) && (
        <div className="expl-mentor-bar">
          {targetTopicId && (
            <button
              type="button"
              className="expl-study-btn"
              onClick={(e) => {
                e.stopPropagation();
                setStudyModalTab('synthesized');
                setStudyModalGuideId(targetTopicId);
              }}
            >
              <Layers size={14} /> เปิดบทเรียน & Flashcards
            </button>
          )}

          {onPracticeTopic && question?.must_know_topic && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onPracticeTopic({ mode: 'practice', must_know_topic: question.must_know_topic, count: 5 })}
            >
              <Target size={14} style={{ color: 'var(--primary-light)' }} /> ฝึกโจทย์คู่ขนาน (5 ข้อ)
            </button>
          )}
        </div>
      )}

      {/* ── 8. Standalone Deep Study Modal ── */}
      {studyModalGuideId && (
        <Suspense fallback={null}>
          <ClinicalStudyHub
            isModal={true}
            initialTopicId={studyModalGuideId}
            initialClassroomTab={studyModalTab}
            initialQuestion={modalQuestion}
            initialQuestionId={question?.id || null}
            onStartExam={onPracticeTopic}
            onClose={handleCloseStudyModal}
          />
        </Suspense>
      )}

    </div>
  );
}
