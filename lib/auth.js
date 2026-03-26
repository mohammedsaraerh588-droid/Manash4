import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

const PRODUCTION_INSTRUCTOR_EMAIL = process.env.INSTRUCTOR_EMAIL || 'instructor@medlearn.com';

export const ROLES = {
  STUDENT: "STUDENT",
  INSTRUCTOR: "INSTRUCTOR",
  ADMIN: "ADMIN",
};

export const ROLE_PERMISSIONS = {
  [ROLES.STUDENT]: ["read:courses", "enroll:courses", "take:quizzes", "view:progress"],
  [ROLES.INSTRUCTOR]: [
    "read:courses", 
    "create:courses", 
    "edit:courses", 
    "delete:courses",
    "create:modules",
    "edit:modules",
    "create:lessons",
    "edit:lessons",
    "view:students",
    "view:analytics",
  ],
  [ROLES.ADMIN]: [
    "read:courses",
    "create:courses",
    "edit:courses",
    "delete:courses",
    "manage:users",
    "manage:roles",
    "view:analytics",
    "view:all:progress",
  ],
};

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "email@example.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            throw new Error("Email and password are required");
          }

          const user = await prisma.user.findUnique({
            where: { email: credentials.email }
          });

          if (!user || !user.passwordHash) {
            throw new Error("Invalid email or password");
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.passwordHash
          );

          if (!isPasswordValid) {
            throw new Error("Invalid email or password");
          }

          let role = user.role;
          
          if (credentials.email.toLowerCase() === PRODUCTION_INSTRUCTOR_EMAIL.toLowerCase()) {
            role = 'INSTRUCTOR';
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: role,
            image: user.avatar,
          };
        } catch (error) {
          console.error("Authorization error:", error);
          throw error;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.image = user.image;
      }
      
      if (trigger === "update" && session) {
        token.name = session.name;
        token.image = session.image;
      }
      
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.image = token.image;
      }
      return session;
    }
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
    newUser: "/auth/register"
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
};

export function checkRole(session, allowedRoles) {
  if (!session || !session.user || !session.user.role) {
    return false;
  }
  
  if (typeof allowedRoles === 'string') {
    return session.user.role === allowedRoles;
  }
  
  return allowedRoles.includes(session.user.role);
}

export function requireAuth(session, roles = null) {
  if (!session) {
    return { authorized: false, error: "Authentication required" };
  }
  
  if (roles) {
    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    if (!allowedRoles.includes(session.user.role)) {
      return { authorized: false, error: "Insufficient permissions" };
    }
  }
  
  return { authorized: true };
}

export function hasRole(userRole, requiredRole) {
  if (!userRole || !requiredRole) return false;
  
  const roleHierarchy = {
    [ROLES.ADMIN]: 3,
    [ROLES.INSTRUCTOR]: 2,
    [ROLES.STUDENT]: 1,
  };
  
  return (roleHierarchy[userRole] || 0) >= (roleHierarchy[requiredRole] || 0);
}

export function hasPermission(userRole, permission) {
  if (!userRole || !permission) return false;
  
  const permissions = ROLE_PERMISSIONS[userRole] || [];
  return permissions.includes(permission);
}

export function isInstructor(userRole) {
  return userRole === ROLES.INSTRUCTOR || userRole === ROLES.ADMIN;
}

export function isAdmin(userRole) {
  return userRole === ROLES.ADMIN;
}

export function canAccessCourse(session, courseOwnerId) {
  if (!session || !session.user) return false;
  if (session.user.role === ROLES.ADMIN) return true;
  if (session.user.role === ROLES.INSTRUCTOR && session.user.id === courseOwnerId) return true;
  return false;
}
