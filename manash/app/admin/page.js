'use client';
import { useState } from 'react';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid #e2e8f0', paddingBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px', color: 'var(--color-text-main)' }}>لوحة الإدارة</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem' }}>إشراف كامل على المنصة والمستخدمين والصلاحيات.</p>
        </div>
      </div>

      <div style={{ background: 'var(--color-bg-surface)', borderRadius: '16px', border: '1px solid #e2e8f0', padding: 0, overflow: 'hidden' }}>
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid #e2e8f0', padding: '0 24px', backgroundColor: '#f8fafc' }}>
          {['نظرة عامة', 'إدارة المستخدمين', 'اعتماد المحتوى'].map(tab => (
            <button 
              key={tab}
              style={{ padding: '16px 0', fontSize: '1rem', fontWeight: 700, color: activeTab === tab ? 'var(--color-primary)' : 'var(--color-text-muted)', borderBottom: activeTab === tab ? '3px solid var(--color-primary)' : '3px solid transparent', background: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer', outline: 'none' }}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div style={{ padding: '32px' }}>
          {activeTab === 'نظرة عامة' && (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <div style={{ fontSize: '4rem', marginBottom: '16px', color: '#cbd5e1' }}>🛡️</div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '12px' }}>لا توجد بيانات ليتم عرضها</h3>
              <p style={{ color: 'var(--color-text-muted)' }}>المنصة جديدة، ستظهر إحصائيات النظام هنا مع بدء النشاط.</p>
            </div>
          )}

          {activeTab === 'إدارة المستخدمين' && (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
               <div style={{ fontSize: '4rem', marginBottom: '16px', color: '#cbd5e1' }}>👥</div>
               <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '12px' }}>قاعدة البيانات فارغة</h3>
               <p style={{ color: 'var(--color-text-muted)' }}>سيتم إدراج المستخدمين المسجلين في هذا الجدول لإدارتهم.</p>
            </div>
          )}
          
          {activeTab === 'اعتماد المحتوى' && (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
               <div style={{ fontSize: '4rem', marginBottom: '16px', color: '#cbd5e1' }}>✅</div>
               <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '12px' }}>لا يوجد محتوى بانتظار المراجعة</h3>
               <p style={{ color: 'var(--color-text-muted)' }}>المحتوى المرفوع حديثاً من قبل المدرسين سيظهر هنا للتدقيق والاعتماد.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
