import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy - Manash',
  description: 'Privacy Policy for Manash Medical Learning Platform',
};

export default function PrivacyPolicy() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>
        سياسة الخصوصية
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>
        آخر تحديث: {new Date().toLocaleDateString('ar-SA')}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', lineHeight: 1.8 }}>
        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            1. مقدمة
          </h2>
          <p>
            نحن في منصة مناش نقدر خصوصيتك ونلتزم بحماية بياناتك الشخصية. 
            توضح هذه السياسة كيفية جمع واستخدام وحماية معلوماتك.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            2. المعلومات التي نجمعها
          </h2>
          <ul style={{ paddingRight: '20px' }}>
            <li>معلومات الحساب: الاسم، البريد الإلكتروني، رقم الهاتف</li>
            <li>معلومات الدفع: بيانات الدفع المشفرة</li>
            <li>بيانات التعلم: تقدمك في الدورات والدروس</li>
            <li>معلومات الجهاز: نوع المتصفح، عنوان IP</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            3. كيف نستخدم معلوماتك
          </h2>
          <ul style={{ paddingRight: '20px' }}>
            <li>تقديم خدماتنا التعليمية</li>
            <li>تخصيص تجربتك على المنصة</li>
            <li>معالجة المدفوعات</li>
            <li>إرسال تحديثات وإشعارات</li>
            <li>تحسين خدماتنا</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            4. مشاركة البيانات
          </h2>
          <p>
            لا نبيع بياناتك الشخصية. قد نشارك المعلومات مع:
          </p>
          <ul style={{ paddingRight: '20px', marginTop: '8px' }}>
            <li>مزودي الدفع لمعالجة المدفوعات</li>
            <li>شركاء الاستضافة والتخزين</li>
            <li>الجهات القانونية عند الضرورة</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            5. ملفات تعريف الارتباط (Cookies)
          </h2>
          <p>
            نستخدم ملفات تعريف الارتباط لتحسين تجربتك. يمكنك التحكم في ملفات تعريف الارتباط 
            من خلال إعدادات متصفحك.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            6. أمان البيانات
          </h2>
          <p>
            نستخدم تقنيات أمان متقدمة لحماية بياناتك، بما في ذلك التشفير وتخزين آمن للبيانات. 
            لكن لا يمكن ضمان أمان 100% لأي نظام.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            7. حقوقك
          </h2>
          <p>لديك الحق في:</p>
          <ul style={{ paddingRight: '20px', marginTop: '8px' }}>
            <li>الوصول إلى بياناتك الشخصية</li>
            <li>تصحيح البيانات غير الدقيقة</li>
            <li>طلب حذف بياناتك</li>
            <li>تصدير بياناتك</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            8. الاحتفاظ بالبيانات
          </h2>
          <p>
            نحتفظ ببياناتك طالما حسابك نشط أو حسب الحاجة لتقديم الخدمات. 
            يمكنك طلب حذف حسابك وبياناتك في أي وقت.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            9. الأطفال
          </h2>
          <p>
            خدماتنا غير موجهة للأطفال دون سن 13 عامًا. لا نجمع عن قصد معلومات من أطفال.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            10. التغييرات
          </h2>
          <p>
            قد نحدث هذه السياسة من وقت لآخر. سنخطرك بأي تغييرات جوهرية عبر البريد الإلكتروني 
            أو إشعار على المنصة.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            11. الاتصال بنا
          </h2>
          <p>
            إذا كانت لديك أسئلة حول هذه السياسة، يرجى التواصل معنا على{' '}
            <a href="mailto:privacy@manash.ly" style={{ color: 'var(--color-primary)' }}>
              privacy@manash.ly
            </a>
          </p>
        </section>
      </div>

      <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid var(--color-border)' }}>
        <Link href="/" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
          ← العودة للرئيسية
        </Link>
      </div>
    </div>
  );
}
