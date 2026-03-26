'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

function CourseDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const courseId = params?.id;

  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [enrollment, setEnrollment] = useState({ enrolled: false, canAccess: false });
  const [activeTab, setActiveTab] = useState('curriculum');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState(null);

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [courseRes, enrollmentRes, modulesRes] = await Promise.all([
        fetch(`/api/courses/${courseId}`),
        fetch(`/api/courses/${courseId}/enroll/check`).catch(() => ({ 
          json: () => ({ enrolled: false, canAccess: false }) 
        })),
        fetch(`/api/courses/${courseId}/modules`).catch(() => ({ 
          json: () => [] 
        }))
      ]);

      if (!courseRes.ok) {
        if (courseRes.status === 404) {
          throw new Error('الدورة غير موجودة');
        }
        throw new Error('فشل في تحميل بيانات الدورة');
      }

      const courseData = await courseRes.json();
      setCourse(courseData);

      const enrollmentData = await enrollmentRes.json();
      setEnrollment(enrollmentData);

      if (modulesRes.ok) {
        const modulesData = await modulesRes.json();
        setModules(modulesData);
      }
    } catch (err) {
      setError(err.message || 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!session) {
      router.push(`/auth/login?callbackUrl=/courses/${courseId}`);
      return;
    }

    try {
      setEnrolling(true);
      setEnrollError(null);
      
      const res = await fetch('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      });

      const data = await res.json();

      if (res.ok) {
        setEnrollment({ enrolled: true, canAccess: true });
        router.push(`/courses/${courseId}/learn`);
      } else {
        setEnrollError(data.error || 'فشل في التسجيل');
      }
    } catch (err) {
      setEnrollError('حدث خطأ في الاتصال بالخادم');
    } finally {
      setEnrolling(false);
    }
  };

  const getLessonIcon = (type) => {
    const icons = {
      'VIDEO': '🎥',
      '3D': '🧬',
      'QUIZ': '📝',
      'LAB': '🔬',
      'TEXT': '📄',
    };
    return icons[type] || '📚';
  };

  const getTotalDuration = () => {
    const totalMinutes = modules.reduce((acc, mod) => {
      return acc + mod.lessons.reduce((modAcc, lesson) => modAcc + (lesson.duration || 0), 0);
    }, 0);
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const getTotalLessons = () => {
    return modules.reduce((acc, mod) => acc + mod.lessons.length, 0);
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '60vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: 'var(--color-text-muted)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '48px', 
            height: '48px', 
            border: '4px solid var(--color-border)',
            borderTopColor: 'var(--color-primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }} />
          <style jsx>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
          جاري تحميل بيانات الدورة...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        minHeight: '60vh', 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center',
        gap: '16px'
      }}>
        <div style={{ fontSize: '4rem' }}>⚠️</div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)' }}>
          {error}
        </h2>
        <button 
          onClick={fetchCourseData}
          style={{
            padding: '12px 24px',
            background: 'var(--color-primary)',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 600
          }}
        >
          إعادة المحاولة
        </button>
        <Link href="/courses" className="btn btn-primary" style={{ padding: '12px 32px' }}>
          العودة للدورات
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div style={{ 
        minHeight: '60vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center'
      }}>
        الدورة غير موجودة
      </div>
    );
  }

  const isEnrolled = enrollment?.enrolled;
  const canAccess = enrollment?.canAccess;
  const isOwner = enrollment?.isOwner;
  const isAdmin = enrollment?.isAdmin;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Hero */}
      <div style={{ 
        background: 'var(--color-bg-surface)', 
        borderRadius: '16px', 
        overflow: 'hidden',
        border: '1px solid var(--color-border)'
      }}>
        <div style={{ 
          height: '240px', 
          background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.15), var(--color-bg-secondary))', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center' 
        }}>
          <div style={{ fontSize: '5rem' }}>📚</div>
        </div>
        
        <div style={{ padding: '32px', display: 'flex', flexWrap: 'wrap', gap: '32px', alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 600px' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <span style={{ 
                background: 'rgba(239, 68, 68, 0.1)', 
                color: '#ef4444', 
                padding: '4px 12px', 
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: 600
              }}>
                {course.discipline}
              </span>
              <span style={{ 
                background: 'rgba(59, 130, 246, 0.1)', 
                color: '#3b82f6', 
                padding: '4px 12px', 
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: 600
              }}>
                {course.level}
              </span>
            </div>
            
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px', lineHeight: 1.2 }}>
              {course.title}
            </h1>
            
            <p style={{ 
              fontSize: '1.1rem', 
              color: 'var(--color-text-secondary)', 
              marginBottom: '24px', 
              lineHeight: 1.6 
            }}>
              {course.description}
            </p>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>👨‍⚕️</span>
                <span>المدرس: {course.instructor?.name || 'غير محدد'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>🎓</span>
                <span>{course._count?.enrollments || 0} طلاب مسجلين</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>⏱️</span>
                <span>{getTotalDuration()} إجمالي الوقت</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📖</span>
                <span>{getTotalLessons()} دروس</span>
              </div>
            </div>
          </div>
          
          {/* Action Card */}
          <div style={{ 
            width: '320px', 
            padding: '24px', 
            background: 'var(--color-bg-surface)',
            borderRadius: '12px',
            border: '1px solid var(--color-border)',
            position: 'relative',
            top: '-20px'
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>
              {course.price === 0 ? 'مجاني' : `${course.price} د.ل`}
            </div>
            
            {isEnrolled || isOwner || isAdmin ? (
              <>
                <Link 
                  href={`/courses/${courseId}/learn`} 
                  className="btn btn-primary" 
                  style={{ width: '100%', padding: '16px', fontSize: '1.1rem', marginBottom: '12px' }}
                >
                  {isOwner || isAdmin ? 'إدارة الدورة' : 'بدء التعلم'}
                </Link>
                <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-success)', fontWeight: 600 }}>
                  {isOwner ? '✓ أنت مالك هذه الدورة' : isAdmin ? '✓ وصول كمسؤول' : '✓ أنت مسجل في هذه الدورة'}
                </p>
              </>
            ) : (
              <>
                <button 
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="btn btn-primary" 
                  style={{ width: '100%', padding: '16px', fontSize: '1.1rem', marginBottom: '12px' }}
                >
                  {enrolling ? 'جاري التسجيل...' : 'سجل الآن'}
                </button>
                {enrollError && (
                  <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#ef4444', marginBottom: '8px' }}>
                    {enrollError}
                  </p>
                )}
                {!session && status !== 'loading' && (
                  <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    يجب تسجيل الدخول للتسجيل
                  </p>
                )}
              </>
            )}
            
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginTop: '16px' }}>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <span style={{ color: 'var(--color-success)' }}>✓</span> وصول كامل مدى الحياة
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <span style={{ color: 'var(--color-success)' }}>✓</span> {getTotalLessons()} درس تفاعلي
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <span style={{ color: 'var(--color-success)' }}>✓</span> شهادة إتمام
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '7fr 3fr', gap: '24px', alignItems: 'start' }}>
        <div>
          <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', borderBottom: '2px solid var(--color-border)' }}>
            {['curriculum', 'about'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{ 
                  padding: '12px 24px', 
                  fontWeight: 700, 
                  color: activeTab === tab ? 'var(--color-primary)' : 'var(--color-text-muted)', 
                  borderBottom: activeTab === tab ? '3px solid var(--color-primary)' : '3px solid transparent', 
                  background: 'none', 
                  borderTop: 'none', 
                  borderLeft: 'none', 
                  borderRight: 'none', 
                  cursor: 'pointer' 
                }}
              >
                {tab === 'curriculum' ? 'المنهج' : 'عن الدورة'}
              </button>
            ))}
          </div>
          
          {activeTab === 'curriculum' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {modules.length === 0 ? (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '60px', 
                  background: 'var(--color-bg-surface)', 
                  borderRadius: '12px',
                  border: '1px solid var(--color-border)'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📚</div>
                  <p style={{ color: 'var(--color-text-muted)' }}>سيتم إضافة الدروس قريباً</p>
                </div>
              ) : (
                modules.map((mod, mIdx) => {
                  const totalModuleDuration = mod.lessons.reduce((acc, l) => acc + (l.duration || 0), 0);
                  return (
                    <div 
                      key={mod.id} 
                      style={{ 
                        background: 'var(--color-bg-surface)', 
                        borderRadius: '12px', 
                        overflow: 'hidden',
                        border: '1px solid var(--color-border)'
                      }}
                    >
                      <div style={{ 
                        padding: '20px', 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        background: 'var(--color-bg-secondary)', 
                        borderBottom: '1px solid var(--color-border)'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ 
                            width: '32px', 
                            height: '32px', 
                            background: 'var(--color-primary)', 
                            color: '#fff',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.9rem'
                          }}>
                            {mIdx + 1}
                          </span>
                          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{mod.title}</h3>
                        </div>
                        <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                          {totalModuleDuration} دقيقة • {mod.lessons.length} دروس
                        </span>
                      </div>
                      <div>
                        {mod.lessons.map((lesson, lIdx) => (
                          <div 
                            key={lesson.id} 
                            style={{ 
                              padding: '16px 20px', 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center', 
                              borderBottom: lIdx !== mod.lessons.length - 1 ? '1px solid var(--color-border)' : 'none'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <span style={{ opacity: 0.7, width: '24px', textAlign: 'center', fontSize: '1.2rem' }}>
                                {getLessonIcon(lesson.type)}
                              </span>
                              <span style={{ fontSize: '0.95rem', color: 'var(--color-text-primary)' }}>
                                {lesson.title}
                              </span>
                              <span style={{ 
                                fontSize: '0.7rem', 
                                background: 'var(--color-bg-secondary)', 
                                padding: '2px 8px', 
                                borderRadius: '4px',
                                color: 'var(--color-text-muted)'
                              }}>
                                {lesson.type}
                              </span>
                            </div>
                            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                              {lesson.duration || 0} دقيقة
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
          
          {activeTab === 'about' && (
            <div style={{ 
              background: 'var(--color-bg-surface)', 
              borderRadius: '12px', 
              padding: '24px',
              border: '1px solid var(--color-border)',
              lineHeight: 1.8
            }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px' }}>وصف الدورة</h3>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                {course.description}
              </p>
              
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px', marginTop: '24px' }}>معلومات إضافية</h3>
              <ul style={{ listStyleType: 'disc', paddingLeft: '20px', color: 'var(--color-text-secondary)' }}>
                <li>التخصص: {course.discipline}</li>
                <li>المستوى: {course.level}</li>
                <li>عدد الوحدات: {modules.length}</li>
                <li>عدد الدروس: {getTotalLessons()}</li>
              </ul>
            </div>
          )}
        </div>
        
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ 
            background: 'var(--color-bg-surface)', 
            borderRadius: '12px', 
            padding: '20px',
            border: '1px solid var(--color-border)'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>معلومات المدرس</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                background: 'var(--color-bg-secondary)', 
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem'
              }}>
                👨‍⚕️
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{course.instructor?.name || 'غير محدد'}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>مدرس معتمد</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div style={{ 
      minHeight: '60vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      color: 'var(--color-text-muted)'
    }}>
      جاري التحميل...
    </div>
  );
}

export default function CourseDetailPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <CourseDetailContent />
    </Suspense>
  );
}
