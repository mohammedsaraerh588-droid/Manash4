import { z } from "zod";

export const createApiResponse = (data = null, message = "Success", statusCode = 200) => {
  return {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
    statusCode,
  };
};

export const createErrorResponse = (error = "Error", message = "An error occurred", statusCode = 500) => {
  return {
    success: false,
    error,
    message,
    timestamp: new Date().toISOString(),
    statusCode,
  };
};

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const courseFilterSchema = z.object({
  ...paginationSchema.shape,
  search: z.string().optional(),
  discipline: z.string().optional(),
  level: z.string().optional(),
  sortBy: z.enum(["createdAt", "title", "price"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const enrollSchema = z.object({
  courseId: z.string().min(1, "Course ID is required"),
});

export const progressSchema = z.object({
  lessonId: z.string().min(1, "Lesson ID is required"),
  completed: z.boolean().default(true),
});

export const courseCreateSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters").max(200),
  description: z.string().min(20, "Description must be at least 20 characters").max(2000),
  discipline: z.string().min(1, "Discipline is required").max(100),
  level: z.enum(["مبتدئ", "متوسط", "متقدم", "Beginner", "Intermediate", "Advanced"]).default("Beginner"),
  price: z.number().min(0, "Price cannot be negative").default(0),
  thumbnail: z.string().url().optional().nullable(),
});

export const moduleCreateSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  order: z.number().int().positive(),
});

export const lessonCreateSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  type: z.enum(["VIDEO", "3D", "QUIZ", "LAB", "TEXT"]),
  contentUrl: z.string().url().optional().nullable(),
  duration: z.number().int().min(0).default(0),
  order: z.number().int().positive(),
  moduleId: z.string().min(1, "Module ID is required"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  role: z.enum(["STUDENT", "INSTRUCTOR"]).default("STUDENT"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const validateRequest = (schema, data) => {
  const result = schema.safeParse(data);
  
  if (!result.success) {
    const errors = result.error.errors.map((err) => ({
      field: err.path.join("."),
      message: err.message,
    }));
    
    return {
      valid: false,
      errors,
    };
  }
  
  return {
    valid: true,
    data: result.data,
  };
};

export const validateRequestAsync = async (schema, data) => {
  try {
    const result = await schema.safeParseAsync(data);
    
    if (!result.success) {
      const errors = result.error.errors.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));
      
      return {
        valid: false,
        errors,
      };
    }
    
    return {
      valid: true,
      data: result.data,
    };
  } catch (error) {
    return {
      valid: false,
      errors: [{ field: "unknown", message: "Validation failed" }],
    };
  }
};

export const createPaginationResponse = (items, total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};
