import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../contexts/AuthContext';
import { evaluatePasswordPolicy } from '../utils/passwordPolicy';
import {
  X, Mail, Lock, User, AlertCircle, Loader2, Eye, EyeOff,
  CheckCircle2, ShieldCheck, PhoneCall, KeyRound, ArrowLeft, Info, Send,
} from 'lucide-react';

export default function ResetPasswordModal({
  token,
  onClose,
  onOpenSignIn,
  onRequestNewLink,
}) {
  const {
    user,
    logout,
    validatePasswordResetToken,
    confirmPasswordReset,
  } = useAuth();

  const [phase, setPhase] = useState('validating'); // 'validating' | 'invalid' | 'form' | 'success'
  const [tokenInfo, setTokenInfo] = useState(null);
  const [invalidDetail, setInvalidDetail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [preserved2fa, setPreserved2fa] = useState(false);

  const policy = evaluatePasswordPolicy(newPassword);

  const validatedTokenRef = useRef(null);

  useEffect(() => {
    if (!token) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [token]);

  useEffect(() => {
    if (token === null || token === undefined) {
      validatedTokenRef.current = null;
      return undefined;
    }
    if (validatedTokenRef.current === token) {
      return undefined;
    }

    let active = true;
    const verify = async () => {
      setError('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPassword(false);

      if (!token || token === '__missing__') {
        validatedTokenRef.current = token;
        setPhase('invalid');
        setInvalidDetail('ไม่พบรหัสสำหรับรีเซ็ตรหัสผ่านในลิงก์นี้ กรุณาเปิดจากลิงก์ฉบับเต็มหรือขอลิงก์ใหม่');
        return;
      }

      setPhase('validating');
      try {
        const res = await validatePasswordResetToken(token);
        if (!active) return;
        validatedTokenRef.current = token;
        if (!res.valid) {
          setPhase('invalid');
          setInvalidDetail(res.detail || 'ลิงก์รีเซ็ตรหัสผ่านไม่ถูกต้องหรือหมดอายุแล้ว');
        } else {
          setTokenInfo(res);
          setPreserved2fa(Boolean(res.two_factor_enabled));
          setPhase('form');
        }
      } catch (err) {
        if (!active) return;
        validatedTokenRef.current = token;
        setPhase('invalid');
        setInvalidDetail(err.message || 'ไม่สามารถตรวจสอบลิงก์รีเซ็ตรหัสผ่านได้');
      }
    };

    verify();
    return () => {
      active = false;
    };
  }, [token, validatePasswordResetToken]);

  if (token === null || token === undefined) return null;

  const formatExpiryBkk = (ts) => {
    if (!ts) return '';
    try {
      return new Date(Number(ts) * 1000).toLocaleTimeString('th-TH', {
        timeZone: 'Asia/Bangkok',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!policy.isValid) {
      setError(`รหัสผ่านยังไม่ครบตามมาตรฐาน: ${policy.firstMissing?.label || 'กรุณาตรวจสอบเกณฑ์รหัสผ่าน'}`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }

    setSubmitting(true);
    try {
      const res = await confirmPasswordReset(token, newPassword);
      setSuccessMsg(
        res.message
          || 'ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว ระบบได้ออกจากระบบทุกอุปกรณ์เดิมเพื่อความปลอดภัย กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่'
      );
      setPreserved2fa(Boolean(res.two_factor_enabled));
      if (user) {
        logout();
      }
      setPhase('success');
    } catch (err) {
      const msg = err.message || 'ไม่สามารถตั้งรหัสผ่านใหม่ได้';
      setError(msg);
      if (msg.includes('หมดอายุ') || msg.includes('ใช้งานไปแล้ว') || msg.includes('ยกเลิก')) {
        setInvalidDetail(msg);
        setPhase('invalid');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(9, 9, 11, 0.72)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100001,
        padding: '1rem',
        boxSizing: 'border-box',
      }}
      onClick={onClose}
    >
      <div
        className="glass-panel animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-modal-title"
        style={{
          width: '100%',
          maxWidth: '470px',
          maxHeight: 'min(92vh, 690px)',
          padding: 0,
          position: 'relative',
          boxShadow: 'var(--shadow-elevated)',
          background: 'var(--bg-panel)',
          borderRadius: '14px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid var(--border-hover)',
        }}
      >
        <div
          style={{
            background: 'var(--surface-subtle)',
            padding: '1.2rem 1.5rem 1rem',
            borderBottom: '1px solid var(--border)',
            position: 'relative',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="header-icon-btn"
            style={{
              position: 'absolute',
              top: '0.9rem',
              right: '0.9rem',
              background: 'var(--bg-panel)',
              border: '1px solid var(--border)',
              color: 'var(--text-sub)',
              borderRadius: '8px',
            }}
          >
            <X size={17} />
          </button>

          <h2 id="reset-modal-title" style={{ margin: '0 0 0.25rem', paddingRight: '2.2rem', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text)' }}>
            ตั้งรหัสผ่านใหม่ (Reset Password)
          </h2>
          <p style={{ margin: 0, color: 'var(--text-sub)', fontSize: '0.84rem' }}>
            {phase === 'success'
              ? 'บัญชีของคุณได้รับการอัปเดตรหัสผ่านใหม่แล้ว'
              : 'กำหนดรหัสผ่านใหม่ที่ปลอดภัยสำหรับบัญชี NL Dental Treasury'}
          </p>
        </div>

        <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {phase === 'validating' && (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-sub)' }}>
              <Loader2 size={28} className="spin" style={{ color: 'var(--primary)', marginBottom: '0.75rem' }} />
              <div style={{ fontSize: '0.92rem', fontWeight: 600 }}>กำลังตรวจสอบลิงก์รีเซ็ตรหัสผ่าน...</div>
            </div>
          )}

          {phase === 'invalid' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: 'var(--ink-rose)',
                  padding: '0.9rem 1rem',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem',
                  fontSize: '0.88rem',
                  lineHeight: 1.5,
                }}
              >
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>ไม่สามารถใช้ลิงก์นี้ได้</div>
                  <div>{invalidDetail}</div>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={onRequestNewLink}
                style={{ width: '100%', padding: '0.78rem', fontSize: '0.95rem', fontWeight: 600, display: 'flex', justifyContent: 'center', gap: '0.45rem' }}
              >
                <Mail size={16} /> ขอลิงก์รีเซ็ตรหัสผ่านใหม่
              </button>

              <button
                type="button"
                onClick={onClose}
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-sub)',
                  padding: '0.62rem 0.9rem',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                กลับหน้าหลัก
              </button>
            </div>
          )}

          {phase === 'form' && (
            <form onSubmit={handleSubmit} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div
                style={{
                  padding: '0.7rem 0.9rem',
                  borderRadius: '10px',
                  background: 'var(--primary-surface)',
                  border: '1px solid var(--primary-border)',
                  fontSize: '0.82rem',
                  color: 'var(--text)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span>
                    บัญชี: <strong style={{ fontFamily: 'var(--font-mono)' }}>{tokenInfo?.username_hint || 'ผู้ใช้งาน'}</strong>
                  </span>
                  {tokenInfo?.expires_at && (
                    <span style={{ color: 'var(--text-sub)', fontSize: '0.77rem' }}>
                      หมดอายุเวลา {formatExpiryBkk(tokenInfo.expires_at)} น.
                    </span>
                  )}
                </div>
                {preserved2fa && (
                  <div style={{ color: 'var(--text-sub)', fontSize: '0.77rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <ShieldCheck size={14} color="var(--primary)" style={{ flexShrink: 0 }} />
                    <span>การยืนยันตัวตน 2 ชั้น (2FA) ของคุณจะยังคงเปิดใช้งานตามเดิม</span>
                  </div>
                )}
              </div>

              {error && (
                <div
                  className="animate-fade-in"
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: 'var(--ink-rose)',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.65rem',
                    fontSize: '0.85rem',
                    lineHeight: 1.4,
                  }}
                >
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="reset-new-password" style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-sub)', marginBottom: '0.35rem', fontWeight: 500 }}>
                  รหัสผ่านใหม่ (New Password)
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="reset-new-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoFocus
                    placeholder="รหัสผ่านใหม่อย่างน้อย 8 ตัวอักษร"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="theme-input"
                    style={{ padding: '0.75rem 2.6rem 0.75rem 2.5rem', borderRadius: '8px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div
                  style={{
                    marginTop: '0.55rem',
                    padding: '0.65rem 0.8rem',
                    background: 'var(--surface-subtle)',
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-sub)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <ShieldCheck size={14} color="var(--primary-light)" /> เกณฑ์รหัสผ่านมาตรฐาน
                    </span>
                    {newPassword.length > 0 && (
                      <span style={{ fontSize: '0.74rem', color: policy.strengthColor, fontWeight: 600 }}>
                        {policy.strengthLabel}
                      </span>
                    )}
                  </div>

                  {newPassword.length > 0 && (
                    <div style={{ display: 'flex', gap: '3px', height: '3.5px', marginBottom: '0.5rem' }}>
                      {[1, 2, 3, 4, 5].map((step) => (
                        <div
                          key={step}
                          style={{
                            flex: 1,
                            background: policy.metCount >= step ? policy.strengthColor : 'var(--border)',
                            borderRadius: '2px',
                            transition: 'background 0.3s',
                          }}
                        />
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.3rem 0.5rem' }}>
                    {policy.criteria.map((c) => (
                      <div
                        key={c.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '0.75rem',
                          color: c.met ? 'var(--ink-emerald)' : 'var(--text-muted)',
                          fontWeight: c.met ? 600 : 400,
                        }}
                      >
                        {c.met ? (
                          <CheckCircle2 size={13} color="var(--ink-emerald)" strokeWidth={2.5} style={{ flexShrink: 0 }} />
                        ) : (
                          <span
                            style={{
                              display: 'inline-block',
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              border: '1px solid var(--border-hover)',
                              boxSizing: 'border-box',
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {c.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="reset-confirm-password" style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-sub)', marginBottom: '0.35rem', fontWeight: 500 }}>
                  ยืนยันรหัสผ่านใหม่ (Confirm New Password)
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="reset-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="theme-input"
                    style={{ padding: '0.75rem 2.6rem 0.75rem 2.5rem', borderRadius: '8px' }}
                  />
                  {confirmPassword && newPassword === confirmPassword && (
                    <CheckCircle2 size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--success)' }} />
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                style={{ width: '100%', padding: '0.78rem', fontSize: '0.96rem', fontWeight: 600, display: 'flex', justifyContent: 'center', gap: '0.45rem' }}
              >
                {submitting ? <Loader2 size={18} className="spin" /> : 'บันทึกรหัสผ่านใหม่'}
              </button>
            </form>
          )}

          {phase === 'success' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              <div
                style={{
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid rgba(16, 185, 129, 0.32)',
                  color: 'var(--ink-emerald)',
                  padding: '0.95rem 1rem',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.7rem',
                  fontSize: '0.88rem',
                  lineHeight: 1.55,
                }}
              >
                <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>ตั้งรหัสผ่านใหม่สำเร็จ</div>
                  <div style={{ color: 'var(--text)' }}>{successMsg}</div>
                  {preserved2fa && (
                    <div style={{ marginTop: '0.4rem', fontSize: '0.78rem', color: 'var(--text-sub)' }}>
                      หมายเหตุ: บัญชีนี้เปิดใช้งาน 2FA อยู่ กรุณาเตรียมรหัส 6 หลักจากแอป Authenticator เมื่อเข้าสู่ระบบ
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={onOpenSignIn}
                style={{ width: '100%', padding: '0.8rem', fontSize: '0.98rem', fontWeight: 600, display: 'flex', justifyContent: 'center', gap: '0.45rem' }}
              >
                เข้าสู่ระบบด้วยรหัสผ่านใหม่
              </button>
            </div>
          )}

          <div
            style={{
              marginTop: '0.25rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border)',
              textAlign: 'center',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <span>ต้องการความช่วยเหลือ:</span>
            <a
              href="tel:0622594952"
              style={{ color: 'var(--primary-light)', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <PhoneCall size={13} /> 062-259-4952
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
