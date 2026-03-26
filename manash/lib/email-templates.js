export const EmailTemplates = {
  ACCOUNT_VERIFICATION: 'account_verification',
  PASSWORD_RESET: 'password_reset',
  WELCOME: 'welcome',
  COURSE_ENROLLMENT: 'course_enrollment',
  COURSE_COMPLETION: 'course_completion',
  CERTIFICATE_READY: 'certificate_ready',
};

const emailTemplates = {
  [EmailTemplates.ACCOUNT_VERIFICATION]: {
    subject: 'التحقق من البريد الإلكتروني - مناش',
    getHtml: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #0284c7;">🏥 مرحباً بك في مناش</h1>
        <p>شكراً لتسجيلك في منصة التعلم الطبي الأولى في ليبيا.</p>
        <p>يرجى النقر على الرابط أدناه للتحقق من بريدك الإلكتروني:</p>
        <a href="${data.verificationUrl}" style="background: #0284c7; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block; margin: 16px 0;">التحقق من البريد الإلكتروني</a>
        <p style="color: #64748b; margin-top: 20px;">إذا لم تقم بإنشاء حساب، يرجى تجاهل هذا البريد الإلكتروني.</p>
      </div>
    `,
  },

  [EmailTemplates.WELCOME]: {
    subject: 'مرحباً بك في مناش - ابدأ رحلتك التعليمية',
    getHtml: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #0284c7;">🎉 مرحباً بك يا ${data.userName}!</h1>
        <p>أهلاً بك في منصة مناش للتعلم الطبي.</p>
        
        <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin: 20px 0;">
          <h3 style="margin-top: 0;">🚀 خطواتك الأولى:</h3>
          <ol style="line-height: 2;">
            <li>تصفح الدورات المتاحة</li>
            <li>سجل في دورة تناسب اهتمامك</li>
            <li>ابدأ التعلم ومشاهدة الفيديوهات</li>
            <li>أتمم الاختبارات للحصول على الشهادة</li>
          </ol>
        </div>
        
        <a href="${data.dashboardUrl}" style="background: #0284c7; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; display: inline-block; margin: 16px 0;">ابدأ التعلم الآن</a>
        
        <p style="color: #64748b; margin-top: 20px;">
          إذا كان لديك أي أسئلة، لا تتردد في التواصل معنا.
        </p>
      </div>
    `,
  },

  [EmailTemplates.PASSWORD_RESET]: {
    subject: 'إعادة تعيين كلمة المرور - MedLearn',
    getHtml: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #0284c7;">إعادة تعيين كلمة المرور</h1>
        <p>طلب إعادة تعيين كلمة المرور. انقر على الرابط أدناه:</p>
        <a href="${data.resetUrl}" style="background: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">إعادة تعيين كلمة المرور</a>
        <p style="color: #64748b; margin-top: 20px;">سينتهي صلاحية هذا الرابط خلال ساعة واحدة.</p>
      </div>
    `,
  },

  [EmailTemplates.COURSE_ENROLLMENT]: {
    subject: 'تم التسجيل في الدورة - MedLearn',
    getHtml: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #0284c7;">تم التسجيل في الدورة!</h1>
        <p>مرحباً ${data.userName},</p>
        <p>تم تسجيلك بنجاح في دورة: <strong>${data.courseName}</strong></p>
        <p>يمكنك الآن البدء في التعلم من خلال الرابط أدناه:</p>
        <a href="${data.courseUrl}" style="background: #0284c7; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">بدء التعلم</a>
      </div>
    `,
  },

  [EmailTemplates.COURSE_COMPLETION]: {
    subject: 'تهانينا! إتمام الدورة - MedLearn',
    getHtml: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #22c55e;">تهانينا!</h1>
        <p>مرحباً ${data.userName},</p>
        <p>لقد أتممت دورة: <strong>${data.courseName}</strong></p>
        <p>نسبة الإتمام: ${data.progressPercentage}%</p>
        <p>ستتمكن من تحميل شهادتك قريباً!</p>
      </div>
    `,
  },

  [EmailTemplates.CERTIFICATE_READY]: {
    subject: 'شهادتك جاهزة - MedLearn',
    getHtml: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #22c55e;">شهادتك جاهزة!</h1>
        <p>مرحباً ${data.userName},</p>
        <p>تهانينا على إتمام دورة: <strong>${data.courseName}</strong></p>
        <p>شهادتك الآن جاهزة للتحميل:</p>
        <a href="${data.certificateUrl}" style="background: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">تحميل الشهادة</a>
      </div>
    `,
  },
};

export function getEmailTemplate(type, data) {
  const template = emailTemplates[type];
  if (!template) {
    throw new Error(`Unknown email template type: ${type}`);
  }
  return {
    subject: template.subject,
    html: template.getHtml(data),
  };
}

export async function sendEmail(to, type, data) {
  console.log(`[EMAIL] Sending ${type} to ${to}`);
  
  const { subject, html } = getEmailTemplate(type, data);
  
  console.log(`[EMAIL] Subject: ${subject}`);
  
  return { success: true, messageId: `msg_${Date.now()}` };
}
