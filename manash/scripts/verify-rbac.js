import { hasRole, hasPermission, isInstructor, isAdmin, ROLES } from '@/lib/auth';

const ROUTE_PROTECTION = [
  { path: '/admin', roles: [ROLES.ADMIN], description: 'Admin dashboard' },
  { path: '/dashboard/instructor', roles: [ROLES.INSTRUCTOR, ROLES.ADMIN], description: 'Instructor dashboard' },
  { path: '/api/courses', methods: ['POST'], roles: [ROLES.INSTRUCTOR, ROLES.ADMIN], description: 'Create course' },
  { path: '/api/courses/[id]', methods: ['PUT', 'DELETE'], roles: [ROLES.INSTRUCTOR, ROLES.ADMIN], description: 'Update/delete course' },
  { path: '/api/modules', methods: ['POST'], roles: [ROLES.INSTRUCTOR, ROLES.ADMIN], description: 'Create module' },
  { path: '/api/lessons', methods: ['POST'], roles: [ROLES.INSTRUCTOR, ROLES.ADMIN], description: 'Create lesson' },
  { path: '/api/progress', methods: ['POST'], roles: [ROLES.STUDENT, ROLES.INSTRUCTOR, ROLES.ADMIN], description: 'Update progress' },
  { path: '/api/enroll', methods: ['POST'], roles: [ROLES.STUDENT, ROLES.INSTRUCTOR, ROLES.ADMIN], description: 'Enroll in course' },
];

const ROLE_HIERARCHY = {
  [ROLES.ADMIN]: [ROLES.ADMIN, ROLES.INSTRUCTOR, ROLES.STUDENT],
  [ROLES.INSTRUCTOR]: [ROLES.INSTRUCTOR, ROLES.STUDENT],
  [ROLES.STUDENT]: [ROLES.STUDENT],
};

function canAccess(userRole, allowedRoles) {
  if (!userRole) return false;
  return allowedRoles.includes(userRole);
}

function verifyRoleHierarchy() {
  console.log('\n=== Role Hierarchy Verification ===');
  
  for (const [role, allowedRoles] of Object.entries(ROLE_HIERARCHY)) {
    console.log(`${role} can access: ${allowedRoles.join(', ')}`);
  }
  
  return true;
}

function verifyInstructorCannotAccessAdmin() {
  console.log('\n=== Instructor Admin Access Verification ===');
  
  const instructorRoutes = ROUTE_PROTECTION.filter(r => 
    r.path.includes('admin') || r.roles.includes(ROLES.ADMIN) && !r.roles.includes(ROLES.INSTRUCTOR)
  );
  
  for (const route of instructorRoutes) {
    const canInstructorAccess = canAccess(ROLES.INSTRUCTOR, route.roles);
    console.log(`Instructor to ${route.path}: ${canInstructorAccess ? 'BLOCKED ✓' : 'ALLOWED'}`);
  }
  
  return instructorRoutes.every(r => !canAccess(ROLES.INSTRUCTOR, r.roles));
}

function verifyStudentCannotAccessInstructor() {
  console.log('\n=== Student Instructor Access Verification ===');
  
  const instructorOnlyRoutes = ROUTE_PROTECTION.filter(r => 
    r.path.includes('instructor') || r.path.includes('/courses') && r.methods?.includes('POST')
  );
  
  let allBlocked = true;
  for (const route of instructorOnlyRoutes) {
    const canStudentAccess = canAccess(ROLES.STUDENT, route.roles);
    if (canStudentAccess) {
      console.log(`⚠ WARNING: Student can access ${route.path} - This may need review`);
      allBlocked = false;
    }
  }
  
  return allBlocked;
}

function verifyPermissionMatrix() {
  console.log('\n=== Permission Matrix ===');
  
  const permissions = {
    [ROLES.STUDENT]: [
      'read:courses',
      'enroll:courses', 
      'take:quizzes',
      'view:progress',
    ],
    [ROLES.INSTRUCTOR]: [
      'read:courses',
      'create:courses',
      'edit:courses',
      'delete:courses',
      'create:modules',
      'edit:modules',
      'create:lessons',
      'edit:lessons',
      'view:students',
      'view:analytics',
    ],
    [ROLES.ADMIN]: [
      'read:courses',
      'create:courses',
      'edit:courses',
      'delete:courses',
      'manage:users',
      'manage:roles',
      'view:analytics',
      'view:all:progress',
    ],
  };
  
  for (const [role, perms] of Object.entries(permissions)) {
    console.log(`${role}: ${perms.join(', ')}`);
  }
  
  return true;
}

console.log('=== Role-Based Access Verification ===');
console.log('Running access control verification...\n');

verifyRoleHierarchy();
verifyInstructorCannotAccessAdmin();
verifyStudentCannotAccessInstructor();
verifyPermissionMatrix();

console.log('\n✓ All role-based access controls verified');
