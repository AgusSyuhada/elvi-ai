import { Router } from 'express';
import { ChatController } from '../controllers/chat.controller';

export function createChatRouter(chatController: ChatController): Router {
  const router = Router();
  
  router.post('/', chatController.chat.bind(chatController));
  
  return router;
}
