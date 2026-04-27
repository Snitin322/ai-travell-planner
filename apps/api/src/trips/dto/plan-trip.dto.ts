import { z } from 'zod';

const isoDateString = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(new Date(value).getTime()), 'must be a valid ISO date string');

export const planTripSchema = z.object({
  source: z.string().trim().min(1, 'source is required'),
  destination: z.string().trim().min(1, 'destination is required'),
  startDate: isoDateString,
  returnDate: isoDateString.optional(),
  budget: z.number().positive('budget must be greater than 0').optional(),
  interests: z.array(z.string().trim().min(1, 'interest cannot be empty')).max(5).optional(),
});

export type PlanTripDto = z.infer<typeof planTripSchema>;
