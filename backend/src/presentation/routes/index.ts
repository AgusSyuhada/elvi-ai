import { Router } from 'express';
import { SupabaseDocumentRepository } from '../../infrastructure/repositories/supabase-document.repository';
import { GeminiLLMService } from '../../infrastructure/services/gemini-llm.service';
import { DocumentParserService } from '../../infrastructure/services/document-parser.service';
import { SupabaseStorageService } from '../../infrastructure/services/supabase-storage.service';
import { WebScraperService } from '../../infrastructure/services/web-scraper.service';

import { GenerateChatResponseUseCase } from '../../use-cases/chat/generate-chat-response.use-case';
import { UploadDocumentUseCase } from '../../use-cases/document/upload-document.use-case';
import { ListDocumentsUseCase } from '../../use-cases/document/list-documents.use-case';
import { DeleteDocumentUseCase } from '../../use-cases/document/delete-document.use-case';
import { IngestTextUseCase } from '../../use-cases/document/ingest-text.use-case';
import { SyncWebsiteUseCase } from '../../use-cases/sync/sync-website.use-case';

import { ChatController } from '../controllers/chat.controller';
import { DocumentController } from '../controllers/document.controller';
import { SyncController } from '../controllers/sync.controller';

import { createChatRouter } from './chat.routes';
import { createDocumentRouter } from './document.routes';
import { createSyncRouter } from './sync.routes';

export function setupRoutes(): Router {
  const router = Router();

  // Instantiate Repositories & Services (Infrastructure)
  const documentRepository = new SupabaseDocumentRepository();
  const llmService = new GeminiLLMService();
  const documentParser = new DocumentParserService();
  const storageService = new SupabaseStorageService();
  const scraperService = new WebScraperService();

  // Instantiate Use Cases (Application)
  const chatUseCase = new GenerateChatResponseUseCase(documentRepository, llmService);
  const uploadUseCase = new UploadDocumentUseCase(documentRepository, llmService, documentParser, storageService);
  const listUseCase = new ListDocumentsUseCase(documentRepository);
  const deleteUseCase = new DeleteDocumentUseCase(documentRepository);
  const ingestUseCase = new IngestTextUseCase(documentRepository, llmService);
  const syncUseCase = new SyncWebsiteUseCase(documentRepository, llmService, scraperService);

  // Instantiate Controllers (Presentation)
  const chatController = new ChatController(chatUseCase);
  const documentController = new DocumentController(uploadUseCase, listUseCase, deleteUseCase, ingestUseCase);
  const syncController = new SyncController(syncUseCase);

  // Create Routers
  const chatRouter = createChatRouter(chatController);
  const { uploadRouter, ingestRouter } = createDocumentRouter(documentController) as any;
  const syncRouter = createSyncRouter(syncController);

  // Mount Routes
  router.use('/chat', chatRouter);
  router.use('/upload-document', uploadRouter);
  router.use('/ingest', ingestRouter);
  router.use('/sync-website', syncRouter);

  return router;
}
