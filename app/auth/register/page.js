'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    specialty: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = async (e) => {
    e.preventDefault();
    setError('');
    
    if (step === 1 && role) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3) {
      setLoading(true);
      try {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: `${formData.firstName} ${formData.lastName}`,
            email: formData.email,
            password: formData.password,
            role: role.toUpperCase(), // STUDENT or INSTRUCTOR
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'فشل التسجيل');

        // Success - redirect to login or auto-login (for now let's redirect)
        router.push('/auth/login?registered=true');
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: 'var(--color-bg-page)', justifyContent: 'center', alignItems: 'center', padding: '16px' }}>
      <div style={{ width: '100%', maxWidth: '540px', backgroundColor: 'var(--color-bg-surface)', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', marginBottom: '16px' }}>
             <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
             <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0284c7' }}>النصيحة<span style={{ color: '#10b981', fontSize: '1rem' }}> الطبية</span></div>
          </Link>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', position: 'relative', marginTop: '16px' }}>
            <div style={{ position: 'absolute', top: '12px', left: '0', right: '0', height: '2px', background: '#e2e8f0', zIndex: 1 }}></div>
            <div style={{ position: 'absolute', top: '12px', right: '0', height: '2px', background: 'var(--color-primary)', width: `${(step-1) * 50}%`, zIndex: 1, transition: '0.3s' }}></div>
            
            {[1, 2, 3].map(i => (
              <div key={i} style={{ width: '26px', height: '26px', borderRadius: '50%', background: step >= i ? 'var(--color-primary)' : '#e2e8f0', color: step >= i ? '#fff' : '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, zIndex: 2, transition: '0.3s' }}>
                {i}
              </div>
            ))}
          </div>
        </div>

        {error && <div style={{ background: 'var(--color-danger-light)', color: 'var(--color-danger)', padding: '12px', borderRadius: '8px', marginBottom: '24px', textAlign: 'center', fontWeight: 600 }}>{error}</div>}

        <form onSubmit={handleNext}>
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', color: 'var(--color-text-main)' }}>الانضمام للمنصة</h2>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>حدد نوع حسابك لتهيئة تجربتك التعليمية.</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '32px' }}>
                <div 
                  onClick={() => setRole('student')}
                  style={{ 
                    padding: '24px', border: `2px solid ${role === 'student' ? 'var(--color-primary)' : '#e2e8f0'}`, 
                    borderRadius: '12px', cursor: 'pointer', background: role === 'student' ? '#f0f9ff' : 'transparent',
                    transition: '0.2s', textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>👨‍⚕️</div>
                  <div style={{ fontWeight: 700, marginBottom: '4px', color: 'var(--color-text-main)' }}>طالب طب / متدرب</div>
                </div>
                
                <div 
                  onClick={() => setRole('instructor')}
                  style={{ 
                    padding: '24px', border: `2px solid ${role === 'instructor' ? 'var(--color-primary)' : '#e2e8f0'}`, 
                    borderRadius: '12px', cursor: 'pointer', background: role === 'instructor' ? '#f0f9ff' : 'transparent',
                    transition: '0.2s', textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>👨‍🏫</div>
                  <div style={{ fontWeight: 700, marginBottom: '4px', color: 'var(--color-text-main)' }}>محاضر / مشرف</div>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1.1rem' }} disabled={!role}>
                متابعة
              </button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', color: 'var(--color-text-main)' }}>المعلومات الشخصية</h2>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>أخبرنا قليلاً عن نفسك.</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px', color: 'var(--color-text-main)' }}>الاسم الأول</label>
                    <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }} placeholder="أحمد" />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px', color: 'var(--color-text-main)' }}>اسم العائلة</label>
                    <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }} placeholder="محمد" />
                  </div>
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px', color: 'var(--color-text-main)' }}>التخصص الطبي</label>
                  <select name="specialty" value={formData.specialty} onChange={handleChange} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#fff' }}>
                    <option value="">اختر تخصصك</option>
                    <option value="medicine">الطب البشري</option>
                    <option value="dentistry">طب الأسنان</option>
                    <option value="pharmacy">الصيدلة</option>
                    <option value="nursing">التمريض</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', marginTop: '32px' }}>
                <button type="button" onClick={() => setStep(1)} style={{ width: '30%', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'transparent', fontWeight: 700, cursor: 'pointer' }}>رجوع</button>
                <button type="submit" className="btn btn-primary" style={{ width: '70%', padding: '14px', fontSize: '1.1rem' }}>متابعة</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', color: 'var(--color-text-main)' }}>بيانات الدخول</h2>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>قم بإعداد بيانات تسجيل الدخول لحسابك.</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px', color: 'var(--color-text-main)' }}>البريد الإلكتروني</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }} placeholder="name@example.com" />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px', color: 'var(--color-text-main)' }}>كلمة المرور</label>
                  <input type="password" name="password" value={formData.password} onChange={handleChange} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }} placeholder="••••••••" />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', marginTop: '32px' }}>
                <button type="button" onClick={() => setStep(2)} style={{ width: '30%', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'transparent', fontWeight: 700, cursor: 'pointer' }}>رجوع</button>
                <button type="submit" className="btn btn-primary" style={{ width: '70%', padding: '14px', fontSize: '1.1rem' }} disabled={loading}>
                  {loading ? 'جاري التسجيل...' : 'إكمال التسجيل'}
                </button>
              </div>
            </div>
          )}
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '32px', color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
          لديك حساب بالفعل؟ <Link href="/auth/login" style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }}>تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  );
}
