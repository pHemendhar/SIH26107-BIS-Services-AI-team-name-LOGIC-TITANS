import { z } from 'zod';

export const createApplicationSchema = z.object({
  company_name: z.string().min(2, 'Company name is required').max(150),
  product_details: z.string().min(5, 'Please provide detailed product specifications').max(2000),
  target_is_number: z.string().min(3, 'Target IS Number is required').max(100),
  factory_address: z.string().max(250).optional(),
  contact_person: z.string().max(100).optional(),
  contact_phone: z.string().max(30).optional(),
  production_capacity: z.string().max(100).optional(),
  test_facilities: z.string().max(500).optional(),
});

export const updateApplicationStatusSchema = z.object({
  status: z.enum(['Pending', 'Under Review', 'Approved', 'Rejected']),
  admin_notes: z.string().max(500).optional(),
});

