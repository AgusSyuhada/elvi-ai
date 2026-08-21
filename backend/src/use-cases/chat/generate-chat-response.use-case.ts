import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';
import { ILLMService, ChatMessage, UserProfile } from '../../core/interfaces/llm-service.interface';
import { IWebSearchService } from '../../core/interfaces/web-search.interface';

// Cosine similarity threshold below which database context is considered
// not relevant enough on its own, and web search should be used instead.
// Modern text embeddings (OpenAI, Gemini) typically score truly relevant
// matches above ~0.75-0.80; scores around 0.6 usually mean "not related".
const RELEVANCE_THRESHOLD = 0.75;

export class GenerateChatResponseUseCase {
  constructor(
    private documentRepository: IDocumentRepository,
    private llmService: ILLMService,
    private webSearchService?: IWebSearchService
  ) { }

  async execute(
    query: string, 
    history: ChatMessage[] = [], 
    userProfile?: UserProfile,
    options?: { sessionId?: string; attachments?: { url: string; type: string; name: string }[] }
  ): Promise<{ response: string; sources: any[]; processingSteps?: string[] }> {
    if (!query) {
      throw new Error('Query is required');
    }

    const processingSteps: string[] = [];
    let hasAttachmentContext = false;

    // 1. If user provided attachments, process them first to extract context
    if (options?.sessionId && options?.attachments && options.attachments.length > 0) {
      try {
        const { processAttachment } = await import('../../core/utils/attachment-processor');
        
        for (const attachment of options.attachments) {
          if (!attachment.url) continue;
          console.log(`[DEBUG] Received new attachment for session ${options.sessionId}: ${attachment.name}. Processing...`);
          
          const extractedContext = await processAttachment(attachment, (step) => {
            processingSteps.push(`${attachment.name}: ${step}`);
          });
          
          if (extractedContext && extractedContext.trim().length > 0) {
            console.log(`[DEBUG] Extraction complete for ${attachment.name}. Embedding...`);
            processingSteps.push(`${attachment.name}: Menyimpan konteks ke memori sesi...`);
            const attachmentEmbedding = await this.llmService.generateEmbedding(extractedContext);
            
            await this.documentRepository.insertSessionAttachment(
              options.sessionId,
              extractedContext,
              attachmentEmbedding,
              { source: 'user_upload', timestamp: new Date().toISOString(), fileName: attachment.name, fileType: attachment.type }
            );
            console.log(`[DEBUG] Attachment ${attachment.name} successfully embedded and stored.`);
            hasAttachmentContext = true;
          } else {
            console.log(`[DEBUG] Attachment extraction returned empty for ${attachment.name}.`);
            processingSteps.push(`${attachment.name}: Gagal mengekstrak isi lampiran.`);
          }
        }
      } catch (err) {
        console.error('[ERROR] Failed to process or save session attachments:', err);
        processingSteps.push('Terjadi kesalahan saat memproses lampiran.');
      }
    }

    // 2. Generate embedding for the user's query
    const queryEmbedding = await this.llmService.generateEmbedding(query);

    // 3. Perform parallel searches: DB Documents, Web Search, & Session Attachments
    const [documents, webSearchResults, sessionAttachments] = await Promise.all([
      this.documentRepository.matchDocuments(queryEmbedding, 0.1, 20),
      // SKIP web search entirely if user is asking about their attachment
      (this.webSearchService && !hasAttachmentContext) ? this.webSearchService.search(query, 10) : Promise.resolve([]),
      options?.sessionId ? this.documentRepository.matchSessionAttachments(queryEmbedding, options.sessionId, 0.5, 5) : Promise.resolve([])
    ]);

    // 4. Decide whether web search context should be injected
    let webSearchContext: string | undefined = undefined;
    let useWebSearch = false;

    // If user has attachment context, prioritize that over web search
    if (hasAttachmentContext && sessionAttachments.length > 0) {
      console.log('[DEBUG] Strong attachment context exists. Skipping web search.');
      useWebSearch = false;
    } else if (documents.length === 0) {
      console.log('[DEBUG] No documents found in database. Forcing web search.');
      useWebSearch = true;
    } else {
      const highestSimilarity = documents[0].similarity;
      console.log(`[DEBUG] Highest database similarity score: ${highestSimilarity}`);

      if (highestSimilarity === undefined) {
        console.log('[DEBUG] Similarity score missing. Including web search just in case.');
        useWebSearch = true;
      } else if (highestSimilarity < RELEVANCE_THRESHOLD) {
        console.log(`[DEBUG] Similarity below ${RELEVANCE_THRESHOLD}. Database match too weak, forcing web search.`);
        useWebSearch = true;
      } else {
        console.log(`[DEBUG] Similarity >= ${RELEVANCE_THRESHOLD}. Database context is strong, web search skipped.`);
      }
    }

    // 5. Extract text content from ONLY RELEVANT database documents
    const relevantDocuments = documents.filter(doc => (doc.similarity ?? 0) >= RELEVANCE_THRESHOLD);
    
    // Convert session attachments to a pseudo-document format so they can be cited
    const formattedAttachments = sessionAttachments.map(att => ({
      title: 'Lampiran Anda',
      content: att.content,
      similarity: att.similarity
    }));

    // Calculate index offset for web search (Documents + Attachments)
    const combinedInternalDocsLength = relevantDocuments.length + formattedAttachments.length;
    
    if (useWebSearch && webSearchResults && webSearchResults.length > 0) {
      console.log(`[DEBUG] Web search returned ${webSearchResults.length} results. Injecting into context.`);
      webSearchContext = webSearchResults.map((r, i) => `[${i + combinedInternalDocsLength + 1}] ${r.title}\n${r.snippet}\nURL: ${r.url}`).join('\n\n');
    } else if (useWebSearch) {
      console.log('[DEBUG] Web search was triggered but returned 0 results.');
    }

    // Combine relevant DB docs + User Session Attachments for the context string
    const contextDocuments = [
      ...relevantDocuments.map(doc => doc.content),
      ...formattedAttachments.map(att => `[Dari Lampiran Anda]: ${att.content}`)
    ];

    // 6. Generate AI response
    processingSteps.push('Merangkai jawaban...');
    const response = await this.llmService.generateChatResponse(query, contextDocuments, history, userProfile, webSearchContext);

    // 7. Filter web search results based on citations in the response
    let finalWebSearchResults: any[] = [];
    let finalResponse = response;

    if (useWebSearch && webSearchContext && webSearchResults) {
      // Sanitize AI response: if it disobeyed and outputted markdown links for citations, strip the URL part
      // Examples: [1](url) -> [1], [[1]](url) -> [1], [\[1\]](url) -> [1]
      let sanitizedResponse = response
        .replace(/\[\\?\[?((?:\d+\s*(?:,\s*)*)+)\\?\]?\]\([^)]+\)/g, '[$1]')
        .replace(/\[((?:\d+\s*(?:,\s*)*)+)\]\([^)]+\)/g, '[$1]');

