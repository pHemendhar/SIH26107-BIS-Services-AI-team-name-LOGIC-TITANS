import { z } from 'zod';

export const chatQuerySchema = z.object({
  question: z.string().min(2, 'Question must be at least 2 characters').max(1000, 'Question too long'),
  standardId: z.union([
    z.number().int(),
    z.string().regex(/^\d+$/).transform(Number),
  ]).optional(),
});

export const feedbackSchema = z.object({
  question: z.string().min(1).max(1000),
  rating: z.enum(['helpful', 'unhelpful']),
  comment: z.string().max(500).optional(),
});

