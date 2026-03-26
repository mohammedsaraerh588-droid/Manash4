'use client';
// Verified imports correctly added.
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/courses/enrolled')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setEnrollments(data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>جاري تحميل بياناتك...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Welcome Card */}
      <div style={{ background: 'var(--color-bg-surface)', padding: '32px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px', border: '1px solid #e2e8f0' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', color: 'var(--color-primary)' }}>مرحباً بك في لوحة التحكم 👋</h1>
          <p style={{ color: 'var(--color-text-muted)' }}>تابع تقدمك الدراسي وأدائك في مكان واحد.</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '16px', borderBottom: '2px solid #e2e8f0' }}>
        <button 
          onClick={() => setActiveTab('overview')}
          style={{ padding: '12px 24px', fontWeight: 700, color: activeTab === 'overview' ? 'var(--color-primary)' : 'var(--color-text-muted)', borderBottom: activeTab === 'overview' ? '3px solid var(--color-primary)' : '3px solid transparent', background: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer' }}
        >
          نظرة عامة
        </button>
        <button 
          onClick={() => setActiveTab('courses')}
          style={{ padding: '12px 24px', fontWeight: 700, color: activeTab === 'courses' ? 'var(--color-primary)' : 'var(--color-text-muted)', borderBottom: activeTab === 'courses' ? '3px solid var(--color-primary)' : '3px solid transparent', background: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer' }}
        >
          دوراتي ({enrollments.length})
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                 <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '8px' }}>الدورات المسجلة</div>
                 <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--color-primary)' }}>{enrollments.length}</div>
              </div>
              <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                 <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '8px' }}>التقدم الإجمالي</div>
                 <div style={{ fontSize: '2rem', fontWeight: 900, color: '#10b981' }}>0%</div>
              </div>
              <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                 <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '8px' }}>الشهادات</div>
                 <div style={{ fontSize: '2rem', fontWeight: 900, color: '#f59e0b' }}>0</div>
              </div>
           </div>

           {enrollments.length === 0 && (
             <div style={{ textAlign: 'center', padding: '60px 0', background: 'var(--color-bg-surface)', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
               <div style={{ fontSize: '4rem', marginBottom: '16px', color: '#cbd5e1' }}>📊</div>
               <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '12px' }}>لا توجد بيانات حالياً</h3>
               <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>بمجرد تسجيلك في الدورات، ستظهر إحصائياتك ونتائجك هنا.</p>
               <Link href="/courses" className="btn btn-primary" style={{ padding: '12px 32px', borderRadius: '8px' }}>
                 تصفح الدورات المتوفرة
               </Link>
             </div>
           )}
        </div>
      )}

      {/* Courses Tab */}
      {activeTab === 'courses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {enrollments.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
               {enrollments.map(enroll => (
                 <div key={enroll.id} style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
                    <h3 style={{ fontWeight: 800, marginBottom: '12px' }}>{enroll.course.title}</h3>
                    <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '4px', marginBottom: '12px' }}>
                       <div style={{ width: '0%', height: '100%', background: 'var(--color-primary)', borderRadius: '4px' }}></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                       <span style={{ fontSize: '0.85rem', color: '#64748b' }}>0% مكتمل</span>
                       <Link href={`/courses/${enroll.courseId}/learn`} className="btn btn-primary" style={{ padding: '6px 16px', fontSize: '0.85rem' }}>مواصلة التعلم</Link>
                    </div>
                 </div>
               ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '100px 0', background: 'var(--color-bg-surface)', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
               <div style={{ fontSize: '4rem', marginBottom: '16px', color: '#cbd5e1' }}>📚</div>
               <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '12px' }}>لم يتم التسجيل في أي دورة</h3>
               <p style={{ color: 'var(--color-text-muted)' }}>الدورات التي ستشترك بها ستظهر في هذه القائمة.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
