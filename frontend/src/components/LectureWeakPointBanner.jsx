import React from 'react';
import { Target, Stethoscope } from 'lucide-react';

export default function LectureWeakPointBanner({
  topicId,
  weakTopic = null,
  wrongCases = [],
  canOpenInTeacher = false,
  onOpenInTeacher = null,
  onOpenMistakeClinic = null,
}) {
  const cases = Array.isArray(wrongCases) ? wrongCases : [];
  const wrongCount = weakTopic?.wrong_count ?? cases.length;

  if (!weakTopic && cases.length === 0) return null;

  return (
    <div className="lecture-weakpoint-banner">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.6rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '0.88rem',
              fontWeight: 800,
              color: 'var(--ink-rose)',
            }}
          >
            <Target size={16} /> 🎯 จุดอ่อนของคุณในบทนี้
          </span>

          <span className="lecture-wrong-badge">
            {weakTopic?.accuracy_pct !== undefined
              ? `ตอบถูก ${weakTopic.accuracy_pct}% • พลาด ${wrongCount} ข้อ`
              : `เคยพลาด ${wrongCount} ข้อ`}
          </span>
        </div>

        {onOpenMistakeClinic && (
          <button
            type="button"
            onClick={() => onOpenMistakeClinic(topicId)}
            className="btn btn-secondary btn-sm"
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '0.28rem 0.7rem',
              borderColor: 'rgba(244, 63, 94, 0.4)',
              color: 'var(--ink-rose)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <Stethoscope size={13} /> เปิดดูข้อที่ผิดทั้งหมดในคลินิกจุดอ่อน
          </button>
        )}
      </div>

      {cases.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.4rem',
            marginTop: '0.55rem',
          }}
        >
          <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            ข้อที่เคยพลาด:
          </span>
          {cases.slice(0, 4).map((wc) => {
            const preview = String(wc.question_preview || '').trim();
            const shortPreview =
              preview.length > 42 ? `${preview.slice(0, 42)}…` : preview;
            return (
              <button
                key={wc.question_id}
                type="button"
                title={preview || `ข้อ Q#${wc.question_id}`}
                onClick={() => {
                  if (canOpenInTeacher && onOpenInTeacher) {
                    onOpenInTeacher(wc.question_id);
                  } else if (onOpenMistakeClinic) {
                    onOpenMistakeClinic(topicId);
                  }
                }}
                className="lecture-weakpoint-chip"
              >
                <strong>Q#{wc.question_id}</strong>
                {shortPreview && <span>· {shortPreview}</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
