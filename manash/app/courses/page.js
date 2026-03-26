'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

// Component for displaying a registered course
const EnrolledCourseCard = ({ course }) => (
  <Link href={`/courses/${course.id}/learn`} style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', border: '1px solid #e2e8f0', background: '#fff', borderRadius: '12px', textDecoration: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', transition: 'transform 0.2s', ':hover': { transform: 'translateY(-5px)' } }}>
    <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{ width: '48px', height: '48px', background: '#f0f9ff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: '#0284c7' }}>
          📚
        </div>
        <span className={`badge ${course.progress === 100 ? 'badge-success' : 'badge-info'}`}>
          {course.progress === 100 ? 'مكتمل' : 'قيد الدراسة'}
        </span>
      </div>
      
      <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '8px', color: '#212529', lineHeight: 1.4 }}>{course.title}</h3>
      <p style={{ color: '#6c757d', fontSize: '0.9rem', marginBottom: '24px' }}>الأستاذ {course.instructor}</p>
      
      <div style={{ marginTop: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#6c757d', marginBottom: '8px', fontWeight: 600 }}>
          <span>نسبة الإنجاز</span>
          <span style={{ color: '#0284c7' }}>{course.progress}%</span>
        </div>
        <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ width: `${course.progress}%`, height: '100%', background: course.progress === 100 ? '#10b981' : '#0284c7', borderRadius: '4px' }}></div>
        </div>
      </div>
    </div>
    
    <div style={{ background: '#f8fafc', color: '#0284c7', textAlign: 'center', padding: '16px', fontWeight: 700, fontSize: '1rem', borderTop: '1px solid #e2e8f0' }}>
      {course.progress === 100 ? 'مراجعة الدورة' : 'متابعة التعلم'}
    </div>
  </Link>
);

export default function MyCoursesPage() {
  const [activeTab, setActiveTab] = useState('الكل');
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/courses/enrolled')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          // Flatten Prisma enrollment return to the UI format
          const formatted = data.map(enroll => ({
            id: enroll.courseId,
            title: enroll.course.title,
            instructor: enroll.course.instructor?.name || "مدرس غير معروف",
            progress: 0, // In Phase 21 we will fetch real progress
          }));
          setEnrolledCourses(formatted);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = enrolledCourses.filter(c => 
    activeTab === 'الكل' || 
    (activeTab === 'قيد الدراسة' && c.progress < 100) || 
    (activeTab === 'مكتملة' && c.progress === 100)
  );

  if (loading) return <div style={{ padding: '80px', textAlign: 'center' }}>جاري تحميل دوراتك...</div>;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Logo */}
      <div style={{ padding: '8px 0', display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
           <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
           <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0284c7' }}>النصيحة<span style={{ color: '#10b981', fontSize: '1.2rem' }}> الطبية</span></div>
        </Link>
      </div>

      <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid #e2e8f0', padding: '0 24px', backgroundColor: '#f8fafc' }}>
          {['الكل', 'قيد الدراسة', 'مكتملة'].map(tab => (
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
          {filtered.length > 0 ? (
            <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
              {filtered.map(course => <EnrolledCourseCard key={course.id} course={course} />)}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <div style={{ fontSize: '5rem', marginBottom: '24px', color: '#cbd5e1' }}>📚</div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '12px' }}>لم تقم بالتسجيل في أي دورة بعد</h3>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px', maxWidth: '400px', marginLeft: 'auto', marginRight: 'auto' }}>
                الدورات التي تشترك بها ستظهر هنا لتتمكن من متابعة تقدمك فيها. يمكنك البحث عن دورات جديدة في الصفحة الرئيسية.
              </p>
              <Link href="/" className="btn btn-primary" style={{ padding: '12px 32px', borderRadius: '8px', fontSize: '1.1rem' }}>
                اكتشف دوراتنا
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
