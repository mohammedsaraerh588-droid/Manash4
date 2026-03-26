'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function AnalyticsDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [period, setPeriod] = useState('24h');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    } else if (status === 'authenticated') {
      fetchAnalytics();
    }
  }, [status, period]);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`/api/analytics?period=${period}`);
      const data = await res.json();
      setStats(data.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        جاري تحميل الإحصائيات...
      </div>
    );
  }

  if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'INSTRUCTOR')) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        غير مصرح لك الوصول لهذه الصفحة
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>📊 لوحة تحليلات المحتوى</h1>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          {['1h', '24h', '7d', '30d'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: period === p ? 'var(--color-primary)' : 'var(--color-bg-secondary)',
                color: period === p ? '#fff' : 'var(--color-text-primary)',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              {p === '1h' ? 'ساعة' : p === '24h' ? 'اليوم' : p === '7d' ? 'أسبوع' : 'شهر'}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div style={{ background: 'var(--color-bg-surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>المستخدمون النشطون</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>
            {stats?.uniqueUsers || 0}
          </div>
        </div>

        <div style={{ background: 'var(--color-bg-surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>إجمالي التسجيلات</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-success)' }}>
            {stats?.enrollments || 0}
          </div>
        </div>

        <div style={{ background: 'var(--color-bg-surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>الدروس المكتملة</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#8b5cf6' }}>
            {stats?.completions || 0}
          </div>
        </div>

        <div style={{ background: 'var(--color-bg-surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>متوسط الجلسة</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#f59e0b' }}>
            {stats?.avgSessionDuration || 0}s
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div style={{ background: 'var(--color-bg-surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>نقاط التسرب</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>المسجلون ولم يكملوا</span>
              <span style={{ fontWeight: 700 }}>{stats?.dropOffPoints?.enrolledNotCompleted || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>نسبة الإتمام</span>
              <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>{stats?.dropOffPoints?.completionRate || 0}%</span>
            </div>
          </div>
        </div>

        <div style={{ background: 'var(--color-bg-surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>الدورات الأكثر شعبية</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {stats?.topCourses?.length > 0 ? (
              stats.topCourses.map((course, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'var(--color-bg-secondary)', borderRadius: '8px' }}>
                  <span>{i + 1}. الدورة #{course.courseId.slice(0, 8)}</span>
                  <span style={{ fontWeight: 700 }}>{course.views} مشاهدة</span>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--color-text-muted)' }}>لا توجد بيانات</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
