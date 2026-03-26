'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function InstructorDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    discipline: 'الطب البشري',
    price: 0,
    level: 'مبتدئ'
  });

  const disciplines = ['الطب البشري', 'الجراحة', 'التمريض', 'الصيدلة', 'الأشعة', 'طب الأسنان'];
  const levels = ['مبتدئ', 'متوسط', 'متقدم'];

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    } else if (status === 'authenticated') {
      fetchCourses();
    }
  }, [status]);

  const fetchCourses = async () => {
    try {
      const res = await fetch('/api/courses?mine=true');
      const data = await res.json();
      if (res.ok) setCourses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCourse),
      });
      if (res.ok) {
        setShowModal(false);
        setNewCourse({ title: '', description: '', discipline: 'الالطب البشري', price: 0, level: 'مبتدئ' });
        fetchCourses();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (status === 'loading' || loading) return <div style={{ padding: '40px', textAlign: 'center' }}>جاري التحميل...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header & Quick Actions */}
      <div style={{ background: 'var(--color-bg-surface)', padding: '32px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px', border: '1px solid #e2e8f0' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', color: 'var(--color-primary)' }}>لوحة المدرس</h1>
          <p style={{ color: 'var(--color-text-muted)' }}>إدارة دوراتك، ومتابعة أداء طلابك، ورفع المحتوى الطبي.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '12px 24px', borderRadius: '8px', fontSize: '1rem' }}>+ إنشاء دورة</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', borderBottom: '2px solid #e2e8f0' }}>
        <button 
          onClick={() => setActiveTab('courses')}
          style={{ padding: '12px 24px', fontWeight: 700, color: activeTab === 'courses' ? 'var(--color-primary)' : 'var(--color-text-muted)', borderBottom: activeTab === 'courses' ? '3px solid var(--color-primary)' : '3px solid transparent', background: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer' }}
        >
          إدارة الدورات
        </button>
        <button 
          onClick={() => setActiveTab('analytics')}
          style={{ padding: '12px 24px', fontWeight: 700, color: activeTab === 'analytics' ? 'var(--color-primary)' : 'var(--color-text-muted)', borderBottom: activeTab === 'analytics' ? '3px solid var(--color-primary)' : '3px solid transparent', background: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer' }}
        >
          أداء الطلاب
        </button>
      </div>

      {activeTab === 'courses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {courses.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
              {courses.map(course => (
                <div key={course.id} style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <span style={{ fontSize: '0.75rem', padding: '4px 8px', background: '#f1f5f9', borderRadius: '4px', color: '#64748b', fontWeight: 700 }}>{course.discipline}</span>
                      <span style={{ fontWeight: 800, color: 'var(--color-primary)' }}>{course.price} د.ل</span>
                    </div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '8px' }}>{course.title}</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{course.description}</p>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                      <span>👥 {course._count?.enrollments || 0} طالب</span>
                      <span>📖 {course.level}</span>
                    </div>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '12px 20px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
                    <button className="btn btn-ghost" style={{ fontSize: '0.9rem', color: 'var(--color-primary)' }}>تعديل</button>
                    <Link href={`/dashboard/instructor/courses/${course.id}`} className="btn btn-primary" style={{ fontSize: '0.9rem', padding: '6px 16px', textDecoration: 'none' }}>إدارة المحتوى</Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '100px 0', background: 'var(--color-bg-surface)', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '4rem', marginBottom: '16px', color: '#cbd5e1' }}>📝</div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '12px' }}>لا توجد دورات مرفوعة</h3>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>ابدأ في إضافة محتواك التعليمي الطبي لنشره للطلاب.</p>
              <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '12px 32px', borderRadius: '8px' }}>إنشاء أول دورة</button>
            </div>
          )}
        </div>
      )}

      {/* Course Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '600px', borderRadius: '16px', padding: '32px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '24px' }}>إنشاء دورة تعليمية جديدة</h2>
            <form onSubmit={handleCreateCourse} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px' }}>عنوان الدورة</label>
                <input type="text" required placeholder="مثال: أساسيات التشريح البشري" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px' }}>وصف الدورة</label>
                <textarea required rows="3" placeholder="اكتب نبذة مختصرة عن الكورس..." value={newCourse.description} onChange={(e) => setNewCourse({...newCourse, description: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', resize: 'none' }}></textarea>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px' }}>التخصص</label>
                  <select value={newCourse.discipline} onChange={(e) => setNewCourse({...newCourse, discipline: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff' }}>
                    {disciplines.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px' }}>المستوى</label>
                  <select value={newCourse.level} onChange={(e) => setNewCourse({...newCourse, level: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff' }}>
                    {levels.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px' }}>السعر (بالدينار الليبي)</label>
                <input type="number" value={newCourse.price} onChange={(e) => setNewCourse({...newCourse, price: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
              </div>
              <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-ghost" style={{ flex: 1 }}>إلغاء</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>نشر الدورة الآن</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
