import { Request, Response } from 'express';
import { SyncWebsiteUseCase } from '../../use-cases/sync/sync-website.use-case';
import { ListWebsitesUseCase } from '../../use-cases/sync/list-websites.use-case';
import { DeleteWebsiteUseCase } from '../../use-cases/sync/delete-website.use-case';

export class SyncController {
  constructor(
    private syncWebsiteUseCase: SyncWebsiteUseCase,
    private listWebsitesUseCase: ListWebsitesUseCase,
    private deleteWebsiteUseCase: DeleteWebsiteUseCase
  ) {}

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

  async list(req: Request, res: Response): Promise<any> {
    try {
      const websites = await this.listWebsitesUseCase.execute();
      return res.status(200).json({ websites });
    } catch (error: any) {
      console.error('List websites error:', error);
      return res.status(500).json({ 
        error: 'Failed to list websites',
        details: error.message 
      });
    }
  }

  async delete(req: Request, res: Response): Promise<any> {
    try {
      const url = decodeURIComponent(req.query.url as string);
      if (!url) {
        return res.status(400).json({ error: 'URL is required' });
      }
      await this.deleteWebsiteUseCase.execute(url);
      return res.status(200).json({ message: 'Website deleted successfully' });
    } catch (error: any) {
      console.error('Delete website error:', error);
      return res.status(500).json({ 
        error: 'Failed to delete website',
        details: error.message 
      });
    }
  }
}
