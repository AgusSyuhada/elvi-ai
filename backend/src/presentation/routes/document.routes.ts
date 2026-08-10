import { Router } from 'express';
import { DocumentController } from '../controllers/document.controller';
import { uploadMiddleware } from '../middlewares/upload.middleware';
import { requireAdmin } from '../middlewares/auth.middleware';

export function createDocumentRouter(documentController: DocumentController): Router {
  const uploadRouter = Router();
  const ingestRouter = Router();

  // /api/upload-document
  uploadRouter.use(requireAdmin);
  uploadRouter.post('/', uploadMiddleware.single('file'), documentController.upload.bind(documentController));
  uploadRouter.get('/list', documentController.list.bind(documentController));
  uploadRouter.get('/:filename/preview', documentController.preview.bind(documentController));
  uploadRouter.delete('/:filename', documentController.delete.bind(documentController));

  // /api/ingest
  ingestRouter.post('/', documentController.ingestText.bind(documentController));

  return { uploadRouter, ingestRouter } as any;
}
