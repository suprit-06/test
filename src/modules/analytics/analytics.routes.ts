import { Router } from 'express';

export const analyticsRouter = Router();

analyticsRouter.get('/summary', (_req, res) => {
  res.status(501).json({
    message: 'Analytics summary will be implemented in Process 5.'
  });
});
