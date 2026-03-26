'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

export default function LessonPlayer() {
  const { id: courseId } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [progress, setProgress] = useState({ percentage: 0, completedLessons: [] });
  const [currentLesson, setCurrentLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [courseId]);

  const fetchData = async () => {
    try {
      const [cRes, mRes, pRes] = await Promise.all([
        fetch(`/api/courses/${courseId}`),
        fetch(`/api/courses/${courseId}/modules`),
        fetch(`/api/progress?courseId=${courseId}`).catch(() => ({ json: () => null }))
      ]);

      if (cRes.ok) setCourse(await cRes.json());
      if (mRes.ok) {
        const mData = await mRes.json();
        setModules(mData);
        if (mData.length > 0 && mData[0].lessons?.length > 0) {
          setCurrentLesson(mData[0].lessons[0]);
        }
      }
      if (pRes.ok) {
        const pData = await pRes.json();
        if (pData) setProgress(pData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteLesson = async () => {
    if (!currentLesson || !session) return;
    try {
      setCompleting(true);
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId: currentLesson.id, completed: true })
      });
      await fetchData();
      goToNextLesson();
    } catch (err) {
      console.error(err);
    } finally {
      setCompleting(false);
    }
  };

  const goToNextLesson = () => {
    if (!currentLesson || modules.length === 0) return;
    const allLessons = modules.flatMap(m => m.lessons);
    const idx = allLessons.findIndex(l => l.id === currentLesson.id);
    if (idx < allLessons.length - 1) setCurrentLesson(allLessons[idx + 1]);
  };

  const isCompleted = (lessonId) => progress.completedLessons?.includes(lessonId);

  if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>جاري التحميل...</div>;
  if (!course) return <div style={{ padding: '40px', textAlign: 'center' }}>الدورة غير موجودة.</div>;

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 80px)', overflow: 'hidden' }}>
      <aside style={{ width: '350px', background: 'var(--color-bg-surface)', borderLeft: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid var(--color-border)' }}>
          <Link href={`/courses/${courseId}`} style={{ fontSize: '0.8rem', color: 'var(--color-primary)', textDecoration: 'none', display: 'block', marginBottom: '8px' }}>← العودة للدورة</Link>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{course.title}</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{progress.progressPercentage || 0}% إتمام</p>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
          {modules.map((mod, mIdx) => (
            <div key={mod.id} style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ width: '24px', height: '24px', background: 'var(--color-bg-secondary)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800 }}>{mIdx + 1}</span>
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>{mod.title}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {mod.lessons.map(lesson => (
                  <button 
                    key={lesson.id} 
                    onClick={() => setCurrentLesson(lesson)}
                    style={{ padding: '10px 12px', textAlign: 'right', border: 'none', background: currentLesson?.id === lesson.id ? 'var(--color-primary-light)' : 'transparent', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', color: currentLesson?.id === lesson.id ? 'var(--color-primary)' : 'var(--color-text-primary)', fontWeight: currentLesson?.id === lesson.id ? 700 : 500 }}
                  >
                    <span>{isCompleted(lesson.id) ? '✅' : lesson.type === 'VIDEO' ? '🎥' : '📝'}</span>
                    <span style={{ fontSize: '0.85rem' }}>{lesson.title}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--color-bg-surface)' }}>
        {currentLesson ? (
          <>
            <div style={{ flex: 1, position: 'relative', background: '#050a12', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center', color: '#fff' }}>
                <div style={{ fontSize: '5rem', marginBottom: '24px' }}>{currentLesson.type === 'VIDEO' ? '🎬' : '📝'}</div>
                <h2 style={{ fontSize: '2rem', fontWeight: 900 }}>{currentLesson.title}</h2>
                <p style={{ color: '#94a3b8' }}>المحتوى التفاعلي</p>
              </div>
            </div>
            <div style={{ padding: '32px', borderTop: '1px solid var(--color-border)', background: 'var(--color-bg-secondary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>{currentLesson.title}</h1>
                  <p style={{ color: 'var(--color-text-muted)' }}>⏱️ {currentLesson.duration || 0} دقيقة</p>
                </div>
                <button 
                  onClick={handleCompleteLesson}
                  disabled={completing || isCompleted(currentLesson.id)}
                  className="btn btn-success"
                  style={{ padding: '12px 32px', fontWeight: 800 }}
                >
                  {completing ? 'جاري...' : isCompleted(currentLesson.id) ? 'تم إتمام ✓' : 'إتمام الدرس ✅'}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
            اختر درساً للبدء
          </div>
        )}
      </main>
    </div>
  );
}
