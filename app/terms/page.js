import Link from 'next/link';

export const metadata = {
  title: 'Terms of Service - Manash',
  description: 'Terms of Service for Manash Medical Learning Platform',
};

export default function TermsOfService() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>
        شروط الخدمة
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>
        آخر تحديث: {new Date().toLocaleDateString('ar-SA')}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', lineHeight: 1.8 }}>
        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            1. القبول
          </h2>
          <p>
            باستخدام منصة مناش الطبية، فأنت توافق على الالتزام بهذه الشروط والأحكام. 
            إذا كنت لا توافق على أي جزء من هذه الشروط، فلا يجوز لك استخدام خدماتنا.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            2. الخدمات
          </h2>
          <p>
            مناش هي منصة تعليمية طبية توفر دورات تدريبية تفاعلية، تشمل:
          </p>
          <ul style={{ paddingRight: '20px', marginTop: '8px' }}>
            <li>فيديوهات تعليمية عالية الجودة</li>
            <li>نماذج ثلاثية الأبعاد تفاعلية</li>
            <li>اختبارات وتقييمات</li>
            <li>محاكاة طبية</li>
            <li>شهادات إتمام курс</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            3. حسابات المستخدمين
          </h2>
          <p>
            أنت مسؤول عن الحفاظ على سرية حسابك وكلمة المرور. 
            أنت توافق على تحمل المسؤولية الكاملة عن جميع الأنشطة التي تحدث تحت حسابك.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            4. المدفوعات والاستردادات
          </h2>
          <p>
            بعض الدورات مدفوعة الثمن.Payments are processed securely through our payment partners. 
            يمكنك طلب استرداد المبلغ خلال 14 يومًا من تاريخ الشراء إذا لم تكن راضيًا عن المحتوى.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            5. حقوق الملكية الفكرية
          </h2>
          <p>
            جميع المحتويات على المنصة بما فيها الفيديوهات والنماذج ثلاثية الأبعاد والاختبارات 
            محمية بحقوق الملكية الفكرية ولا يجوز نسخها أو توزيعها دون إذن مسبق.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            6. إخلاء المسؤولية
          </h2>
          <p>
            المنصة التعليمية هي لأغراض التعلم فقط. لا نتحمل مسؤولية أي قرارات طبية 
            تتخذها بناءً على المحتوى التعليمي. استشر دائمًا متخصصين مؤهلين.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            7. إنهاء الخدمة
          </h2>
          <p>
            نحتفظ بالحق في إنهاء حسابك أو الوصول إلى الخدمة في أي وقت دون سابق إنذار 
            إذا违反了 الشروط.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            8. الاتصال بنا
          </h2>
          <p>
            إذا كانت لديك أسئلة حول هذه الشروط، يرجى التواصل معنا على{' '}
            <a href="mailto:support@manash.ly" style={{ color: 'var(--color-primary)' }}>
              support@manash.ly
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
