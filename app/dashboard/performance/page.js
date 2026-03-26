'use client';

import { useState, useEffect } from 'react';

export default function PerformanceDashboard() {
  const [metrics, setMetrics] = useState({
    apiResponseTime: [],
    errorRate: [],
    activeUsers: 0,
    queueStats: { pending: 0, processing: 0, completed: 0, failed: 0 },
    dbLatency: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchMetrics = async () => {
    try {
      const healthRes = await fetch('/api/health');
      const health = await healthRes.json();

      const analyticsRes = await fetch('/api/analytics/metrics').catch(() => ({ json: () => null }));
      const analytics = await analyticsRes.json();

      setMetrics({
        apiResponseTime: generateMockData(20, 50, 200),
        errorRate: generateMockData(20, 0, 5),
        activeUsers: Math.floor(Math.random() * 50) + 10,
        queueStats: health.services?.queue?.stats || { pending: 0, processing: 0, completed: 0, failed: 0 },
        dbLatency: generateMockData(20, 5, 50),
      });
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = (count, min, max) => {
    return Array.from({ length: count }, (_, i) => ({
      time: new Date(Date.now() - (count - i) * 60000).toLocaleTimeString(),
      value: Math.floor(Math.random() * (max - min)) + min,
    }));
  };

  const avgResponseTime = metrics.apiResponseTime.length > 0
    ? Math.round(metrics.apiResponseTime.reduce((a, b) => a + b.value, 0) / metrics.apiResponseTime.length)
    : 0;

  const avgErrorRate = metrics.errorRate.length > 0
    ? (metrics.errorRate.reduce((a, b) => a + b.value, 0) / metrics.errorRate.length).toFixed(2)
    : 0;

  const avgDbLatency = metrics.dbLatency.length > 0
    ? Math.round(metrics.dbLatency.reduce((a, b) => a + b.value, 0) / metrics.dbLatency.length)
    : 0;

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        جاري تحميل لوحة المراقبة...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>لوحة مراقبة الأداء</h1>
        <button onClick={fetchMetrics} className="btn btn-ghost">تحديث ↻</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <div style={{ background: 'var(--color-bg-surface)', padding: '20px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>متوسط وقت الاستجابة</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: avgResponseTime > 150 ? '#ef4444' : 'var(--color-success)' }}>
            {avgResponseTime}ms
          </div>
        </div>

        <div style={{ background: 'var(--color-bg-surface)', padding: '20px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>نسبة الأخطاء</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: avgErrorRate > 2 ? '#ef4444' : 'var(--color-success)' }}>
            {avgErrorRate}%
          </div>
        </div>

        <div style={{ background: 'var(--color-bg-surface)', padding: '20px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>المستخدمون النشطون</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)' }}>
            {metrics.activeUsers}
          </div>
        </div>

        <div style={{ background: 'var(--color-bg-surface)', padding: '20px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '8ms' }}>زمن قاعدة البيانات</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: avgDbLatency > 40 ? '#ef4444' : 'var(--color-success)' }}>
            {avgDbLatency}ms
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
        <div style={{ background: 'var(--color-bg-surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>وقت استجابة API</h3>
          <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '4px' }}>
            {metrics.apiResponseTime.map((point, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div style={{
                  width: '100%',
                  height: `${(point.value / 250) * 100}%`,
                  background: point.value > 150 ? '#ef4444' : 'var(--color-primary)',
                  borderRadius: '4px 4px 0 0',
                  minHeight: '4px',
                }} />
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: 'var(--color-bg-surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>حالة المعالجة</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--color-bg-secondary)', borderRadius: '8px' }}>
              <span>قيد الانتظار</span>
              <span style={{ fontWeight: 700 }}>{metrics.queueStats.pending}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--color-bg-secondary)', borderRadius: '8px' }}>
              <span>قيد المعالجة</span>
              <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{metrics.queueStats.processing}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--color-bg-secondary)', borderRadius: '8px' }}>
              <span>مكتملة</span>
              <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>{metrics.queueStats.completed}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--color-bg-secondary)', borderRadius: '8px' }}>
              <span>فاشلة</span>
              <span style={{ fontWeight: 700, color: '#ef4444' }}>{metrics.queueStats.failed}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
