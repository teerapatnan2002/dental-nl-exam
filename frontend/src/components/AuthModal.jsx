import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../contexts/AuthContext';
import { evaluatePasswordPolicy } from '../utils/passwordPolicy';
import {
  X, Mail, Lock, User, AlertCircle, Loader2, Eye, EyeOff,
  CheckCircle2, ShieldCheck, PhoneCall, KeyRound, ArrowLeft, Info, Send,
} from 'lucide-react';

export default function AuthModal({ isOpen, onClose, initialMode = 'login' }) {
  const {
    login,
    verifyTwoFactorLogin,
    register,
    getPasswordResetConfig,
    requestPasswordReset,
  } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotMode, setForgotMode] = useState(initialMode === 'forgot');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccessMsg, setForgotSuccessMsg] = useState('');
  const [resetConfig, setResetConfig] = useState(null);
  const [resetConfigLoading, setResetConfigLoading] = useState(false);
  const [twoFactorStep, setTwoFactorStep] = useState({
    active: false,
    challengeToken: '',
    code: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);

  const policy = evaluatePasswordPolicy(formData.password);
  const passwordCriteria = policy.criteria;
  const metCount = policy.metCount;

  useEffect(() => {
    if (isOpen) {
      setError('');
      setForgotSuccessMsg('');
      if (initialMode === 'forgot') {
        setIsLogin(true);
        setForgotMode(true);
      } else if (initialMode === 'register') {
        setIsLogin(false);
        setForgotMode(false);
      } else {
        setIsLogin(true);
        setForgotMode(false);
      }
    } else {
      setFormData({ email: '', username: '', password: '', confirmPassword: '' });
      setError('');
      setIsLogin(true);
      setShowPassword(false);
      setForgotMode(false);
      setForgotEmail('');
      setForgotSuccessMsg('');
      setTwoFactorStep({ active: false, challengeToken: '', code: '' });
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen || !forgotMode) return undefined;
    let active = true;
    setResetConfigLoading(true);
    getPasswordResetConfig()
      .then((cfg) => {
        if (active) setResetConfig(cfg);
      })
      .catch(() => {
        if (active) setResetConfig(null);
      })
      .finally(() => {
        if (active) setResetConfigLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, forgotMode, getPasswordResetConfig]);

  if (!isOpen) return null;

  const enterForgotMode = () => {
    setError('');
    setForgotSuccessMsg('');
    if (formData.email && formData.email.includes('@')) {
      setForgotEmail(formData.email.trim());
    }
    setForgotMode(true);
  };

  const exitForgotMode = () => {
    setForgotMode(false);
    setForgotSuccessMsg('');
    setError('');
    setIsLogin(true);
  };

  const validateForm = () => {
    if (twoFactorStep.active) {
      const cleaned = twoFactorStep.code.trim();
      if (cleaned.length < 6) {
        setError('กรุณากรอกรหัส 6 หลักจากแอป Authenticator หรือรหัสสำรอง (XXXX-XXXX)');
        return false;
      }
      return true;
    }
    if (!isLogin) {
      if (!formData.username || formData.username.trim().length < 3) {
        setError('ชื่อผู้ใช้งานต้องมีความยาวอย่างน้อย 3 ตัวอักษร');
        return false;
      }
      if (!formData.email || !formData.email.trim()) {
        setError('กรุณากรอกอีเมล');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน');
        return false;
      }
      if (!policy.isValid) {
        setError(`รหัสผ่านยังไม่ครบตามมาตรฐาน: ${policy.firstMissing?.label || 'กรุณาตรวจสอบเกณฑ์รหัสผ่าน'}`);
        return false;
      }
    } else {
      if (!formData.email || !formData.email.trim()) {
        setError('กรุณากรอกอีเมลหรือชื่อผู้ใช้งาน');
        return false;
      }
      if (!formData.password) {
        setError('กรุณากรอกรหัสผ่าน');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      if (twoFactorStep.active) {
        await verifyTwoFactorLogin(twoFactorStep.challengeToken, twoFactorStep.code.trim());
        onClose();
        return;
      }
      if (isLogin) {
        const res = await login(formData.email, formData.password);
        if (res?.requires2fa && res.challengeToken) {
          setTwoFactorStep({ active: true, challengeToken: res.challengeToken, code: '' });
          return;
        }
      } else {
        await register(formData.email, formData.username, formData.password);
        window.dispatchEvent(new CustomEvent('nl-presence-refresh'));
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setForgotSuccessMsg('');

    const cleanedEmail = forgotEmail.trim();
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      setError('กรุณากรอกอีเมลที่ลงทะเบียนไว้ให้ถูกต้อง');
      return;
    }

    setLoading(true);
    try {
      const res = await requestPasswordReset(cleanedEmail);
      setForgotSuccessMsg(
        res.message
          || 'หากอีเมลนี้ลงทะเบียนอยู่ในระบบ เราได้ส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปยังอีเมลของคุณแล้ว (ลิงก์มีอายุ 30 นาที กรุณาตรวจสอบทั้งกล่องจดหมายและ Spam/Junk)'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const headerTitle = twoFactorStep.active
    ? 'ยืนยันตัวตน 2 ชั้น (2FA)'
    : forgotMode
      ? 'ลืมรหัสผ่าน (Reset Password)'
      : (isLogin ? 'เข้าสู่ระบบ (Sign In)' : 'สมัครสมาชิกใหม่ (Register)');

  const headerSubtitle = twoFactorStep.active
    ? 'กรอกรหัส 6 หลักจากแอป Authenticator หรือรหัสสำรองแบบใช้ครั้งเดียว'
    : forgotMode
      ? 'ขอลิงก์สำหรับตั้งรหัสผ่านใหม่ (ลิงก์ใช้ได้ครั้งเดียวภายใน 30 นาที)'
      : (isLogin ? 'เข้าสู่ระบบเพื่อทำข้อสอบและดูสถิติของคุณ' : 'กรอกข้อมูลเพื่อเริ่มต้นใช้งานระบบคลังข้อสอบ NL Dental Treasury');

  return createPortal(
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(9, 9, 11, 0.72)', backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 100000, padding: '1rem', boxSizing: 'border-box'
    }} onClick={onClose}>
      <div className="glass-panel animate-fade-in" onClick={(e) => e.stopPropagation()} style={{
        width: '100%', maxWidth: '460px', maxHeight: 'min(92vh, 660px)', padding: 0,
        position: 'relative', boxShadow: 'var(--shadow-elevated)',
        background: 'var(--bg-panel)',
        borderRadius: '14px', display: 'flex', flexDirection: 'column',
        overflow: 'hidden', border: '1px solid var(--border-hover)'
      }}>

        {/* Header Area */}
        <div style={{
          background: 'var(--surface-subtle)',
          padding: '1.2rem 1.5rem 1rem', borderBottom: '1px solid var(--border)',
          position: 'relative', flexShrink: 0
        }}>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="header-icon-btn"
            style={{
              position: 'absolute', top: '0.9rem', right: '0.9rem',
              background: 'var(--bg-panel)', border: '1px solid var(--border)',
              color: 'var(--text-sub)', borderRadius: '8px',
            }}
          >
            <X size={17} />
          </button>

          <h2 style={{ margin: '0 0 0.25rem', paddingRight: '2.2rem', fontSize: '1.35rem', fontWeight: 700, color: 'var(--text)' }}>
            {headerTitle}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-sub)', fontSize: '0.84rem' }}>
            {headerSubtitle}
          </p>
        </div>

        {/* Form Body with Smooth Inner Scroll */}
        <div style={{
          padding: '1.25rem 1.5rem',
          overflowY: 'auto',
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}>
          {error && (
            <div className="animate-fade-in" style={{
              background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)',
              color: 'var(--ink-rose)', padding: '0.75rem 1rem', borderRadius: '8px',
              marginBottom: '1rem', display: 'flex', alignItems: 'flex-start', gap: '0.65rem',
              fontSize: '0.85rem', lineHeight: 1.4
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{error}</span>
            </div>
          )}

          {twoFactorStep.active ? (
            <form onSubmit={handleSubmit} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{
                padding: '0.8rem 0.95rem',
                borderRadius: '10px',
                background: 'var(--primary-surface)',
                border: '1px solid var(--primary-border)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.7rem',
                fontSize: '0.82rem',
                color: 'var(--text)'
              }}>
                <ShieldCheck size={20} color="var(--primary)" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 700 }}>บัญชีของคุณเปิดใช้งาน 2FA อยู่</div>
                  <div style={{ color: 'var(--text-sub)', fontSize: '0.77rem' }}>
                    ตรวจสอบรหัสผ่านสำเร็จแล้ว กรุณายืนยันรหัส OTP 6 หลักเพื่อเข้าสู่ระบบ
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="auth-2fa-code" style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-sub)', marginBottom: '0.4rem', fontWeight: 600 }}>
                  รหัสยืนยัน 6 หลัก หรือ Backup Code (XXXX-XXXX)
                </label>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="auth-2fa-code"
                    type="text"
                    required
                    autoFocus
                    autoComplete="one-time-code"
                    inputMode="text"
                    maxLength={20}
                    placeholder="เช่น 123456 หรือ ABCD-EFGH"
                    value={twoFactorStep.code}
                    onChange={e => setTwoFactorStep({ ...twoFactorStep, code: e.target.value })}
                    className="theme-input auth-2fa-otp-input"
                    style={{ padding: '0.82rem 1rem 0.82rem 2.5rem', borderRadius: '8px' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  width: '100%', padding: '0.78rem',
                  fontSize: '0.98rem', fontWeight: 600, display: 'flex', justifyContent: 'center', gap: '0.45rem'
                }}
                disabled={loading}
              >
                {loading ? <Loader2 size={18} className="spin" /> : 'ยืนยันรหัสและเข้าสู่ระบบ'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setTwoFactorStep({ active: false, challengeToken: '', code: '' });
                  setError('');
                }}
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-sub)',
                  padding: '0.58rem 0.9rem',
                  fontSize: '0.83rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem'
                }}
              >
                <ArrowLeft size={14} /> กลับไปหน้ากรอกรหัสผ่าน
              </button>
            </form>
          ) : forgotMode ? (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              {resetConfigLoading && !resetConfig && (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <Loader2 size={18} className="spin" style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />
                  กำลังตรวจสอบสถานะระบบส่งอีเมล...
                </div>
              )}

              {!resetConfigLoading && resetConfig?.email_enabled === false && (
                <div style={{
                  background: 'var(--primary-surface)',
                  border: '1px solid var(--primary-border)',
                  borderRadius: '10px',
                  padding: '0.9rem 1rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.7rem',
                  fontSize: '0.85rem',
                  lineHeight: 1.55,
                  color: 'var(--text)'
                }}>
                  <Info size={18} color="var(--primary-light)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>
                      ระบบส่งอีเมลอัตโนมัติยังไม่ได้เปิดใช้งานชั่วคราว
                    </div>
                    <div style={{ color: 'var(--text-sub)' }}>
                      กรุณาติดต่อผู้ดูแลระบบโทร{' '}
                      <a href="tel:0622594952" style={{ color: 'var(--primary-light)', fontWeight: 700, textDecoration: 'underline' }}>
                        062-259-4952
                      </a>{' '}
                      เพื่อรับ<strong>ลิงก์ตั้งรหัสผ่านใหม่แบบใช้ครั้งเดียว</strong> (ปลอดภัยกว่าการใช้รหัสชั่วคราว และมีอายุ 30 นาที)
                    </div>
                  </div>
                </div>
              )}

              {forgotSuccessMsg && (
                <div style={{
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  color: 'var(--ink-emerald)',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem',
                  fontSize: '0.85rem',
                  lineHeight: 1.5
                }}>
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span style={{ color: 'var(--text)' }}>{forgotSuccessMsg}</span>
                </div>
              )}

              {(!resetConfig || resetConfig.email_enabled !== false) && (
                <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div>
                    <label htmlFor="forgot-email-input" style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-sub)', marginBottom: '0.35rem', fontWeight: 500 }}>
                      อีเมลที่ลงทะเบียนไว้ (Registered Email)
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input
                        id="forgot-email-input"
                        type="email"
                        required
                        autoFocus
                        placeholder="your@email.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck="false"
                        className="theme-input"
                        style={{ padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: '8px' }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                    style={{
                      width: '100%', padding: '0.78rem',
                      fontSize: '0.96rem', fontWeight: 600, display: 'flex', justifyContent: 'center', gap: '0.45rem'
                    }}
                  >
                    {loading ? <Loader2 size={18} className="spin" /> : (<><Send size={15} /> ส่งลิงก์รีเซ็ตรหัสผ่าน</>)}
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={exitForgotMode}
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-sub)',
                  padding: '0.6rem 0.9rem',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem'
                }}
              >
                <ArrowLeft size={14} /> กลับไปหน้าเข้าสู่ระบบ
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>

              {!isLogin && (
                <div className="animate-fade-in">
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-sub)', marginBottom: '0.35rem', fontWeight: 500 }}>
                    ชื่อผู้ใช้งาน (Username)
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      required
                      placeholder="ตั้งชื่อผู้ใช้งาน (เช่น DoctorA)"
                      value={formData.username}
                      onChange={e => setFormData({ ...formData, username: e.target.value })}
                      className="theme-input"
                      style={{ padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: '8px' }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-sub)', marginBottom: '0.35rem', fontWeight: 500 }}>
                  {isLogin ? 'อีเมล หรือ ชื่อผู้ใช้งาน (Email or Username)' : 'อีเมล (Email)'}
                </label>
                <div style={{ position: 'relative' }}>
                  {isLogin ? (
                    <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  ) : (
                    <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  )}
                  <input
                    type={isLogin ? 'text' : 'email'}
                    required
                    placeholder={isLogin ? 'your@email.com หรือ ชื่อผู้ใช้งาน' : 'your@email.com'}
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck="false"
                    className="theme-input"
                    style={{ padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: '8px' }}
                  />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-sub)', fontWeight: 500 }}>
                    รหัสผ่าน (Password)
                  </label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={enterForgotMode}
                      style={{
                        background: 'none', border: 'none', color: 'var(--primary-light)',
                        fontSize: '0.78rem', cursor: 'pointer', textDecoration: 'underline',
                        textUnderlineOffset: '3px', padding: 0
                      }}
                    >
                      ลืมรหัสผ่าน?
                    </button>
                  )}
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="รหัสผ่านอย่างน้อย 8 ตัวอักษร"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    className="theme-input"
                    style={{ padding: '0.75rem 2.6rem 0.75rem 2.5rem', borderRadius: '8px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {!isLogin && (
                  <div style={{
                    marginTop: '0.55rem',
                    padding: '0.65rem 0.8rem',
                    background: 'var(--surface-subtle)',
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                  }} className="animate-fade-in">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-sub)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <ShieldCheck size={14} color="var(--primary-light)" /> เกณฑ์รหัสผ่านมาตรฐาน
                      </span>
                      {formData.password.length > 0 && (
                        <span style={{ fontSize: '0.74rem', color: policy.strengthColor, fontWeight: 600 }}>
                          {policy.strengthLabel}
                        </span>
                      )}
                    </div>

                    {formData.password.length > 0 && (
                      <div style={{ display: 'flex', gap: '3px', height: '3.5px', marginBottom: '0.5rem' }}>
                        {[1, 2, 3, 4, 5].map(step => (
                          <div
                            key={step}
                            style={{
                              flex: 1,
                              background: metCount >= step ? policy.strengthColor : 'var(--border)',
                              borderRadius: '2px',
                              transition: 'background 0.3s'
                            }}
                          />
                        ))}
                      </div>
                    )}

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: '0.3rem 0.5rem'
                    }}>
                      {passwordCriteria.map(c => (
                        <div
                          key={c.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '0.75rem',
                            color: c.met ? 'var(--ink-emerald)' : 'var(--text-muted)',
                            transition: 'color 0.2s',
                            fontWeight: c.met ? 600 : 400
                          }}
                        >
                          {c.met ? (
                            <CheckCircle2 size={13} color="var(--ink-emerald)" strokeWidth={2.5} style={{ flexShrink: 0 }} />
                          ) : (
                            <span style={{
                              display: 'inline-block',
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              border: '1px solid var(--border-hover)',
                              boxSizing: 'border-box',
                              flexShrink: 0
                            }} />
                          )}
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {c.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {!isLogin && (
                <div className="animate-fade-in">
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-sub)', marginBottom: '0.35rem', fontWeight: 500 }}>
                    ยืนยันรหัสผ่าน (Confirm Password)
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="กรอกรหัสผ่านอีกครั้ง"
                      value={formData.confirmPassword}
                      onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                      className="theme-input"
                      style={{ padding: '0.75rem 2.6rem 0.75rem 2.5rem', borderRadius: '8px' }}
                    />
                    {formData.confirmPassword && formData.password === formData.confirmPassword && (
                      <CheckCircle2 size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--success)' }} />
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  width: '100%', marginTop: '0.4rem', padding: '0.75rem',
                  fontSize: '0.98rem', fontWeight: 600, display: 'flex', justifyContent: 'center'
                }}
                disabled={loading}
              >
                {loading ? <Loader2 size={18} className="spin" /> : (isLogin ? 'เข้าสู่ระบบ (Sign In)' : 'สร้างบัญชี (Create Account)')}
              </button>
            </form>
          )}

          {!twoFactorStep.active && !forgotMode && (
            <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              {isLogin ? 'ยังไม่มีบัญชีใช่ไหม? ' : 'มีบัญชีอยู่แล้ว? '}
              <button
                type="button"
                onClick={() => { setIsLogin(!isLogin); setError(''); setFormData({ ...formData, password: '', confirmPassword: '' }); }}
                style={{
                  background: 'transparent', border: 'none', color: 'var(--primary-light)',
                  cursor: 'pointer', padding: 0, fontWeight: 600, fontSize: '0.88rem',
                  textDecoration: 'underline', textUnderlineOffset: '3px'
                }}
              >
                {isLogin ? 'สมัครสมาชิกที่นี่' : 'เข้าสู่ระบบ'}
              </button>
            </div>
          )}

          {/* Support hotline footer */}
          <div style={{
            marginTop: '1rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border)',
            textAlign: 'center',
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}>
            <span>ติดปัญหาการใช้งาน / ลืมรหัสผ่าน:</span>
            <a href="tel:0622594952" style={{ color: 'var(--primary-light)', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <PhoneCall size={13} /> 062-259-4952
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
