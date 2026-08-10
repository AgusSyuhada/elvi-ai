import { Request, Response } from 'express';
import { DashboardStatsUseCase } from '../../use-cases/stats/dashboard-stats.use-case';

export class StatsController {
  constructor(private dashboardStatsUseCase: DashboardStatsUseCase) {}

  async getDashboardStats(req: Request, res: Response): Promise<any> {
    try {
      const stats = await this.dashboardStatsUseCase.execute();
      return res.json(stats);
    } catch (error: any) {
      console.error('Get dashboard stats error:', error);
      return res.status(500).json({ error: 'Gagal mengambil statistik dashboard', details: error.message });
    }
  }
}
