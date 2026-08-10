import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';
import { ILLMService, ChatMessage, UserProfile } from '../../core/interfaces/llm-service.interface';

export class GenerateChatResponseUseCase {
  constructor(
    private documentRepository: IDocumentRepository,
    private llmService: ILLMService
  ) {}

  async execute(query: string, history: ChatMessage[] = [], userProfile?: UserProfile): Promise<{ response: string; sources: any[] }> {
    if (!query) {
      throw new Error('Query is required');
    }

    // 1. Generate embedding for the user's query
    const queryEmbedding = await this.llmService.generateEmbedding(query);

    // 2. Perform vector search
    const documents = await this.documentRepository.matchDocuments(queryEmbedding, 0.1, 20);

    // 3. Extract text content
    const contextDocuments = documents.map(doc => doc.content);

    // 4. Generate AI response
    const response = await this.llmService.generateChatResponse(query, contextDocuments, history, userProfile);

    // 5. Return response and sources
    return {
      response,
      sources: documents
    };
  }
}
