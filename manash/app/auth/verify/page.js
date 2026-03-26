'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';

function VerifyContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (token) {
      verifyToken();
    }
  }, [token]);

  const verifyToken = async () => {
    try {
      const res = await fetch(`/api/auth/verify?token=${token}`);
      const data = await res.json();
      
      if (res.ok) {
        setStatus('success');
      } else {
        setError(data.message);
        setStatus('error');
      }
    } catch (err) {
      setError('Verification failed');
      setStatus('error');
    }
  };

  if (status === 'loading') {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        جاري التحقق...
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
        <div style={{ fontSize: '3rem' }}>❌</div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>فشل التحقق</h2>
        <p style={{ color: 'var(--color-text-muted)' }}>{error || 'Token غير صالح أو منتهي الصلاحية'}</p>
        <a href="/auth/login" className="btn btn-primary">العودة لتسجيل الدخول</a>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
      <div style={{ fontSize: '3rem' }}>✅</div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>تم التحقق بنجاح!</h2>
      <p style={{ color: 'var(--color-text-muted)' }}>تم تأكيد بريدك الإلكتروني بنجاح</p>
      <button onClick={() => signIn()} className="btn btn-primary">تسجيل الدخول</button>
    </div>
  );
}

function Loading() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      جاري التحميل...
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<Loading />}>
      <VerifyContent />
    </Suspense>
  );
}
