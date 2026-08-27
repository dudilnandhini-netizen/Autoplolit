import express from 'express';
import { z } from 'zod';
import { query } from '../db.js';

const router = express.Router();

const CreateTemplateSchema = z.object({
  title: z.string().min(3),
  goalDescription: z.string().min(5),
  durationMinutes: z.number().int().min(10).max(480),
  energyLevel: z.string().min(1),
  category: z.string().optional().default('General'),
  icon: z.string().optional().default('Sparkles'),
  aiPlan: z.any()
});

router.get('/', async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM templates ORDER BY id ASC');
    res.json({
      success: true,
      templates: result.rows || []
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const userId = req.userId || 1;
    const validated = CreateTemplateSchema.parse(req.body);

    const result = await query(
      `INSERT INTO templates (user_id, title, goal_description, duration_minutes, energy_level, category, icon, ai_plan)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        userId,
        validated.title,
        validated.goalDescription,
        validated.durationMinutes,
        validated.energyLevel,
        validated.category,
        validated.icon,
        typeof validated.aiPlan === 'string' ? validated.aiPlan : JSON.stringify(validated.aiPlan)
      ]
    );

    res.status(201).json({
      success: true,
      template: result.rows[0]
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: err.errors });
    }
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    await query('DELETE FROM templates WHERE id = $1', [id]);
    res.json({
      success: true,
      message: 'Template deleted'
    });
  } catch (err) {
    next(err);
  }
});

export default router;
