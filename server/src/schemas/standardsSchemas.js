import { z } from 'zod';

export const createStandardSchema = z.object({
  is_number: z.string().min(3, 'IS Number is required').max(50),
  title: z.string().min(5, 'Title must be at least 5 characters'),
  category: z.string().min(2, 'Category is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  scope: z.string().min(10, 'Scope must be at least 10 characters'),
  year_of_issue: z.number().int().min(1947).max(2030),
});

export const updateStandardSchema = createStandardSchema.partial();
