# Manash Medical Learning Platform - Technical Documentation

## System Architecture

### Overview
Manash is a comprehensive medical learning platform built with Next.js, Prisma, and SQLite. It provides course management, progress tracking, role-based access control, and interactive learning experiences.

### Technology Stack
- **Frontend**: Next.js 15, React 19, TailwindCSS
- **Backend**: Next.js API Routes, NextAuth.js
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js with JWT strategy
- **Validation**: Zod
- **Testing**: Jest, React Testing Library

### Project Structure
```
manash/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── auth/              # Authentication pages
│   ├── courses/           # Course pages
│   └── dashboard/         # User dashboards
├── lib/                   # Core libraries
│   ├── auth.js           # Authentication utilities
│   ├── cache.js          # Caching service
│   ├── logger.js         # Activity logging
│   ├── error-monitor.js  # Error tracking
│   ├── queue.js          # Background jobs
│   ├── validation.js     # Request validation
│   ├── email-templates.js # Email templates
│   └── security-headers.js # Security config
├── middleware/            # Next.js middleware
├── prisma/               # Database schema
├── scripts/              # Utility scripts
└── __tests__/            # Test files
```

## Database Schema

### Models

#### User
| Field | Type | Description |
|-------|------|-------------|
| id | String | Unique identifier (CUID) |
| name | String? | User's full name |
| email | String | Unique email address |
| passwordHash | String? | Bcrypt hashed password |
| role | String | STUDENT, INSTRUCTOR, ADMIN |
| avatar | String? | Profile image URL |
| createdAt | DateTime | Account creation timestamp |
| updatedAt | DateTime | Last update timestamp |

#### Course
| Field | Type | Description |
|-------|------|-------------|
| id | String | Unique identifier |
| title | String | Course title |
| description | String | Course description |
| discipline | String | Medical discipline |
| level | String | Beginner/Intermediate/Advanced |
| price | Float | Course price in LYD |
| thumbnail | String? | Cover image URL |
| instructorId | String | FK to User |
| createdAt | DateTime | Creation timestamp |

#### Module
| Field | Type | Description |
|-------|------|-------------|
| id | String | Unique identifier |
| title | String | Module title |
| order | Int | Display order |
| courseId | String | FK to Course |

#### Lesson
| Field | Type | Description |
|-------|------|-------------|
| id | String | Unique identifier |
| title | String | Lesson title |
| type | String | VIDEO, 3D, QUIZ, LAB, TEXT |
| contentUrl | String? | Content URL |
| duration | Int? | Duration in minutes |
| order | Int | Display order |
| moduleId | String | FK to Module |

#### Enrollment
| Field | Type | Description |
|-------|------|-------------|
| id | String | Unique identifier |
| userId | String | FK to User |
| courseId | String | FK to Course |
| enrolledAt | DateTime | Enrollment timestamp |

#### Progress
| Field | Type | Description |
|-------|------|-------------|
| id | String | Unique identifier |
| userId | String | FK to User |
| lessonId | String | FK to Lesson |
| completed | Boolean | Completion status |
| updatedAt | DateTime | Last update |

### Database Indexes
```prisma
@@index([email])
@@index([role])
@@index([title])
@@index([discipline])
@@index([instructorId])
@@index([userId])
@@index([courseId])
@@index([lessonId])
@@index([completed])
```

## API Endpoints

### Authentication
| Method | Endpoint | Description | Auth Required |
|-------|----------|-------------|---------------|
| POST | /api/auth | Login | No |
| POST | /api/register | Register | No |

### Courses
| Method | Endpoint | Description | Auth Required | Role |
|-------|----------|-------------|---------------|------|
| GET | /api/courses | List courses | No | - |
| GET | /api/courses?id={id} | Get course | No | - |
| POST | /api/courses | Create course | Yes | INSTRUCTOR/ADMIN |
| GET | /api/courses?mine=true | My courses | Yes | INSTRUCTOR |

