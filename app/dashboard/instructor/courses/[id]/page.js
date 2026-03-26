'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';

export default function CourseContentManager() {
  const { id: courseId } = useParams();
  const { data: session } = useSession();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  
  const [newModule, setNewModule] = useState({ title: '', order: 1 });
  const [newLesson, setNewLesson] = useState({ title: '', type: 'VIDEO', contentUrl: '', order: 1, duration: 10 });

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const res = await fetch(`/api/courses/${courseId}/modules`);
      const data = await res.json();
      if (res.ok) setModules(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddModule = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/courses/${courseId}/modules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newModule),
      });
      if (res.ok) {
        setShowModuleModal(false);
        setNewModule({ title: '', order: modules.length + 1 });
        fetchContent();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/lessons`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newLesson, moduleId: selectedModuleId }),
      });
      if (res.ok) {
        setShowLessonModal(false);
        setNewLesson({ title: '', type: 'VIDEO', contentUrl: '', order: 1, duration: 10 });
        fetchContent();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>جاري تحميل المحتوى...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
           <h1 style={{ fontSize: '1.5rem', fontWeight: 850 }}>إدارة محتوى الكورس</h1>
           <p style={{ color: '#64748b', fontSize: '0.9rem' }}>أضف الوحدات والدروس والمحاكاة لطلابك.</p>
        </div>
        <button onClick={() => setShowModuleModal(true)} className="btn btn-primary">+ إضافة وحدة (Module)</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {modules.map((mod, idx) => (
          <div key={mod.id} style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 800 }}>الوحدة {idx + 1}: {mod.title}</h3>
              <button onClick={() => { setSelectedModuleId(mod.id); setShowLessonModal(true); }} className="btn btn-ghost" style={{ fontSize: '0.85rem' }}>+ إضافة درس</button>
            </div>
            <div style={{ padding: '0' }}>
              {mod.lessons?.length > 0 ? (
                mod.lessons.map((lesson, lIdx) => (
                   <div key={lesson.id} style={{ padding: '12px 20px', borderBottom: lIdx === mod.lessons.length - 1 ? 'none' : '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                         <span style={{ fontSize: '1.2rem' }}>{lesson.type === 'VIDEO' ? '🎥' : lesson.type === '3D' ? '🧬' : '📝'}</span>
                         <div>
                            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{lesson.title}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>النوع: {lesson.type} | المدة: {lesson.duration} دقيقة</div>
                         </div>
                      </div>
                      <button className="btn btn-ghost" style={{ fontSize: '0.8rem' }}>تعديل</button>
                   </div>
                ))
              ) : (
                <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>لا توجد دروس في هذه الوحدة بعد.</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Module Modal */}
      {showModuleModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '400px' }}>
            <h2 style={{ fontWeight: 800, marginBottom: '20px' }}>إضافة وحدة جديدة</h2>
            <form onSubmit={handleAddModule} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
               <input type="text" placeholder="اسم الوحدة" required value={newModule.title} onChange={e => setNewModule({...newModule, title: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
               <input type="number" placeholder="الترتيب" required value={newModule.order} onChange={e => setNewModule({...newModule, order: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
               <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={() => setShowModuleModal(false)} className="btn btn-ghost" style={{ flex: 1 }}>إلغاء</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>حفظ الوحدة</button>
               </div>
            </form>
          </div>
        </div>
      )}

      {/* Lesson Modal */}
      {showLessonModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '500px' }}>
            <h2 style={{ fontWeight: 800, marginBottom: '20px' }}>إضافة درس جديد</h2>
            <form onSubmit={handleAddLesson} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
               <input type="text" placeholder="عنوان الدرس" required value={newLesson.title} onChange={e => setNewLesson({...newLesson, title: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <select value={newLesson.type} onChange={e => setNewLesson({...newLesson, type: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff' }}>
                     <option value="VIDEO">فيديو كورس</option>
                     <option value="3D">محاكاة ثلاثية الأبعاد</option>
                     <option value="LAB">مختبر افتراضي</option>
                     <option value="QUIZ">اختبار</option>
                     <option value="TEXT">مقال / نص</option>
                  </select>
                  <input type="number" placeholder="المدة (دقائق)" value={newLesson.duration} onChange={e => setNewLesson({...newLesson, duration: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
               </div>
               <input type="text" placeholder="رابط المحتوى (URL)" value={newLesson.contentUrl} onChange={e => setNewLesson({...newLesson, contentUrl: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
               <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={() => setShowLessonModal(false)} className="btn btn-ghost" style={{ flex: 1 }}>إلغاء</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>إضافة الدرس</button>
               </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
