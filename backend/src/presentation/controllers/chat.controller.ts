import { Request, Response } from 'express';
import { GenerateChatResponseUseCase } from '../../use-cases/chat/generate-chat-response.use-case';

export class ChatController {
  constructor(private generateChatResponseUseCase: GenerateChatResponseUseCase) {}

  async chat(req: Request, res: Response): Promise<any> {
    try {
      const { query, history, userProfile, sessionId } = req.body;
      const attachments = req.body.attachments || (req.body.attachment ? [req.body.attachment] : []);

      if (!query) {
        return res.status(400).json({ error: 'Query is required' });
      }

      const result = await this.generateChatResponseUseCase.execute(
        query, 
        history, 
        userProfile,
        { sessionId, attachments }
      );

      return res.json(result);
    } catch (error: any) {
      console.error('Chat error:', error);
      return res.status(500).json({ error: 'Internal server error', details: error.message });
    }
  }
}
