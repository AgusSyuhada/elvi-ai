import { Router } from 'express';
import { SyncController } from '../controllers/sync.controller';
import { requireAdmin } from '../middlewares/auth.middleware';

export function createSyncRouter(syncController: SyncController): Router {
  const router = Router();
  
  router.use(requireAdmin);
  router.get('/list', syncController.list.bind(syncController));
  router.delete('/', syncController.delete.bind(syncController));
  router.post('/', syncController.sync.bind(syncController));
  
  return router;
}
