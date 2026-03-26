import { hasRole, hasPermission, isInstructor, isAdmin, ROLES, checkRole, requireAuth } from '@/lib/auth';

describe('Authentication Module', () => {
  describe('hasRole', () => {
    it('should return true when user has the exact role', () => {
      expect(hasRole(ROLES.STUDENT, ROLES.STUDENT)).toBe(true);
      expect(hasRole(ROLES.INSTRUCTOR, ROLES.INSTRUCTOR)).toBe(true);
      expect(hasRole(ROLES.ADMIN, ROLES.ADMIN)).toBe(true);
    });

    it('should return true when user has higher role', () => {
      expect(hasRole(ROLES.ADMIN, ROLES.STUDENT)).toBe(true);
      expect(hasRole(ROLES.ADMIN, ROLES.INSTRUCTOR)).toBe(true);
      expect(hasRole(ROLES.INSTRUCTOR, ROLES.STUDENT)).toBe(true);
    });

    it('should return false when user has lower role', () => {
      expect(hasRole(ROLES.STUDENT, ROLES.ADMIN)).toBe(false);
      expect(hasRole(ROLES.STUDENT, ROLES.INSTRUCTOR)).toBe(false);
      expect(hasRole(ROLES.INSTRUCTOR, ROLES.ADMIN)).toBe(false);
    });

    it('should return false for invalid roles', () => {
      expect(hasRole(null, ROLES.STUDENT)).toBe(false);
      expect(hasRole(ROLES.STUDENT, null)).toBe(false);
      expect(hasRole(undefined, ROLES.STUDENT)).toBe(false);
    });
  });

  describe('hasPermission', () => {
    it('should return true for student permissions', () => {
      expect(hasPermission(ROLES.STUDENT, 'read:courses')).toBe(true);
      expect(hasPermission(ROLES.STUDENT, 'enroll:courses')).toBe(true);
    });

    it('should return true for instructor permissions', () => {
      expect(hasPermission(ROLES.INSTRUCTOR, 'create:courses')).toBe(true);
      expect(hasPermission(ROLES.INSTRUCTOR, 'edit:courses')).toBe(true);
    });

    it('should return true for admin permissions', () => {
      expect(hasPermission(ROLES.ADMIN, 'manage:users')).toBe(true);
      expect(hasPermission(ROLES.ADMIN, 'manage:roles')).toBe(true);
    });

    it('should return false for invalid permissions', () => {
      expect(hasPermission(null, 'read:courses')).toBe(false);
      expect(hasPermission(ROLES.STUDENT, 'manage:users')).toBe(false);
    });
  });

  describe('isInstructor', () => {
    it('should return true for INSTRUCTOR role', () => {
      expect(isInstructor(ROLES.INSTRUCTOR)).toBe(true);
    });

    it('should return true for ADMIN role', () => {
      expect(isInstructor(ROLES.ADMIN)).toBe(true);
    });

    it('should return false for STUDENT role', () => {
      expect(isInstructor(ROLES.STUDENT)).toBe(false);
    });
  });

  describe('isAdmin', () => {
    it('should return true only for ADMIN role', () => {
      expect(isAdmin(ROLES.ADMIN)).toBe(true);
      expect(isAdmin(ROLES.INSTRUCTOR)).toBe(false);
      expect(isAdmin(ROLES.STUDENT)).toBe(false);
    });
  });

  describe('checkRole', () => {
    it('should check single role correctly', () => {
      const session = { user: { role: ROLES.STUDENT } };
      expect(checkRole(session, ROLES.STUDENT)).toBe(true);
      expect(checkRole(session, ROLES.ADMIN)).toBe(false);
    });

    it('should check multiple roles correctly', () => {
      const session = { user: { role: ROLES.INSTRUCTOR } };
      expect(checkRole(session, [ROLES.INSTRUCTOR, ROLES.ADMIN])).toBe(true);
      expect(checkRole(session, [ROLES.STUDENT])).toBe(false);
    });

    it('should return false for invalid session', () => {
      expect(checkRole(null, ROLES.STUDENT)).toBe(false);
      expect(checkRole({}, ROLES.STUDENT)).toBe(false);
    });
  });

  describe('requireAuth', () => {
    it('should return authorized when session and roles match', () => {
      const session = { user: { role: ROLES.STUDENT } };
      const result = requireAuth(session, ROLES.STUDENT);
      expect(result.authorized).toBe(true);
    });

    it('should return unauthorized when no session', () => {
      const result = requireAuth(null, ROLES.STUDENT);
      expect(result.authorized).toBe(false);
      expect(result.error).toBe('Authentication required');
    });

    it('should return unauthorized when role does not match', () => {
      const session = { user: { role: ROLES.STUDENT } };
      const result = requireAuth(session, ROLES.ADMIN);
      expect(result.authorized).toBe(false);
      expect(result.error).toBe('Insufficient permissions');
    });

    it('should return authorized when no role requirement', () => {
      const session = { user: { role: ROLES.STUDENT } };
      const result = requireAuth(session);
      expect(result.authorized).toBe(true);
    });
  });
});