### Enrollment
| Method | Endpoint | Description | Auth Required |
|-------|----------|-------------|---------------|
| POST | /api/enroll | Enroll in course | Yes |
| GET | /api/enroll?courseId={id} | Check enrollment | Yes |

### Progress
| Method | Endpoint | Description | Auth Required |
|-------|----------|-------------|---------------|
| GET | /api/progress?courseId={id} | Get progress | Yes |
| POST | /api/progress | Update progress | Yes |

### Modules & Lessons
| Method | Endpoint | Description | Auth Required |
|-------|----------|-------------|---------------|
| GET | /api/courses/{id}/modules | Get modules | No |
| POST | /api/modules | Create module | Yes |
| POST | /api/lessons | Create lesson | Yes |

### Utilities
| Method | Endpoint | Description |
|-------|----------|-------------|
| GET | /api/health | Health check |
| GET | /api/upload | Upload file |

## Role-Based Access Control

### Roles
| Role | Permissions |
|------|-------------|
| STUDENT | read:courses, enroll:courses, take:quizzes, view:progress |
| INSTRUCTOR | All STUDENT + create:courses, edit:courses, create:modules, create:lessons |
| ADMIN | All + manage:users, manage:roles, view:analytics |

### Protected Routes
- `/admin/*` - ADMIN only
- `/dashboard/instructor/*` - INSTRUCTOR/ADMIN
- `/api/courses` (POST) - INSTRUCTOR/ADMIN
- `/api/progress` (POST) - Authenticated users

## Security

### Security Headers
```javascript
Strict-Transport-Security: max-age=31536000
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: // Production only
```

### Rate Limiting
| Endpoint Type | Requests | Window |
|--------------|----------|--------|
| Default | 100 | 60s |
| Auth | 10 | 60s |
| Enrollment | 20 | 60s |
| Upload | 10 | 60s |

## Deployment

### Environment Variables
```env
DATABASE_URL=file:./dev.db
NEXTAUTH_SECRET=your_secure_secret_key
NEXTAUTH_URL=http://localhost:3000
NODE_ENV=development
```

### Build & Start
```bash
npm run build
npm run start
```

### Health Check
```bash
GET /api/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2026-03-26T...",
  "services": {
    "database": { "status": "healthy" },
    "cache": { "status": "healthy" },
    "queue": { "status": "healthy" }
  }
}
```

### Backup & Restore
```bash
# Create backup
npm run backup:create

# List backups
npm run backup:list

# Restore backup
npm run backup:restore 2026-03-26
```

## Testing

### Run Tests
```bash
# All tests
npm test

# Unit tests only
npm test -- --testPathPattern=__tests__/lib

# Integration tests
npm test:integration

# E2E tests
npm test:e2e

# With coverage
npm test:coverage
```

### Verify RBAC
```bash
npm run verify:rbac
```

## API Response Format

### Success
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "timestamp": "2026-03-26T..."
}
```

### Error
```json
{
  "success": false,
  "error": "Error Type",
  "message": "Human readable message",
  "timestamp": "2026-03-26T..."
}
```

### With Pagination
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

## Rollback Procedure

### Quick Rollback (Database)
1. Stop the application
2. List backups: `npm run backup:list`
3. Restore: `npm run backup:restore YYYY-MM-DD`
4. Restart the application

### Application Rollback
```bash
# Check git history
git log --oneline

# Rollback to previous version
git revert HEAD

# Or checkout specific version
git checkout v1.0.0
```

## Monitoring

### Performance Metrics
- API Response Time
- Error Rate
- Active Users
- Database Latency
- Queue Processing Time

Access: `/dashboard/performance`

### Health Check
```bash
curl http://localhost:3000/api/health
```

## Email Templates
- Account Verification
- Password Reset
- Course Enrollment
- Course Completion
- Certificate Ready

All templates support Arabic localization.
