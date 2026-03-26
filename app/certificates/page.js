'use client';

export default function CertificatesPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '24px' }}>
      <div style={{ background: 'var(--color-bg-surface)', padding: '32px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px', border: '1px solid #e2e8f0' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', color: 'var(--color-primary)' }}>الشهادات المعتمدة</h1>
          <p style={{ color: 'var(--color-text-muted)' }}>استعرض واحصل على شهادات إتمام الدورات التدريبية المعتمدة.</p>
        </div>
      </div>

      <div style={{ flex: 1, textAlign: 'center', padding: '150px 0', background: 'var(--color-bg-surface)', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ fontSize: '5rem', marginBottom: '24px', color: '#cbd5e1' }}>🎓</div>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '12px' }}>لا توجد شهادات متاحة</h3>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px', maxWidth: '400px' }}>ستحصل على الشهادات تلقائياً عند إتمامك ومطابقتك لمعايير النجاح في الدورات.</p>
      </div>
    </div>
  );
}
