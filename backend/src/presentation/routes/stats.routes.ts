import { Router } from 'express';
import { StatsController } from '../controllers/stats.controller';
import { requireAdmin } from '../middlewares/auth.middleware';

export function createStatsRouter(statsController: StatsController): Router {
  const router = Router();

  router.use(requireAdmin);
  router.get('/dashboard', statsController.getDashboardStats.bind(statsController));

  return router;
}
