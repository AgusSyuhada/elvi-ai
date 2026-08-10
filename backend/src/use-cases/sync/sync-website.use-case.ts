import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';
import { ILLMService } from '../../core/interfaces/llm-service.interface';
import { IScraperService } from '../../core/interfaces/scraper-service.interface';

export class SyncWebsiteUseCase {
  constructor(
    private documentRepository: IDocumentRepository,
    private llmService: ILLMService,
    private scraperService: IScraperService
  ) {}

  private sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  async execute(urls?: string[], baseUrl?: string): Promise<any[]> {
    let targetUrls: string[] = [];

    if (baseUrl) {
      console.log(`Starting crawl process for ${baseUrl}...`);
      targetUrls = await this.scraperService.crawlWebsite(baseUrl, 150);
    } else if (urls && Array.isArray(urls)) {
      targetUrls = urls;
    } else {
      throw new Error('Please provide either baseUrl or an array of urls');
    }

    if (targetUrls.length === 0) {
      throw new Error('No URLs found to sync');
    }

    const results = [];

    for (const url of targetUrls) {
      try {
        console.log(`Scraping ${url}...`);
        
        const scrapedData = await this.scraperService.scrapeAndChunk(url);

        if (scrapedData.chunks.length === 0) {
          results.push({ url, status: 'skipped', reason: 'No content found' });
          continue;
        }

        try {
          await this.documentRepository.deleteDocumentsBySource(url);
        } catch (deleteError) {
          console.error(`Error deleting old records for ${url}:`, deleteError);
        }

        let insertedChunks = 0;

        for (let i = 0; i < scrapedData.chunks.length; i++) {
          const chunk = scrapedData.chunks[i];
          
          await this.sleep(1500);

          const embedding = await this.llmService.generateEmbedding(chunk);

          await this.documentRepository.insertDocument({
            content: chunk,
            metadata: {
              title: scrapedData.title,
              source: url,
              chunk_index: i,
              total_chunks: scrapedData.chunks.length
            },
            embedding: embedding,
          });

          insertedChunks++;
        }

        await this.sleep(2000);

        results.push({ 
          url, 
          status: 'success', 
          title: scrapedData.title, 
          chunks_processed: insertedChunks 
        });
        
      } catch (err: any) {
        console.error(`Error processing ${url}:`, err);
        results.push({ url, status: 'error', error: err.message });
      }
    }

    return results;
  }
}