      // Find all numbers inside square brackets like [1], [2], [1, 2]
      const citationRegex = /\[((?:\d+\s*(?:,\s*)*)+)\]/g;
      const citedIndices = new Set<number>();
      let match;
      while ((match = citationRegex.exec(sanitizedResponse)) !== null) {
        const numbers = match[1].split(',').map(n => parseInt(n.trim(), 10));
        numbers.forEach(num => citedIndices.add(num));
      }

      const oldIndexToNewIndex = new Map<number, number>();
      let nextNewIndex = combinedInternalDocsLength + 1;

      // Filter web sources: Only keep the web source if its assigned index was cited
      finalWebSearchResults = webSearchResults.filter((_, i) => {
        const assignedIndex = i + combinedInternalDocsLength + 1;
        if (citedIndices.has(assignedIndex)) {
          oldIndexToNewIndex.set(assignedIndex, nextNewIndex++);
          return true;
        }
        return false;
      });

      // Rewrite the citations in the AI response to use the new indices
      finalResponse = sanitizedResponse.replace(/\[((?:\d+\s*(?:,\s*)*)+)\]/g, (match, p1) => {
        const numbers = p1.split(',').map((n: string) => parseInt(n.trim(), 10));
        const newNumbers = numbers.map((num: number) => {
          if (num <= combinedInternalDocsLength) return num; // Unchanged internal doc index
          return oldIndexToNewIndex.has(num) ? oldIndexToNewIndex.get(num) : num;
        });
        return `[${newNumbers.join(', ')}]`;
      });
    }

    // 8. Return response and sources
    const allSources = [
      ...relevantDocuments,
      ...formattedAttachments,
      ...finalWebSearchResults
    ];

    return {
      response: finalResponse,
      sources: allSources,
      processingSteps
    };
  }
}