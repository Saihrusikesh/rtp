import { z } from 'zod';
import { insertSleepRecordSchema, sleepRecords, sleepStages } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  records: {
    list: {
      method: 'GET' as const,
      path: '/api/records',
      responses: {
        200: z.array(z.custom<typeof sleepRecords.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/records/:id',
      responses: {
        200: z.custom<typeof sleepRecords.$inferSelect & { stages: typeof sleepStages.$inferSelect[] }>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    upload: {
      method: 'POST' as const,
      path: '/api/upload',
      // Input is FormData, not strictly validated here via Zod but handled by middleware
      responses: {
        201: z.custom<typeof sleepRecords.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    classify: {
      method: 'POST' as const,
      path: '/api/records/:id/classify',
      responses: {
        200: z.object({ message: z.string(), status: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/records/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  stages: {
    list: {
      method: 'GET' as const,
      path: '/api/records/:id/stages',
      responses: {
        200: z.array(z.custom<typeof sleepStages.$inferSelect>()),
        404: errorSchemas.notFound,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
