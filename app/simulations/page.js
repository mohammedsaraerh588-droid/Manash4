'use client';
import Link from 'next/link';

export default function SimulationPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '24px' }}>
      <div style={{ background: 'var(--color-bg-surface)', padding: '32px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px', border: '1px solid #e2e8f0' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', color: 'var(--color-primary)' }}>المحاكاة الطبية ثلاثية الأبعاد</h1>
          <p style={{ color: 'var(--color-text-muted)' }}>استكشف نماذج تشريحية تفاعلية لتجربة تعليمية أعمق.</p>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', gap: '24px' }}>
        <div style={{ flex: 1, textAlign: 'center', padding: '150px 0', background: 'var(--color-bg-surface)', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: '5rem', marginBottom: '24px', color: '#cbd5e1' }}>🧠</div>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '12px' }}>لا توجد نماذج محاكاة متاحة حالياً</h3>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px', maxWidth: '400px' }}>جاري العمل على إضافة مكتبة متكاملة من النماذج التشريحية ثلاثية الأبعاد قريباً.</p>
          <Link href="/courses" className="btn btn-primary" style={{ padding: '12px 32px', borderRadius: '8px' }}>عودة إلى الدورات</Link>
        </div>
      </div>
    </div>
  );
}
