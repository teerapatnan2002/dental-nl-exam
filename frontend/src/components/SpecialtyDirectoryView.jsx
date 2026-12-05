import React from 'react';
import { BookOpen, ChevronRight } from 'lucide-react';
import RichLectureText from './RichLectureText';

export default function SpecialtyDirectoryView({
  specialtySections,
  visibleSpecialtySections,
  selectedSpecialty,
  searchQuery,
  allStudyGuides,
  topicMastery,
  masteryMeta,
  wrongCountByTopic = {},
  onSelectSpecialty,
  onOpenTextbook,
  onOpenTopic,
  onOpenMasterclass,
}) {
  return (
    <div style={{ padding: 'clamp(1rem, 2.5vw, 1.75rem)', background: 'var(--bg-surface)' }}>
      <div style={{ maxWidth: '1220px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
        {/* Top Directory Intro Banner */}
        <div
          style={{
            padding: '1.15rem 1.35rem',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(2, 132, 199, 0.04))',
            border: '1px solid rgba(37, 99, 235, 0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.85rem',
          }}
        >
          <div>
            <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem', fontWeight: 800, color: 'var(--text)' }}>
              📚 สารบัญเลกเชอร์แยกตามสาขาวิชาทันตแพทยศาสตร์ (11 สาขาวิชา)
            </h3>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-sub)', lineHeight: 1.5 }}>
              แยกบทเรียน ทฤษฎี กลไกพยาธิสรีรวิทยา และตารางเปรียบเทียบออกเป็นแต่ละสาขา เรียงลำดับบทที่ 1 ➔ บทสุดท้ายตามสัดส่วนข้อสอบจริง เพื่อให้อ่านเข้าใจจบเป็นรายวิชา
            </div>
          </div>
          {selectedSpecialty !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectSpecialty('all')}
              className="btn btn-secondary btn-sm"
              style={{ fontWeight: 700 }}
            >
              แสดงครบทั้ง 11 สาขาวิชา
            </button>
          )}
        </div>

        {/* Quick Specialty Jump Cards Row when viewing all */}
        {selectedSpecialty === 'all' && !searchQuery.trim() && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 245px), 1fr))',
              gap: '0.65rem',
            }}
          >
            {specialtySections.map((sec) => (
              <button
                key={`jump-${sec.id}`}
                type="button"
                onClick={() => {
                  const el = document.getElementById(`specialty-section-${sec.index}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                style={{
                  textAlign: 'left',
                  padding: '0.7rem 0.85rem',
                  borderRadius: '12px',
                  background: 'var(--surface-card)',
                  border: '1px solid var(--border)',
                  borderLeft: `4px solid ${sec.color}`,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                  transition: 'transform 0.15s ease, border-color 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: sec.color }}>
                    สาขาที่ {sec.index}
                  </span>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    {sec.topics.length} บท • {sec.totalQuestions} ข้อ
                  </span>
                </div>
                <div
                  style={{
                    fontSize: '0.83rem',
                    fontWeight: 700,
                    color: 'var(--text)',
                    lineHeight: 1.35,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {sec.id}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* 11 Specialty Curriculum Sections */}
        {visibleSpecialtySections.length === 0 ? (
          <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            ไม่พบหัวข้อบทเรียนที่ตรงกับคำค้นหา "{searchQuery}"
          </div>
        ) : (
          visibleSpecialtySections.map((sec) => (
            <section
              key={sec.id}
              id={`specialty-section-${sec.index}`}
              style={{
                borderRadius: '16px',
                background: 'var(--surface-card)',
                border: `1px solid ${sec.color}38`,
                borderTop: `4px solid ${sec.color}`,
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
              }}
            >
              {/* Specialty Section Header */}
              <div
                style={{
                  padding: '1.15rem 1.35rem',
                  background: `linear-gradient(135deg, ${sec.color}14, transparent)`,
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.85rem',
                }}
              >
                <div style={{ minWidth: 0, flex: '1 1 320px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        padding: '0.18rem 0.6rem',
                        borderRadius: '999px',
                        background: sec.color,
                        color: '#ffffff',
                      }}
                    >
                      สาขาที่ {sec.index} / 11
                    </span>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '0.18rem 0.6rem',
                        borderRadius: '999px',
                        background: `${sec.color}18`,
                        color: sec.color,
                      }}
                    >
                      {sec.topics.length} บทเรียนหลัก
                    </span>
                    {sec.totalQuestions > 0 && (
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.18rem 0.6rem',
                          borderRadius: '999px',
                          background: 'var(--surface-subtle)',
                          color: 'var(--text-sub)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        ออกสอบจริงรวม {sec.totalQuestions} ข้อ
                      </span>
                    )}
                    {sec.masteryCounts.green > 0 && (
                      <span
                        style={{
                          fontSize: '0.73rem',
                          fontWeight: 700,
                          padding: '0.18rem 0.6rem',
                          borderRadius: '999px',
                          background: masteryMeta.green.bg,
                          color: masteryMeta.green.color,
                          border: `1px solid ${masteryMeta.green.border}`,
                        }}
                      >
                        ✓ พร้อมสอบ {sec.masteryCounts.green}/{sec.topics.length} บท
                      </span>
                    )}
                  </div>

                  <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.22rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.35 }}>
                    {sec.name}
                  </h3>

                  {sec.textbooks.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                        📖 ตำราหลักประจำสาขา:
                      </span>
                      {sec.textbooks.map((tb) => (
                        <button
                          key={tb.id}
                          type="button"
                          onClick={() => onOpenTextbook(sec.id, tb.id)}
                          style={{
                            fontSize: '0.73rem',
                            fontWeight: 600,
                            padding: '0.15rem 0.55rem',
                            borderRadius: '6px',
                            background: 'var(--surface-subtle)',
                            border: '1px solid var(--border)',
                            color: 'var(--text-sub)',
                            cursor: 'pointer',
                          }}
                        >
                          {tb.icon} {tb.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {sec.topics.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onOpenTopic(sec.id, sec.topics[0].id)}
                      className="btn btn-primary btn-sm"
                      style={{
                        background: sec.color,
                        border: 'none',
                        fontWeight: 800,
                        padding: '0.48rem 0.95rem',
                        borderRadius: '10px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <BookOpen size={15} /> เริ่มอ่านสาขานี้ (บทที่ 1 ➔ {sec.topics.length})
                    </button>
                  )}
                  {sec.guides.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onOpenMasterclass(sec.id, sec.guides[0].id)}
                      className="btn btn-secondary btn-sm"
                      style={{
                        fontWeight: 700,
                        padding: '0.45rem 0.85rem',
                        borderRadius: '10px',
                      }}
                    >
                      ตารางสรุป Masterclass ({sec.guides.length})
                    </button>
                  )}
                </div>
              </div>

              {/* Numbered Chapters Grid inside this Specialty */}
              <div
                style={{
                  padding: '1rem 1.25rem 1.25rem',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
                  gap: '0.75rem',
                }}
              >
                {sec.topics.map((topic, tIdx) => {
                  const guide = allStudyGuides[topic.id];
                  const mLvl = topicMastery[topic.id];
                  const wrongCount = wrongCountByTopic[topic.id] || 0;
                  return (
                    <div
                      key={topic.id}
                      onClick={() => onOpenTopic(sec.id, topic.id)}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        background: 'var(--surface-subtle)',
                        border: '1px solid var(--border)',
                        borderLeft: `4px solid ${sec.color}`,
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '0.35rem' }}>
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 800,
                              padding: '0.12rem 0.5rem',
                              borderRadius: '6px',
                              background: `${sec.color}18`,
                              color: sec.color,
                            }}
                          >
                            บทที่ {tIdx + 1}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            {wrongCount > 0 && (
                              <span className="lecture-wrong-badge">
                                พลาด {wrongCount} ข้อ
                              </span>
                            )}
                            {mLvl && masteryMeta[mLvl] && (
                              <span
                                style={{
                                  fontSize: '0.66rem',
                                  fontWeight: 700,
                                  padding: '0.08rem 0.42rem',
                                  borderRadius: '6px',
                                  background: masteryMeta[mLvl].bg,
                                  color: masteryMeta[mLvl].color,
                                  border: `1px solid ${masteryMeta[mLvl].border}`,
                                }}
                              >
                                {masteryMeta[mLvl].label}
                              </span>
                            )}
                            {topic.question_count > 0 && (
                              <span
                                style={{
                                  fontSize: '0.7rem',
                                  fontWeight: 800,
                                  color: 'var(--text-muted)',
                                  background: 'var(--surface-card)',
                                  padding: '0.1rem 0.45rem',
                                  borderRadius: '8px',
                                  border: '1px solid var(--border)',
                                }}
                              >
                                {topic.question_count} ข้อ
                              </span>
                            )}
                          </div>
                        </div>

                        <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text)', lineHeight: 1.4, marginBottom: '0.2rem' }}>
                          {topic.title_th}
                        </div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginBottom: guide?.overview ? '0.35rem' : 0 }}>
                          {topic.title_en || topic.id}
                        </div>

                        {guide?.overview && (
                          <div
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--text-sub)',
                              lineHeight: 1.45,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            <RichLectureText text={guide.overview} inline />
                          </div>
                        )}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '6px',
                          paddingTop: '0.4rem',
                          borderTop: '1px dashed var(--border)',
                          marginTop: '0.15rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                          {topic.cognitive_counts && (topic.cognitive_counts.R + topic.cognitive_counts.A + topic.cognitive_counts.P > 0) && (
                            <>
                              <span style={{ fontSize: '0.64rem', padding: '0.04rem 0.32rem', borderRadius: '4px', background: 'rgba(16,185,129,0.12)', color: 'var(--ink-emerald)' }}>
                                R:{topic.cognitive_counts.R || 0}
                              </span>
                              <span style={{ fontSize: '0.64rem', padding: '0.04rem 0.32rem', borderRadius: '4px', background: 'rgba(59,130,246,0.12)', color: '#60a5fa' }}>
                                A:{topic.cognitive_counts.A || 0}
                              </span>
                              <span style={{ fontSize: '0.64rem', padding: '0.04rem 0.32rem', borderRadius: '4px', background: 'rgba(239,68,68,0.12)', color: 'var(--ink-rose)' }}>
                                P:{topic.cognitive_counts.P || 0}
                              </span>
                            </>
                          )}
                          {guide?.matrix_rows && (
                            <span style={{ fontSize: '0.65rem', padding: '0.04rem 0.38rem', borderRadius: '4px', background: 'rgba(37, 99, 235, 0.12)', color: 'var(--primary-light)', fontWeight: 700 }}>
                              มีตารางเปรียบเทียบ
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: sec.color, display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                          อ่านบทนี้ <ChevronRight size={14} />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
