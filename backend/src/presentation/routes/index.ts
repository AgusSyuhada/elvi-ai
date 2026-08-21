import { Router } from 'express';
import { SupabaseDocumentRepository } from '../../infrastructure/repositories/supabase-document.repository';
import { GeminiLLMService } from '../../infrastructure/services/gemini-llm.service';
import { DocumentParserService } from '../../infrastructure/services/document-parser.service';
import { SupabaseStorageService } from '../../infrastructure/services/supabase-storage.service';
import { WebScraperService } from '../../infrastructure/services/web-scraper.service';
import { WebSearchService } from '../../infrastructure/services/web-search.service';
import { SupabaseUserRepository } from '../../infrastructure/repositories/supabase-user.repository';

import { GenerateChatResponseUseCase } from '../../use-cases/chat/generate-chat-response.use-case';
import { UploadDocumentUseCase } from '../../use-cases/document/upload-document.use-case';
import { ListDocumentsUseCase } from '../../use-cases/document/list-documents.use-case';
import { DeleteDocumentUseCase } from '../../use-cases/document/delete-document.use-case';
import { IngestTextUseCase } from '../../use-cases/document/ingest-text.use-case';
import { PreviewDocumentUseCase } from '../../use-cases/document/preview-document.use-case';
import { SyncWebsiteUseCase } from '../../use-cases/sync/sync-website.use-case';
import { ListWebsitesUseCase } from '../../use-cases/sync/list-websites.use-case';
import { DeleteWebsiteUseCase } from '../../use-cases/sync/delete-website.use-case';
import { ListUsersUseCase } from '../../use-cases/user/list-users.use-case';
import { UpdateUserRoleUseCase } from '../../use-cases/user/update-user-role.use-case';
import { DeleteUserUseCase } from '../../use-cases/user/delete-user.use-case';
import { DashboardStatsUseCase } from '../../use-cases/stats/dashboard-stats.use-case';

import { ChatController } from '../controllers/chat.controller';
import { DocumentController } from '../controllers/document.controller';
import { SyncController } from '../controllers/sync.controller';
import { UserController } from '../controllers/user.controller';
import { StatsController } from '../controllers/stats.controller';

import { createChatRouter } from './chat.routes';
import { createDocumentRouter } from './document.routes';
import { createSyncRouter } from './sync.routes';
import { createUserRouter } from './user.routes';
import { createStatsRouter } from './stats.routes';

export function setupRoutes(): Router {
  const router = Router();

  // Instantiate Repositories & Services (Infrastructure)
  const documentRepository = new SupabaseDocumentRepository();
  const llmService = new GeminiLLMService();
  const documentParser = new DocumentParserService();
  const storageService = new SupabaseStorageService();
  const scraperService = new WebScraperService();
  const webSearchService = new WebSearchService();
  const userRepository = new SupabaseUserRepository();

  // Instantiate Use Cases (Application)
  const chatUseCase = new GenerateChatResponseUseCase(documentRepository, llmService, webSearchService);
  const uploadUseCase = new UploadDocumentUseCase(documentRepository, llmService, documentParser, storageService);
  const listUseCase = new ListDocumentsUseCase(documentRepository);
  const deleteUseCase = new DeleteDocumentUseCase(documentRepository);
  const ingestUseCase = new IngestTextUseCase(documentRepository, llmService);
  const previewUseCase = new PreviewDocumentUseCase(documentRepository);
  const syncUseCase = new SyncWebsiteUseCase(documentRepository, llmService, scraperService);
  const listWebsitesUseCase = new ListWebsitesUseCase(documentRepository);
  const deleteWebsiteUseCase = new DeleteWebsiteUseCase(documentRepository);
  const listUsersUseCase = new ListUsersUseCase(userRepository);
  const updateUserRoleUseCase = new UpdateUserRoleUseCase(userRepository);
  const deleteUserUseCase = new DeleteUserUseCase(userRepository);
  const dashboardStatsUseCase = new DashboardStatsUseCase(userRepository, documentRepository);

  // Instantiate Controllers (Presentation)
  const chatController = new ChatController(chatUseCase);
  const documentController = new DocumentController(uploadUseCase, listUseCase, deleteUseCase, ingestUseCase, previewUseCase);
  const syncController = new SyncController(syncUseCase, listWebsitesUseCase, deleteWebsiteUseCase);
  const userController = new UserController(listUsersUseCase, updateUserRoleUseCase, deleteUserUseCase);
  const statsController = new StatsController(dashboardStatsUseCase);

  // Create Routers
  const chatRouter = createChatRouter(chatController);
  const { uploadRouter, ingestRouter } = createDocumentRouter(documentController) as any;
  const syncRouter = createSyncRouter(syncController);
  const userRouter = createUserRouter(userController);
  const statsRouter = createStatsRouter(statsController);

  // Mount Routes
  router.use('/chat', chatRouter);
  router.use('/upload-document', uploadRouter);
  router.use('/ingest', ingestRouter);
  router.use('/sync-website', syncRouter);
  router.use('/users', userRouter);
  router.use('/stats', statsRouter);

  return router;
}
