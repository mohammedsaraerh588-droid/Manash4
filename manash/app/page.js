'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setCourses(data.slice(0, 3)); // Show top 3
      })
      .finally(() => setLoading(false));
  }, []);

  const handleEnroll = async (courseId) => {
    try {
      const res = await fetch('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      });
      
      if (res.status === 401) {
        router.push('/auth/login');
        return;
      }

      if (res.ok) {
        router.push('/dashboard');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f8f9fa' }}>
      
      {/* Navbar */}
      <header style={{ backgroundColor: '#fff', borderBottom: '1px solid #eaedf1', padding: '16px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0284c7' }}>النصيحة<span style={{ color: '#10b981', fontSize: '1.2rem' }}> الطبية</span></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
             <Link href="/dashboard" style={{ color: '#64748b', fontWeight: 700, textDecoration: 'none', fontSize: '1rem' }}>لوحة التحكم</Link>
             <Link href="/auth/login" className="btn btn-primary" style={{ padding: '10px 28px', borderRadius: '30px' }}>دخول الطالب</Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ 
        backgroundColor: '#fff', 
        padding: '80px 0 0 0', 
        position: 'relative', 
        overflow: 'hidden',
        textAlign: 'center'
      }}>
        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          
          <h1 style={{ fontSize: '3.5rem', fontWeight: 900, color: '#0f172a', marginBottom: '24px', lineHeight: 1.2 }}>
            طريقك الأسهل لإتقان <span className="highlight-brush" style={{ color: '#0284c7' }}>العلوم الطبية</span>
          </h1>
          
          <p style={{ fontSize: '1.25rem', color: '#64748b', marginBottom: '40px', maxWidth: '750px', margin: '0 auto 40px', lineHeight: 1.8 }}>
            نحن هنا لنضع بين يديك شروحات طبية دقيقة ومبسطة، لنساندك في رحلتك عبر كليات الطب والصحة ونصل بك إلى التفوق والاحتياز.
          </p>
          
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '24px', flexWrap: 'wrap', paddingBottom: '60px' }}>
            <Link href="/auth/register" className="btn btn-primary" style={{ padding: '16px 48px', fontSize: '1.2rem', borderRadius: '50px', boxShadow: '0 10px 25px rgba(2, 132, 199, 0.3)' }}>
              ابدأ الآن مجاناً
            </Link>
            <Link href="/courses" style={{ fontWeight: 800, color: '#0284c7', textDecoration: 'none', fontSize: '1.1rem', borderBottom: '2px solid' }}>تصفح كافة الدورات</Link>
          </div>
        </div>
        
        {/* Medical Background Character */}
        <div style={{ width: '100%', maxWidth: '800px', margin: '0 auto', position: 'relative', height: '200px' }}>
          <div style={{ 
            position: 'absolute', bottom: '-50px', left: '50%', transform: 'translateX(-50%)', 
            width: '100%', height: '300px', background: 'rgba(2, 132, 199, 0.05)', borderRadius: '50% 50% 0 0', zIndex: 1
          }}></div>
          <div style={{ position: 'relative', zIndex: 2, top: '20px', fontSize: '8rem' }}>👨‍⚕️</div>
        </div>
      </section>

      {/* Courses Section (Dynamic) */}
      <section style={{ padding: '80px 0', background: '#fff' }}>
        <div className="container">
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
              <div>
                 <h2 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f172a', marginBottom: '8px' }}>أحدث الدورات الطبية</h2>
                 <p style={{ color: '#64748b', fontSize: '1.1rem' }}>دورات تم إعدادها بواسطة نخبة من المدرسين والمتخصصين.</p>
              </div>
              <Link href="/courses" style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }}>مشاهدة الكل ←</Link>
           </div>

           {loading ? (
             <div style={{ textAlign: 'center', padding: '40px' }}>جاري تحميل الدورات...</div>
           ) : courses.length > 0 ? (
             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '32px' }}>
               {courses.map(course => (
                 <div key={course.id} style={{ background: '#fff', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden', transition: '0.3s', boxShadow: '0 10px 20px rgba(0,0,0,0.02)' }}>
                    <div style={{ height: '200px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>📚</div>
                    <div style={{ padding: '24px' }}>
                       <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                          <span style={{ color: 'var(--color-primary)', fontWeight: 800, fontSize: '0.85rem', background: 'rgba(2, 132, 199, 0.1)', padding: '4px 12px', borderRadius: '20px' }}>{course.discipline}</span>
                          <span style={{ fontWeight: 900, color: '#0f172a' }}>{course.price} د.ل</span>
                       </div>
                       <h3 style={{ fontSize: '1.3rem', fontWeight: 850, marginBottom: '12px', lineHeight: 1.4 }}>{course.title}</h3>
                       <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '24px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>الأستاذ {course.instructor?.name}</p>
                       <button onClick={() => handleEnroll(course.id)} className="btn btn-primary" style={{ width: '100%', padding: '12px', borderRadius: '12px', fontWeight: 800 }}>اشترك الآن</button>
                    </div>
                 </div>
               ))}
             </div>
           ) : (
             <div style={{ textAlign: 'center', padding: '60px', background: '#f8fafc', borderRadius: '20px', border: '2px dashed #e2e8f0' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🕊️</div>
                <h3 style={{ fontWeight: 800, color: '#64748b' }}>لا توجد دورات منشورة حالياً</h3>
                <p style={{ color: '#94a3b8' }}>سيتم إضافة الدورات الحقيقية قريباً جداً.</p>
             </div>
           )}
        </div>
      </section>

      {/* Features Section */}
      <section style={{ backgroundColor: 'var(--color-bg-page)', padding: '100px 0', borderTop: '1px solid #e2e8f0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
             <h2 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '16px' }}>لماذا تختار منصتنا؟</h2>
             <p style={{ color: '#64748b', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>نحن نوفر لك بيئة تعليمية متكاملة تساعدك على فهم أعمق للمواد الطبية.</p>
          </div>
          <div className="grid-4" style={{ gap: '32px' }}>
            {/* Feature Cards based on UI rules */}
            <div style={{ backgroundColor: '#fff', padding: '40px 24px', borderRadius: '24px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)' }}>
               <div style={{ width: '64px', height: '64px', background: '#e0f2fe', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#0284c7', fontSize: '1.5rem' }}>🩺</div>
               <h3 style={{ fontWeight: 850, marginBottom: '16px' }}>شروحات دقيقة</h3>
               <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: 1.6 }}>محتوى علمي مراجع من قبل متخصصين لضمان أعلى جودة تعليمية.</p>
            </div>
            <div style={{ backgroundColor: '#fff', padding: '40px 24px', borderRadius: '24px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)' }}>
               <div style={{ width: '64px', height: '64px', background: '#dcfce7', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#10b981', fontSize: '1.5rem' }}>🔬</div>
               <h3 style={{ fontWeight: 850, marginBottom: '16px' }}>تطبيقات عملية</h3>
               <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: 1.6 }}>ربط المعلومات النظرية بالحالات السريرية والواقع العملي في المشافي.</p>
            </div>
            <div style={{ backgroundColor: '#fff', padding: '40px 24px', borderRadius: '24px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)' }}>
               <div style={{ width: '64px', height: '64px', background: '#f3e8ff', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#9333ea', fontSize: '1.5rem' }}>✅</div>
               <h3 style={{ fontWeight: 850, marginBottom: '16px' }}>اختبارات ذكية</h3>
               <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: 1.6 }}>بنوك أسئلة تحاكي امتحانات الكليات والزمالات الطبية الوطنية.</p>
            </div>
            <div style={{ backgroundColor: '#fff', padding: '40px 24px', borderRadius: '24px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)' }}>
               <div style={{ width: '64px', height: '64px', background: '#fee2e2', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#e11d48', fontSize: '1.5rem' }}>🎓</div>
               <h3 style={{ fontWeight: 850, marginBottom: '16px' }}>شهادات معتمدة</h3>
               <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: 1.6 }}>احصل على شهادة إتمام عند نهاية كل كورس لتعزيز سيرتك الذاتية.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
