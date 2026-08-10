import { IUserRepository } from '../../core/interfaces/user-repository.interface';
import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';

export class DashboardStatsUseCase {
  constructor(
    private userRepository: IUserRepository,
    private documentRepository: IDocumentRepository
  ) {}

  async execute(): Promise<any> {
    const totalUsers = await this.userRepository.countUsers();
    
    // Count unique documents (upload:)
    const uploads = await this.documentRepository.listDocumentsBySourcePrefix('upload:');
    const uniqueUploads = new Set(uploads.map(doc => doc.metadata?.source));
    const totalDocuments = uniqueUploads.size;

    // Count unique websites (website:)
    const websites = await this.documentRepository.listDocumentsBySourcePrefix('website:');
    const uniqueWebsites = new Set(websites.map(doc => doc.metadata?.source));
    const totalWebsites = uniqueWebsites.size;

    return {
      totalUsers,
      totalDocuments,
      totalWebsites,
      // For now, we return empty chart data or mock chart data. We can implement real chart aggregation later if needed.
      chartData: [
        { month: 'Jan', users: 40, docs: 24 },
        { month: 'Feb', users: 30, docs: 13 },
        { month: 'Mar', users: 45, docs: 38 },
        { month: 'Apr', users: 50, docs: 45 },
        { month: 'Mei', users: 65, docs: 55 },
        { month: 'Jun', users: Math.round(totalUsers / 2), docs: Math.round(totalDocuments / 2) },
        { month: 'Jul', users: totalUsers, docs: totalDocuments },
      ]
    };
  }
}
