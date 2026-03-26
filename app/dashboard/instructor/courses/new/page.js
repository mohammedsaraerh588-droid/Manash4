'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

const DISCIPLINES = [
  'Medicine',
  'Nursing',
  'Pharmacy',
  'Dentistry',
  'Physical Therapy',
  'Medical Laboratory',
  'Public Health',
  'Other'
];

const LEVELS = [
  { value: 'Beginner', label: 'مبتدئ' },
  { value: 'Intermediate', label: 'متوسط' },
  { value: 'Advanced', label: 'متقدم' }
];

export default function CreateCoursePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    discipline: '',
    level: 'Beginner',
    price: 0,
    thumbnail: null
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);

  if (status === 'loading') {
    return (
      <div style={{ 
        minHeight: '60vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        جاري التحميل...
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div style={{ 
        minHeight: '60vh', 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center',
        gap: '16px'
      }}>
        <div style={{ fontSize: '4rem' }}>🔒</div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>غير مصرح لك</h2>
        <p style={{ color: 'var(--color-text-muted)' }}>يجب تسجيل الدخول كمدرس للوصول لهذه الصفحة</p>
        <Link href="/auth/login" className="btn btn-primary" style={{ padding: '12px 32px' }}>
          تسجيل الدخول
        </Link>
      </div>
    );
  }

  if (session?.user?.role !== 'INSTRUCTOR' && session?.user?.role !== 'ADMIN') {
    return (
      <div style={{ 
        minHeight: '60vh', 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center',
        gap: '16px'
      }}>
        <div style={{ fontSize: '4rem' }}>🚫</div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>وصول مرفوض</h2>
        <p style={{ color: 'var(--color-text-muted)' }}>هذه الصفحة للمدرسين فقط</p>
        <Link href="/dashboard" className="btn btn-primary" style={{ padding: '12px 32px' }}>
          العودة للوحة التحكم
        </Link>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, thumbnail: file }));
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError('يرجى إدخال عنوان الدورة');
      return;
    }
    
    if (!formData.description.trim()) {
      setError('يرجى إدخال وصف الدورة');
      return;
    }
    
    if (!formData.discipline) {
      setError('يرجى اختيار التخصص');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('discipline', formData.discipline);
      submitData.append('level', formData.level);
      submitData.append('price', formData.price);
      
      if (formData.thumbnail) {
        submitData.append('thumbnail', formData.thumbnail);
      }

      const res = await fetch('/api/courses', {
        method: 'POST',
        body: submitData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'فشل في إنشاء الدورة');
      }

      setSuccess(true);
      
      setTimeout(() => {
        router.push(`/dashboard/instructor/courses/${data.id}`);
      }, 1500);
      
    } catch (err) {
      setError(err.message || 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ 
        minHeight: '60vh', 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center',
        gap: '16px'
      }}>
        <div style={{ fontSize: '4rem' }}>✅</div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-success)' }}>
          تم إنشاء الدورة بنجاح!
        </h2>
        <p style={{ color: 'var(--color-text-muted)' }}>جاري التوجيه...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <Link 
          href="/dashboard/instructor" 
          style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            color: 'var(--color-primary)', 
            textDecoration: 'none',
            marginBottom: '16px'
          }}
        >
          ← العودة للوحة التحكم
        </Link>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>
          إنشاء دورة جديدة
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }}>
          أضف دورة جديدة لطلابك
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div style={{ 
          background: 'var(--color-bg-surface)', 
          borderRadius: '16px', 
          padding: '32px',
          border: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}>
          
          {/* Thumbnail Preview */}
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>
              صورة الغلاف
            </label>
            <div style={{ 
              width: '100%', 
              height: '200px', 
              border: '2px dashed var(--color-border)', 
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              overflow: 'hidden',
              background: thumbnailPreview ? `url(${thumbnailPreview}) center/cover` : 'var(--color-bg-secondary)'
            }}
            onClick={() => document.getElementById('thumbnail-input').click()}
            >
              {thumbnailPreview ? null : (
                <div style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📷</div>
                  <div>اضغط لرفع صورة</div>
                </div>
              )}
              <input 
                id="thumbnail-input"
                type="file" 
                accept="image/*"
                onChange={handleThumbnailChange}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>
              عنوان الدورة <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="أدخل عنوان الدورة"
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                background: 'var(--color-bg-page)',
                fontSize: '1rem',
                outline: 'none'
              }}
            />
          </div>

          {/* Description */}
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>
              وصف الدورة <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="اكتب وصفاً تفصيلياً للدورة..."
              rows={5}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                background: 'var(--color-bg-page)',
                fontSize: '1rem',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
            />
          </div>

          {/* Discipline & Level */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>
                التخصص <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <select
                name="discipline"
                value={formData.discipline}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-bg-page)',
                  fontSize: '1rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="">اختر التخصص</option>
                {DISCIPLINES.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>
                المستوى
              </label>
              <select
                name="level"
                value={formData.level}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-bg-page)',
                  fontSize: '1rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {LEVELS.map(l => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Price */}
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>
              السعر (د.ل)
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="0"
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                background: 'var(--color-bg-page)',
                fontSize: '1rem',
                outline: 'none'
              }}
            />
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              أدخل 0 أو اتركه فارغاً للدورات المجانية
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div style={{
              padding: '12px 16px',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              borderRadius: '8px',
              fontSize: '0.9rem',
              fontWeight: 600
            }}>
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '16px',
              fontSize: '1.1rem',
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'جاري الإنشاء...' : 'إنشاء الدورة'}
          </button>
        </div>
      </form>
    </div>
  );
}
