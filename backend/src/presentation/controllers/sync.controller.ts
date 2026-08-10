import { Request, Response } from 'express';
import { SyncWebsiteUseCase } from '../../use-cases/sync/sync-website.use-case';

export class SyncController {
  constructor(private syncWebsiteUseCase: SyncWebsiteUseCase) {}

  async sync(req: Request, res: Response): Promise<any> {
    try {
      const { urls, baseUrl } = req.body;
      const details = await this.syncWebsiteUseCase.execute(urls, baseUrl);

      return res.status(200).json({ 
        message: 'Synchronization complete', 
        details 
      });
    } catch (error: any) {
      console.error('Sync error:', error);
      
      const status = error.message.includes('Please provide') || error.message.includes('No URLs') ? 400 : 500;
      
      return res.status(status).json({ 
        error: status === 400 ? error.message : 'Internal server error',
        details: error.message 
      });
    }
  }
}
