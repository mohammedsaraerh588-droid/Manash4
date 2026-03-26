'use client';
import { useSession } from 'next-auth/react';
import { useState } from 'react';

export default function ProfilePage() {
  const { data: session, status } = useSession();

  if (status === 'loading') return <div style={{ padding: '40px', textAlign: 'center' }}>جاري التحميل...</div>;
  if (!session) return <div style={{ padding: '40px', textAlign: 'center' }}>يرجى تسجيل الدخول أولاً.</div>;

  const roleLabels = {
    'STUDENT': 'طالب علم',
    'INSTRUCTOR': 'مدرس / محاضر',
    'ADMIN': 'مدير النظام'
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div style={{ background: '#fff', borderRadius: '24px', padding: '48px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', textAlign: 'center' }}>
        <div style={{ width: '120px', height: '120px', background: '#f0f9ff', borderRadius: '50%', margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem', border: '4px solid #fff', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
          {session.user.role === 'INSTRUCTOR' ? '👨‍🏫' : '👨‍🎓'}
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '8px', color: '#0f172a' }}>{session.user.name}</h1>
        <div style={{ display: 'inline-block', padding: '6px 16px', background: 'rgba(2, 132, 199, 0.1)', color: '#0284c7', borderRadius: '20px', fontWeight: 800, fontSize: '0.9rem' }}>
          {session.user.role === 'INSTRUCTOR' ? 'المدرس / المحاضر' : roleLabels[session.user.role]}
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: '24px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ padding: '24px 32px', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
           <h2 style={{ fontSize: '1.25rem', fontWeight: 850, color: '#0f172a' }}>المعلومات الشخصية</h2>
        </div>
        <div style={{ padding: '32px' }}>
           <div style={{ display: 'grid', gap: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                 <span style={{ color: '#64748b', fontWeight: 600 }}>البريد الإلكتروني</span>
                 <span style={{ color: '#0f172a', fontWeight: 700 }}>{session.user.email}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                 <span style={{ color: '#64748b', fontWeight: 600 }}>تاريخ الانضمام</span>
                 <span style={{ color: '#0f172a', fontWeight: 700 }}>مارس 2026</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                 <span style={{ color: '#64748b', fontWeight: 600 }}>حالة الحساب</span>
                 <span style={{ color: '#10b981', fontWeight: 800 }}>نشط ✅</span>
              </div>
           </div>
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
         <button className="btn btn-primary" style={{ padding: '12px 40px', borderRadius: '30px', fontWeight: 800 }}>تعديل الملف الشخصي</button>
      </div>
    </div>
  );
}
