import express from 'express';
import analyticsService from '../services/analyticsService.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const userId = req.userId || 1;
    const analytics = await analyticsService.calculateUserAnalytics(userId);
    res.json({
      success: true,
      analytics
    });
  } catch (err) {
    next(err);
  }
});

export default router;
