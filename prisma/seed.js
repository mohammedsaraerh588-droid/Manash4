const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  console.log('Clearing existing data...');
  await prisma.progress.deleteMany();
  await prisma.quizResult.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  const adminPassword = await bcrypt.hash('admin123', 10);
  const instructorPassword = await bcrypt.hash('instructor123', 10);
  const studentPassword = await bcrypt.hash('student123', 10);

  console.log('Creating users...\n');

  // Create Admin
  const admin = await prisma.user.create({
    data: {
      name: 'System Administrator',
      email: 'admin@manash.ly',
      passwordHash: adminPassword,
      role: 'ADMIN',
      avatar: '🔧'
    }
  });
  console.log('✓ Admin account created');

  // Create Instructor
  const instructor = await prisma.user.create({
    data: {
      name: 'د. أحمد محمد الشيخ',
      email: 'instructor@manash.ly',
      passwordHash: instructorPassword,
      role: 'INSTRUCTOR',
      avatar: '👨‍⚕️'
    }
  });
  console.log('✓ Instructor account created');

  // Create Test Students
  const students = await prisma.user.createMany({
    data: [
      { name: 'محمد علي', email: 'student1@manash.ly', passwordHash: studentPassword, role: 'STUDENT', avatar: '👨‍🎓' },
      { name: 'فاطمة عمر', email: 'student2@manash.ly', passwordHash: studentPassword, role: 'STUDENT', avatar: '👩‍🎓' },
      { name: 'عمر خالد', email: 'student3@manash.ly', passwordHash: studentPassword, role: 'STUDENT', avatar: '👨‍🎓' },
    ]
  });
  console.log('✓ Student accounts created');

  const studentUsers = await prisma.user.findMany({
    where: { role: 'STUDENT' }
  });

  console.log('\n📚 Creating sample courses...\n');

  // Course 1: Basic Anatomy
  const course1 = await prisma.course.create({
    data: {
      title: 'أساسيات التشريح البشري',
      description: 'دورة شاملة لتعلم التشريح البشري الأساسي، تتضمن نماذج ثلاثية الأبعاد تفاعلية ودروس فيديو عالية الجودة.',
      discipline: 'الطب البشري',
      level: 'مبتدئ',
      price: 0,
      instructorId: instructor.id,
      thumbnail: 'https://example.com/anatomy.jpg'
    }
  });
  console.log('✓ Course 1: أساسيات التشريح البشري (Free)');

  // Course 2: Cardiology
  const course2 = await prisma.course.create({
    data: {
      title: 'أمراض القلب والتداخلات الطبية',
      description: 'تعلم تخطيط القلب الكهربائي وتشخيص和治疗 امراض القلب الحديثة.',
      discipline: 'أمراض القلب',
      level: 'متقدم',
      price: 199,
      instructorId: instructor.id
    }
  });
  console.log('✓ Course 2: أمراض القلب');

  // Course 3: Nursing
  const course3 = await prisma.course.create({
    data: {
      title: 'التمريض الطبي المتقدم',
      description: 'برنامج تدريبي شامل للممرضين يتضمن مهارات الإسعافات الأولية والرعاية المركزة.',
      discipline: 'التمريض',
      level: 'متوسط',
      price: 149,
      instructorId: instructor.id
    }
  });
  console.log('✓ Course 3: التمريض الطبي');

  // Create Modules and Lessons for Course 1
  console.log('\n📖 Creating modules and lessons...\n');

  // Module 1: Introduction
  const module1 = await prisma.module.create({
    data: {
      title: 'مقدمة في التشريح',
      order: 1,
      courseId: course1.id
    }
  });

  await prisma.lesson.createMany({
    data: [
      { title: 'مقدمة في anatomy', type: 'VIDEO', duration: 30, order: 1, moduleId: module1.id, contentUrl: 'https://example.com/video1' },
      { title: 'نظام الهيكل العظمي', type: '3D', duration: 45, order: 2, moduleId: module1.id },
      { title: 'اختبار المعرفة الأولى', type: 'QUIZ', duration: 15, order: 3, moduleId: module1.id },
      { title: 'أنسجة الجسم البشرية', type: 'TEXT', duration: 20, order: 4, moduleId: module1.id }
    ]
  });
  console.log('✓ Module 1: مقدمة في التشريح (4 lessons)');

  // Module 2: Cardiovascular
  const module2 = await prisma.module.create({
    data: {
      title: 'الجهاز الدوري والقلب',
      order: 2,
      courseId: course1.id
    }
  });

  await prisma.lesson.createMany({
    data: [
      { title: 'تشريح القلب', type: 'VIDEO', duration: 35, order: 1, moduleId: module2.id },
      { title: 'نموذج القلب ثلاثي الأبعاد', type: '3D', duration: 40, order: 2, moduleId: module2.id },
      { title: 'الأوعية الدموية', type: 'VIDEO', duration: 25, order: 3, moduleId: module2.id },
      { title: 'اختبار الجهاز الدوري', type: 'QUIZ', duration: 20, order: 4, moduleId: module2.id }
    ]
  });
  console.log('✓ Module 2: الجهاز الدوري (4 lessons)');

  // Module 3: Nervous System
  const module3 = await prisma.module.create({
    data: {
      title: 'الجهاز العصبي',
      order: 3,
      courseId: course1.id
    }
  });

  await prisma.lesson.createMany({
    data: [
      { title: 'الجهاز العصبي المركزي', type: 'VIDEO', duration: 40, order: 1, moduleId: module3.id },
      { title: 'نموذج الدماغ التفاعلي', type: '3D', duration: 50, order: 2, moduleId: module3.id },
      { title: 'الاختبار النهائي للدورة', type: 'QUIZ', duration: 30, order: 3, moduleId: module3.id }
    ]
  });
  console.log('✓ Module 3: الجهاز العصبي (3 lessons)');

  // Create Modules for Course 2
  const course2Module1 = await prisma.module.create({
    data: {
      title: 'أساسيات تخطيط القلب',
      order: 1,
      courseId: course2.id
    }
  });

  await prisma.lesson.createMany({
    data: [
      { title: 'مقدمة في ECG', type: 'VIDEO', duration: 45, order: 1, moduleId: course2Module1.id },
      { title: 'قراءة تخطيط القلب', type: '3D', duration: 60, order: 2, moduleId: course2Module1.id },
      { title: 'اضطرابات النظم القلبية', type: 'VIDEO', duration: 50, order: 3, moduleId: course2Module1.id }
    ]
  });
  console.log('✓ Course 2 Modules created');

  // Enroll students in courses
  console.log('\n👥 Enrolling students...\n');

  for (const student of studentUsers) {
    await prisma.enrollment.create({
      data: { userId: student.id, courseId: course1.id }
    });
    console.log(`✓ Enrolled ${student.email} in أساسيات التشريح`);

    // Add some progress
    const lessons = await prisma.lesson.findMany({
      where: { module: { courseId: course1.id } },
      take: 3
    });

    for (const lesson of lessons) {
      await prisma.progress.create({
        data: {
          userId: student.id,
          lessonId: lesson.id,
          completed: true
        }
      });
    }
    console.log(`✓ Added progress for ${student.email}`);
  }

  // Enroll first student in course 2
  if (studentUsers.length > 0) {
    await prisma.enrollment.create({
      data: { userId: studentUsers[0].id, courseId: course2.id }
    });
    console.log(`✓ Enrolled ${studentUsers[0].email} in أمراض القلب`);
  }

  console.log('\n' + '='.repeat(50));
  console.log('🎉 Seeding completed successfully!');
  console.log('='.repeat(50));
  console.log('\n📋 Test Accounts:');
  console.log('─'.repeat(40));
  console.log('Admin:   admin@manash.ly   / admin123');
  console.log('Instructor: instructor@manash.ly / instructor123');
  console.log('Student: student1@manash.ly  / student123');
  console.log('Student: student2@manash.ly  / student123');
  console.log('─'.repeat(40));
  console.log('\n📚 Sample Courses:');
  console.log('─'.repeat(40));
  console.log('1. أساسيات التشريح البشري (Free)');
  console.log('2. أمراض القلب والتداخلات (199 LYD)');
  console.log('3. التمريض الطبي المتقدم (149 LYD)');
  console.log('═'.repeat(50));
}

main()
  .catch(e => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
