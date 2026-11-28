import React, { useMemo, useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Shuffle, ArrowRight, RotateCcw, Brain, Award } from 'lucide-react';
import { API_BASE } from '../config';
import RichLectureText from './RichLectureText';

const THAI_CHOICE_LABELS = ['ก', 'ข', 'ค', 'ง'];

const MASTERY_LABELS = {
  green: 'พร้อมสอบ!',
  yellow: 'พอจำได้',
  red: 'ยังสับสน',
};

function rotateSlice(arr, seed, count) {
  if (!arr.length) return [];
  const offset = Math.abs(seed) % arr.length;
  const out = [];
  for (let i = 0; i < Math.min(count, arr.length); i++) {
    out.push(arr[(offset + i) % arr.length]);
  }
  return out;
}

function buildExamQuestions(guidedCases = [], seed = 0) {
  if (!Array.isArray(guidedCases) || guidedCases.length === 0) return [];

  const buckets = { R: [], A: [], P: [], other: [] };
  guidedCases.forEach((c) => {
    const hasChoices = Array.isArray(c?.step2_clinical_case?.choices) && c.step2_clinical_case.choices.length >= 2;
    const correct = String(c?.step3_evidence_resolution?.correct_answer || '').trim().toUpperCase();
    if (!hasChoices || !correct) return;
    const lvl = c.cognitive_level;
    if (lvl === 'R' || lvl === 'A' || lvl === 'P') buckets[lvl].push(c);
    else buckets.other.push(c);
  });

  const picked = [];
  const pickedIds = new Set();
  const tryAdd = (c) => {
    if (!c || pickedIds.has(c.id) || picked.length >= 3) return;
    pickedIds.add(c.id);
    picked.push(c);
  };

  // Prioritize 1 R, 1 A, 1 P rotated by seed
  ['R', 'A', 'P'].forEach((lvl, idx) => {
    const b = buckets[lvl];
    if (b.length > 0) {
      tryAdd(b[(seed + idx) % b.length]);
    }
  });

  const pool = [...buckets.R, ...buckets.A, ...buckets.P, ...buckets.other];
  for (const c of rotateSlice(pool, seed, pool.length)) {
    tryAdd(c);
    if (picked.length >= 3) break;
  }

  return picked.map((c) => {
    const correctLabel = String(c.step3_evidence_resolution?.correct_answer || '').trim().toUpperCase();
    const explMap = c.step3_evidence_resolution?.choice_explanations || {};
    const stem = c.step2_clinical_case?.stem || '';
    const prompt = c.step2_clinical_case?.proposition || c.step2_clinical_case?.question_text || stem;
    return {
      id: `exam-${c.id}`,
      source: 'exam',
      questionId: c.id,
      cogLevel: c.cognitive_level || 'A',
      stem: stem && stem !== prompt ? stem : '',
      prompt,
      imagePath: c.image_path || '',
      choices: c.step2_clinical_case.choices.map((ch) => ({
        label: String(ch.label || '').trim().toUpperCase(),
        text: ch.text || '',
      })),
      correctLabel,
      rationale:
        explMap[correctLabel] ||
        c.step3_evidence_resolution?.key_takeaway ||
        c.step1_textbook_lesson?.clinical_pearl ||
        '',
      pearl: c.step1_textbook_lesson?.clinical_pearl || '',
    };
  });
}

