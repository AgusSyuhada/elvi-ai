import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';
import { Document } from '../../core/types/document';

export class ListWebsitesUseCase {
  constructor(private documentRepository: IDocumentRepository) {}

  async execute(): Promise<any[]> {
    // We get all documents that start with http, which indicates they are synced websites
    const documents = await this.documentRepository.listDocumentsBySourcePrefix('http');
    
    // Group them by the base URL or source URL to count the chunks
    const urlMap = new Map<string, { url: string; title: string; chunks_processed: number }>();

    for (const doc of documents) {
      const meta = doc.metadata;
      const url = meta?.source || 'Unknown';
      const title = meta?.title || url;
      
      if (urlMap.has(url)) {
        urlMap.get(url)!.chunks_processed++;
      } else {
        urlMap.set(url, {
          url,
          title,
          chunks_processed: 1
        });
      }
    }

    return Array.from(urlMap.values());
  }
}
