import express from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import geminiService from '../services/geminiService.js';

const router = express.Router();

// Zod schemas for request validation
const GeneratePlanSchema = z.object({
  goalDescription: z.string().min(5, 'Goal description must be at least 5 characters long'),
  durationMinutes: z.number().int().min(10, 'Duration must be at least 10 minutes').max(480, 'Duration cannot exceed 480 minutes (8 hours)'),
  energyLevel: z.string().min(1, 'Energy level is required'),
  category: z.string().optional().default('General'),
  blockers: z.string().optional().default('')
});

const CreateSessionSchema = z.object({
  goalDescription: z.string().min(5, 'Goal description must be at least 5 characters long'),
  durationMinutes: z.number().int().min(10).max(480),
  energyLevel: z.string().min(1),
  category: z.string().optional().default('General'),
  status: z.enum(['planned', 'active', 'completed', 'abandoned']).optional().default('planned'),
  aiPlan: z.object({
    summary: z.string(),
    tasks: z.array(z.object({
      title: z.string(),
      durationMinutes: z.number(),
      objective: z.string(),
      completed: z.boolean().optional()
    })),
    recommendedBreakIntervals: z.number()
  }),
  reflectionNotes: z.string().nullable().optional(),
  focusScore: z.number().int().min(1).max(10).nullable().optional()
});

const UpdateSessionSchema = z.object({
  status: z.enum(['planned', 'active', 'completed', 'abandoned']).optional(),
  focusScore: z.number().int().min(1).max(10).nullable().optional(),
  reflectionNotes: z.string().nullable().optional(),
  aiPlan: z.any().optional()
});

const CreateLogSchema = z.object({
  logType: z.enum(['check_in', 'distraction_reported', 'task_completed', 'note', 'intervention', 'pause', 'resume']),
  message: z.string().min(1, 'Log message cannot be empty')
});

const InterveneSchema = z.object({
  currentTask: z.string().optional().default('General focus block'),
  distractionReason: z.string().min(1, 'Please specify the friction or distraction'),
  minutesRemaining: z.number().optional().default(20),
  energyLevel: z.string().optional().default('Moderate')
});

/**
 * POST /api/sessions/generate
 * Generates AI-powered micro-task plan using Gemini 2.5 Flash
 */
router.post('/generate', async (req, res, next) => {
  try {
    const validated = GeneratePlanSchema.parse(req.body);
    const plan = await geminiService.generateSessionPlan({
      goal: validated.goalDescription,
      duration: validated.durationMinutes,
      energy: validated.energyLevel,
      category: validated.category,
      blockers: validated.blockers
    });

    res.json({
      success: true,
      plan
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: err.errors });
    }
    next(err);
  }
});

/**
 * POST /api/sessions
 * Saves a new session to the database
 */
