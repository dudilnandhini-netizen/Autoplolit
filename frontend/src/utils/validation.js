import { z } from 'zod';

export const goalFormSchema = z.object({
  goalDescription: z
    .string()
    .min(5, 'Please describe your goal with at least 5 characters')
    .max(500, 'Goal description is too long'),
  durationMinutes: z
    .number()
    .int()
    .min(10, 'Minimum session time is 10 minutes')
    .max(480, 'Maximum session time is 480 minutes (8 hours)'),
  energyLevel: z.enum(['High Focus', 'Moderate', 'Low Energy / Recovery'], {
    errorMap: () => ({ message: 'Please select an energy level' })
  }),
  category: z.enum([
    'Software Development',
    'Academic Study',
    'Content Writing',
    'Strategic Planning',
    'Creative Design',
    'Administrative Work',
    'General'
  ]).default('General'),
  blockers: z.string().optional()
});

export const reflectionFormSchema = z.object({
  focusScore: z.number().int().min(1).max(10),
  reflectionNotes: z.string().optional()
});

export const interventionFormSchema = z.object({
  distractionReason: z.string().min(2, 'Please describe what distracted you or select a quick option')
});
