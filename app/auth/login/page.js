'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({ email: '', password: '' });

  useEffect(() => {
    if (searchParams.get('registered')) {
      setSuccess('تم التسجيل بنجاح! يمكنك الآن تسجيل الدخول.');
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.type]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await signIn('credentials', {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      if (result.error) {
        setError('فشل تسجيل الدخول. تأكد من بريدك الإلكتروني وكلمة المرور.');
        setLoading(false);
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setError('حدث خطأ غير متوقع.');
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: 'var(--color-bg-page)', justifyContent: 'center', alignItems: 'center', padding: '16px' }}>
      <div style={{ width: '100%', maxWidth: '440px', backgroundColor: 'var(--color-bg-surface)', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', marginBottom: '24px' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0284c7' }}>النصيحة<span style={{ color: '#10b981', fontSize: '1.2rem' }}> الطبية</span></div>
          </Link>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '8px' }}>مرحباً بعودتك</h1>
          <p style={{ color: 'var(--color-text-muted)' }}>سجل دخولك لمتابعة رحلتك التعليمية الطبية.</p>
        </div>

        {success && <div style={{ background: '#dcfce7', color: '#166534', padding: '12px', borderRadius: '8px', marginBottom: '24px', textAlign: 'center', fontSize: '0.9rem', fontWeight: 600 }}>{success}</div>}
        {error && <div style={{ background: 'var(--color-danger-light)', color: 'var(--color-danger)', padding: '12px', borderRadius: '8px', marginBottom: '24px', textAlign: 'center', fontSize: '0.9rem', fontWeight: 600 }}>{error}</div>}
        
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px', color: 'var(--color-text-main)' }}>البريد الإلكتروني</label>
            <input 
              type="email" 
              required 
              value={formData.email}
              onChange={handleChange}
              style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', outline: 'none' }} 
              placeholder="name@example.com" 
            />
          </div>
          
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-main)' }}>كلمة المرور</label>
              <Link href="#" style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>نسيت كلمة المرور؟</Link>
            </div>
            <input 
              type="password" 
              required 
              value={formData.password}
              onChange={handleChange}
              style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', outline: 'none' }} 
              placeholder="••••••••" 
            />
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="checkbox" id="remember" style={{ width: '16px', height: '16px', accentColor: 'var(--color-primary)' }} />
            <label htmlFor="remember" style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>تذكرني لمدة 30 يوماً</label>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1.1rem', borderRadius: '8px', marginTop: '8px' }} disabled={loading}>
            {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '32px', color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
          ليس لديك حساب؟ <Link href="/auth/register" style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }}>إنشاء حساب جديد</Link>
        </p>
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: 'var(--color-bg-page)' }}>
      <div style={{ color: 'var(--color-text-muted)' }}>جاري التحميل...</div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LoginForm />
    </Suspense>
  );
}