router.post('/', async (req, res, next) => {
  try {
    const userId = req.userId || 1;
    const validated = CreateSessionSchema.parse(req.body);

    const result = await query(
      `INSERT INTO sessions (user_id, goal_description, duration_minutes, energy_level, category, status, ai_plan, reflection_notes, focus_score)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        userId,
        validated.goalDescription,
        validated.durationMinutes,
        validated.energyLevel,
        validated.category,
        validated.status,
        JSON.stringify(validated.aiPlan),
        validated.reflectionNotes || null,
        validated.focusScore || null
      ]
    );

    const session = result.rows[0];

    // Create initial log
    await query(
      `INSERT INTO session_logs (session_id, log_type, message)
       VALUES ($1, $2, $3)`,
      [session.id, 'check_in', `Session initialized for "${validated.goalDescription}" (${validated.durationMinutes}m)`]
    );

    res.status(201).json({
      success: true,
      session
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: err.errors });
    }
    next(err);
  }
});

/**
 * GET /api/sessions
 * Retrieves all user sessions
 */
router.get('/', async (req, res, next) => {
  try {
    const userId = req.userId || 1;
    const { status, category } = req.query;

    const result = await query(
      `SELECT * FROM sessions WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );

    let sessions = result.rows || [];

    if (status) {
      sessions = sessions.filter(s => s.status === status);
    }
    if (category) {
      sessions = sessions.filter(s => s.category === category);
    }

    res.json({
      success: true,
      sessions
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/sessions/:id
 * Retrieves specific session details along with real-time logs
 */
router.get('/:id', async (req, res, next) => {
  try {
    const userId = req.userId || 1;
    const sessionId = parseInt(req.params.id, 10);

    const sessionRes = await query(
      `SELECT * FROM sessions WHERE id = $1`,
      [sessionId]
    );

    if (sessionRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const session = sessionRes.rows[0];

    // Ensure user isolation
    if (session.user_id !== userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized access to session' });
    }

    const logsRes = await query(
      `SELECT * FROM session_logs WHERE session_id = $1 ORDER BY created_at ASC`,
      [sessionId]
    );

    res.json({
      success: true,
      session,
      logs: logsRes.rows || []
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/sessions/:id
 * Updates session status, focus score, or reflection notes
 */
router.patch('/:id', async (req, res, next) => {
  try {
    const userId = req.userId || 1;
    const sessionId = parseInt(req.params.id, 10);
    const validated = UpdateSessionSchema.parse(req.body);

    const existingRes = await query('SELECT * FROM sessions WHERE id = $1', [sessionId]);
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const existing = existingRes.rows[0];
    if (existing.user_id !== userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const newStatus = validated.status !== undefined ? validated.status : existing.status;
    const newScore = validated.focusScore !== undefined ? validated.focusScore : existing.focus_score;
    const newNotes = validated.reflectionNotes !== undefined ? validated.reflectionNotes : existing.reflection_notes;
    const newPlan = validated.aiPlan !== undefined ? validated.aiPlan : existing.ai_plan;

    const updateRes = await query(
      `UPDATE sessions 
       SET status = $1, focus_score = $2, reflection_notes = $3, ai_plan = $4, updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [
        newStatus,
        newScore,
        newNotes,
        typeof newPlan === 'string' ? newPlan : JSON.stringify(newPlan),
        sessionId
      ]
    );

    // If status changed to completed or abandoned, log it
    if (validated.status && validated.status !== existing.status) {
      await query(
        `INSERT INTO session_logs (session_id, log_type, message)
         VALUES ($1, $2, $3)`,
        [sessionId, 'task_completed', `Session status transitioned from '${existing.status}' to '${validated.status}'`]
      );
    }

    res.json({
      success: true,
      session: updateRes.rows[0]
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: err.errors });
    }
    next(err);
  }
});

/**
 * DELETE /api/sessions/:id
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.userId || 1;
    const sessionId = parseInt(req.params.id, 10);

    const existing = await query('SELECT * FROM sessions WHERE id = $1', [sessionId]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    if (existing.rows[0].user_id !== userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await query('DELETE FROM sessions WHERE id = $1', [sessionId]);

    res.json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/sessions/:id/logs
 * Adds a real-time interaction log
 */
router.post('/:id/logs', async (req, res, next) => {
  try {
    const sessionId = parseInt(req.params.id, 10);
    const validated = CreateLogSchema.parse(req.body);

    const logRes = await query(
      `INSERT INTO session_logs (session_id, log_type, message)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [sessionId, validated.logType, validated.message]
    );

    res.status(201).json({
      success: true,
      log: logRes.rows[0]
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: err.errors });
    }
    next(err);
  }
});

/**
 * POST /api/sessions/:id/intervene
 * AI Distraction Interceptor & Coaching Guidance
 */
router.post('/:id/intervene', async (req, res, next) => {
  try {
    const sessionId = parseInt(req.params.id, 10);
    const validated = InterveneSchema.parse(req.body);

    const sessionRes = await query('SELECT * FROM sessions WHERE id = $1', [sessionId]);
    if (sessionRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }
    const session = sessionRes.rows[0];

    const intervention = await geminiService.generateDistractionIntervention({
      goal: session.goal_description,
      currentTask: validated.currentTask,
      distractionReason: validated.distractionReason,
      minutesRemaining: validated.minutesRemaining,
      energyLevel: session.energy_level
    });

    // Auto-record to session_logs
    await query(
      `INSERT INTO session_logs (session_id, log_type, message)
       VALUES ($1, $2, $3)`,
      [
        sessionId,
        'intervention',
        `[Distraction Reported]: ${validated.distractionReason} | [AI Micro-Step]: ${intervention.actionableTwoMinStep}`
      ]
    );

    res.json({
      success: true,
      intervention
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: err.errors });
    }
    next(err);
  }
});

/**
 * POST /api/sessions/:id/retrospective
 * Generates post-session AI productivity reflection analysis
 */
router.post('/:id/retrospective', async (req, res, next) => {
  try {
    const sessionId = parseInt(req.params.id, 10);
    const sessionRes = await query('SELECT * FROM sessions WHERE id = $1', [sessionId]);
    if (sessionRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }
    const session = sessionRes.rows[0];

    const logsRes = await query('SELECT * FROM session_logs WHERE session_id = $1 ORDER BY created_at ASC', [sessionId]);
    const logs = logsRes.rows || [];

    const plan = typeof session.ai_plan === 'string' ? JSON.parse(session.ai_plan) : session.ai_plan;
    const tasks = plan.tasks || [];
    const completedTasks = tasks.filter(t => t.completed).length;

    const retrospective = await geminiService.generateSessionRetrospective({
      goal: session.goal_description,
      duration: session.duration_minutes,
      completedTasks,
      totalTasks: tasks.length,
      logs,
      focusScore: session.focus_score || req.body.focusScore,
      reflectionNotes: session.reflection_notes || req.body.reflectionNotes
    });

    res.json({
      success: true,
      retrospective
    });
  } catch (err) {
    next(err);
  }
});

export default router;
