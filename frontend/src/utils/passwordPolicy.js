export function evaluatePasswordPolicy(password = '') {
  const value = String(password || '');
  const criteria = [
    {
      id: 'length',
      label: 'อย่างน้อย 8 ตัวอักษร',
      met: value.length >= 8,
    },
    {
      id: 'upper',
      label: 'ตัวพิมพ์ใหญ่ (A-Z)',
      met: /[A-Z]/.test(value),
    },
    {
      id: 'lower',
      label: 'ตัวพิมพ์เล็ก (a-z)',
      met: /[a-z]/.test(value),
    },
    {
      id: 'number',
      label: 'ตัวเลข (0-9)',
      met: /[0-9]/.test(value),
    },
    {
      id: 'special',
      label: 'อักขระพิเศษ (!@#$...)',
      met: /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?/~`]/.test(value),
    },
  ];

  const metCount = criteria.filter((c) => c.met).length;
  const isValid = metCount === criteria.length;

  let strengthColor = 'var(--success)';
  if (metCount <= 2) strengthColor = 'var(--danger)';
  else if (metCount <= 4) strengthColor = 'var(--warning)';

  let strengthLabel = '';
  if (value.length > 0) {
    if (metCount <= 2) strengthLabel = 'ยังไม่ปลอดภัย (Weak)';
    else if (metCount <= 4) strengthLabel = 'ปานกลาง (Medium)';
    else strengthLabel = 'ปลอดภัยตามมาตรฐานสากล (Strong)';
  }

  const firstMissing = criteria.find((c) => !c.met) || null;

  return {
    criteria,
    metCount,
    isValid,
    strengthColor,
    strengthLabel,
    firstMissing,
  };
}
