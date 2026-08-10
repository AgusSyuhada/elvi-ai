import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';
import { ILLMService } from '../../core/interfaces/llm-service.interface';

export class IngestTextUseCase {
  constructor(
    private documentRepository: IDocumentRepository,
    private llmService: ILLMService
  ) {}

  async execute(content: string, title?: string, source?: string): Promise<any> {
    if (!content) {
      throw new Error('Content is required');
    }

    const embedding = await this.llmService.generateEmbedding(content);

    const data = await this.documentRepository.insertDocument({
      content,
      metadata: {
        title: title || 'Untitled',
        source: source || 'Unknown',
      },
      embedding,
    });

    return data;
  }
}