function buildMatrixQuestions(guide, seed = 0) {
  if (!guide || !Array.isArray(guide.matrix_rows) || guide.matrix_rows.length < 3) return [];
  const headers = Array.isArray(guide.matrix_headers) ? guide.matrix_headers : [];
  const keyHeader = String(headers[0] || 'หัวข้อ').trim();

  // Keep valid rows with unique first-column answers and at least one clue cell
  const validRows = [];
  const seenKeys = new Set();
  guide.matrix_rows.forEach((row, rIdx) => {
    if (!Array.isArray(row) || row.length < 2) return;
    const keyVal = String(row[0] ?? '').trim();
    if (!keyVal || seenKeys.has(keyVal)) return;
    const clues = [];
    for (let cIdx = 1; cIdx < Math.min(row.length, 4); cIdx++) {
      const val = String(row[cIdx] ?? '').trim();
      if (!val || val === '-') continue;
      clues.push({
        header: String(headers[cIdx] ?? `เกณฑ์ที่ ${cIdx}`).trim(),
        value: val,
      });
    }
    if (clues.length === 0) return;
    seenKeys.add(keyVal);
    validRows.push({ rIdx, keyVal, row, clues });
  });

  if (validRows.length < 3) return [];

  const targets = rotateSlice(validRows, seed, 3);
  return targets.map((target, qIdx) => {
    const distractors = validRows
      .filter((r) => r.keyVal !== target.keyVal)
      .sort((a, b) => ((a.rIdx + seed + qIdx) % 7) - ((b.rIdx + seed + qIdx) % 7))
      .slice(0, 3);

    const rawOptions = [target, ...distractors].map((item) => ({
      text: item.keyVal,
      isCorrect: item.keyVal === target.keyVal,
    }));

    // Deterministic rotation based on seed + qIdx so correct option varies cleanly
    const shift = (seed + qIdx + 1) % rawOptions.length;
    const rotated = rawOptions.map((_, i) => rawOptions[(i + shift) % rawOptions.length]);

    let correctLabel = THAI_CHOICE_LABELS[0];
    const choices = rotated.map((opt, idx) => {
      const lbl = THAI_CHOICE_LABELS[idx] || String(idx + 1);
      if (opt.isCorrect) correctLabel = lbl;
      return { label: lbl, text: opt.text };
    });

    const summaryRows = [];
    for (let cIdx = 1; cIdx < target.row.length; cIdx++) {
      const val = String(target.row[cIdx] ?? '').trim();
      if (val) {
        summaryRows.push(`${headers[cIdx] || `เกณฑ์ที่ ${cIdx}`}: ${val}`);
      }
    }

    return {
      id: `matrix-${target.rIdx}-${seed}`,
      source: 'matrix',
      questionId: null,
      cogLevel: null,
      stem: '',
      clues: target.clues.slice(0, 2),
      prompt: `จากลักษณะจำเพาะข้างต้น ตรงกับ "${keyHeader}" ข้อใดมากที่สุด?`,
      choices,
      correctLabel,
      rationale: `${target.keyVal} — ${summaryRows.join(' | ')}`,
      pearl: guide.pearl || guide.high_yield_pearl || '',
    };
  });
}

