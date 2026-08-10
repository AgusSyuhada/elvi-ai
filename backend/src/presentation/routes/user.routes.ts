import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { requireAdmin } from '../middlewares/auth.middleware';

export function createUserRouter(userController: UserController): Router {
  const router = Router();

  // /api/users
  router.use(requireAdmin); // Protect all user routes for admin only
  router.get('/', userController.list.bind(userController));
  router.patch('/:id/role', userController.updateRole.bind(userController));
  router.delete('/:id', userController.delete.bind(userController));

  return router;
}