export default function LectureQuickCheck({
  topicId,
  guide = null,
  guidedCases = null,
  topicMasteryValue = undefined,
  onUpdateMastery = null,
  onOpenGuidedCase = null,
}) {
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [qId]: chosenLabel }

  useEffect(() => {
    setCurrentIdx(0);
    setAnswers({});
    setShuffleSeed(0);
  }, [topicId]);

  const questions = useMemo(() => {
    const examQs = buildExamQuestions(guidedCases, shuffleSeed);
    if (examQs.length > 0) return examQs;
    return buildMatrixQuestions(guide, shuffleSeed);
  }, [guidedCases, guide, shuffleSeed]);

  if (!questions || questions.length === 0) return null;

  const currentQ = questions[currentIdx] || questions[0];
  const isExamSource = questions[0]?.source === 'exam';
  const selectedLabel = answers[currentQ.id] || null;
  const isAnswered = Boolean(selectedLabel);
  const isCorrect = selectedLabel === currentQ.correctLabel;

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const score = questions.filter((q) => answers[q.id] === q.correctLabel).length;
  const allCompleted = answeredCount === questions.length;

  const recommendedLevel =
    score === questions.length ? 'green' : score >= Math.ceil(questions.length * 0.5) ? 'yellow' : 'red';
  const recLabel = MASTERY_LABELS[recommendedLevel];
  const alreadyMatchesMastery = topicMasteryValue === recommendedLevel;

  const handleReshuffle = () => {
    setShuffleSeed((s) => s + 1);
    setCurrentIdx(0);
    setAnswers({});
  };

  return (
    <div className="lecture-quickcheck-card">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.55rem',
          marginBottom: '0.9rem',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Brain size={17} style={{ color: 'var(--primary-light)' }} />
            ✅ Quick Check ท้ายบท ({questions.length} ข้อวัดความเข้าใจ)
          </span>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '0.16rem 0.55rem',
              borderRadius: '999px',
              background: isExamSource ? 'rgba(16, 185, 129, 0.14)' : 'rgba(56, 189, 248, 0.14)',
              color: isExamSource ? 'var(--ink-emerald)' : 'var(--ink-sky)',
            }}
          >
            {isExamSource ? 'ข้อสอบจริงจากคลัง' : 'ทบทวนจากตาราง Masterclass'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <div className="lecture-quickcheck-dots" role="tablist" aria-label="เลือกข้อ Quick Check">
            {questions.map((q, idx) => {
              const ans = answers[q.id];
              const qRight = ans && ans === q.correctLabel;
              const qWrong = ans && ans !== q.correctLabel;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`lecture-quickcheck-dot ${idx === currentIdx ? 'is-current' : ''} ${
                    qRight ? 'is-right' : qWrong ? 'is-wrong' : ''
                  }`}
                  title={`ข้อที่ ${idx + 1}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleReshuffle}
            className="btn btn-secondary btn-sm"
            style={{
              fontSize: '0.74rem',
              fontWeight: 700,
              padding: '0.24rem 0.6rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Shuffle size={12} /> สุ่มชุดใหม่
          </button>
        </div>
      </div>

      {/* Active Question Body */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary-light)' }}>
            ข้อ {currentIdx + 1} / {questions.length}
          </span>
          {currentQ.questionId && (
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              (Q#{currentQ.questionId} • ระดับ {currentQ.cogLevel})
            </span>
          )}
        </div>

        {currentQ.stem && (
          <div
            style={{
              padding: '0.75rem 0.95rem',
              borderRadius: '10px',
              background: 'var(--surface-subtle)',
              borderLeft: '3px solid var(--primary)',
              fontSize: '0.86rem',
              lineHeight: 1.65,
              color: 'var(--text-sub)',
              marginBottom: '0.7rem',
              whiteSpace: 'pre-wrap',
            }}
          >
            {currentQ.stem}
          </div>
        )}

        {Array.isArray(currentQ.clues) && currentQ.clues.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
              padding: '0.8rem 0.95rem',
              borderRadius: '10px',
              background: 'var(--surface-subtle)',
              border: '1px solid var(--border)',
              marginBottom: '0.75rem',
            }}
          >
            {currentQ.clues.map((cl, idx) => (
              <div key={idx} style={{ fontSize: '0.86rem', lineHeight: 1.6, color: 'var(--text)' }}>
                <strong style={{ color: 'var(--primary-light)' }}>{cl.header}:</strong>{' '}
                <RichLectureText text={cl.value} inline highlightNumbers />
              </div>
            ))}
          </div>
        )}

        {currentQ.imagePath && (
          <div style={{ marginBottom: '0.75rem' }}>
            <img
              src={`${API_BASE}/images/${currentQ.imagePath}`}
              alt="Clinical Figure"
              style={{ maxWidth: '100%', maxHeight: '240px', borderRadius: '10px', border: '1px solid var(--border)' }}
            />
          </div>
        )}

        <div style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--text)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
          <RichLectureText text={currentQ.prompt} inline />
        </div>

        {/* Choices */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          {currentQ.choices.map((ch) => {
            const pickedThis = selectedLabel === ch.label;
            const correctThis = ch.label === currentQ.correctLabel;
            let stateCls = '';
            if (isAnswered) {
              if (correctThis) stateCls = 'is-correct';
              else if (pickedThis) stateCls = 'is-wrong';
            }

            return (
              <button
                key={ch.label}
                type="button"
                disabled={isAnswered}
                onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: ch.label }))}
                className={`lecture-quickcheck-choice ${stateCls}`}
              >
                <span className="lecture-quickcheck-choice-badge">
                  {isAnswered && correctThis ? '✓' : isAnswered && pickedThis ? '✗' : ch.label}
                </span>
                <span style={{ flex: 1, textAlign: 'left', lineHeight: 1.55 }}>
                  <RichLectureText text={ch.text} inline highlightNumbers />
                </span>
              </button>
            );
          })}
        </div>

        {/* Instant Rationale */}
        {isAnswered && (
          <div
            style={{
              marginTop: '0.85rem',
              padding: '0.85rem 1rem',
              borderRadius: '10px',
              background: isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.09)',
              border: `1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.35)' : 'rgba(244, 63, 94, 0.35)'}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <span
                style={{
                  fontSize: '0.84rem',
                  fontWeight: 800,
                  color: isCorrect ? 'var(--ink-emerald)' : 'var(--ink-rose)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                {isCorrect
                  ? `ถูกต้อง! (ตอบ ${currentQ.correctLabel})`
                  : `ยังคลาดเคลื่อน — เฉลยคือข้อ ${currentQ.correctLabel}`}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                {currentQ.questionId && onOpenGuidedCase && (
                  <button
                    type="button"
                    onClick={() => onOpenGuidedCase(currentQ.questionId)}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.73rem', fontWeight: 700, padding: '0.22rem 0.55rem' }}
                  >
                    🧑‍🏫 ดูเฉลยละเอียดทุกตัวเลือก
                  </button>
                )}

                {currentIdx < questions.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                    className="btn btn-primary btn-sm"
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      padding: '0.24rem 0.65rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    ข้อถัดไป <ArrowRight size={13} />
                  </button>
                )}
              </div>
            </div>

            {currentQ.rationale && (
              <div style={{ fontSize: '0.84rem', color: 'var(--text-sub)', lineHeight: 1.65 }}>
                <RichLectureText text={currentQ.rationale} inline highlightNumbers />
              </div>
            )}
          </div>
        )}

        {/* Score Summary & Mastery Recommendation */}
        {allCompleted && (
          <div
            style={{
              marginTop: '0.95rem',
              padding: '0.9rem 1.05rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(16, 185, 129, 0.08))',
              border: '1px solid rgba(37, 99, 235, 0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <Award size={20} style={{ color: 'var(--primary-light)' }} />
              <div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text)' }}>
                  สรุป Quick Check: ได้คะแนน {score} / {questions.length} ข้อ
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-sub)' }}>
                  ประเมินระดับความแม่นยำแนะนำสำหรับบทนี้: <strong>{recLabel}</strong>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              {onUpdateMastery && topicId && (
                <button
                  type="button"
                  disabled={alreadyMatchesMastery}
                  onClick={() => onUpdateMastery(topicId, recommendedLevel)}
                  className="btn btn-primary btn-sm"
                  style={{
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    padding: '0.32rem 0.8rem',
                    opacity: alreadyMatchesMastery ? 0.75 : 1,
                  }}
                >
                  {alreadyMatchesMastery
                    ? `✓ บันทึกสถานะ "${recLabel}" แล้ว`
                    : `บันทึกสถานะ "${recLabel}" สำหรับบทนี้`}
                </button>
              )}
              <button
                type="button"
                onClick={handleReshuffle}
                className="btn btn-secondary btn-sm"
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  padding: '0.3rem 0.7rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <RotateCcw size={13} /> ทำชุดใหม่
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
