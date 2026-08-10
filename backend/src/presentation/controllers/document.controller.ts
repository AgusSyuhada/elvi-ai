import { Request, Response } from 'express';
import { UploadDocumentUseCase } from '../../use-cases/document/upload-document.use-case';
import { ListDocumentsUseCase } from '../../use-cases/document/list-documents.use-case';
import { DeleteDocumentUseCase } from '../../use-cases/document/delete-document.use-case';
import { IngestTextUseCase } from '../../use-cases/document/ingest-text.use-case';
import { PreviewDocumentUseCase } from '../../use-cases/document/preview-document.use-case';

export class DocumentController {
  constructor(
    private uploadDocumentUseCase: UploadDocumentUseCase,
    private listDocumentsUseCase: ListDocumentsUseCase,
    private deleteDocumentUseCase: DeleteDocumentUseCase,
    private ingestTextUseCase: IngestTextUseCase,
    private previewDocumentUseCase: PreviewDocumentUseCase
  ) {}

  async upload(req: Request, res: Response): Promise<any> {
    const uploadedFile = req.file;

    if (!uploadedFile) {
      return res.status(400).json({ error: 'File is required' });
    }

    try {
      const category = req.body.category || 'umum';
      
      const details = await this.uploadDocumentUseCase.execute(
        uploadedFile.path,
        uploadedFile.originalname,
        uploadedFile.mimetype,
        uploadedFile.size,
        category
      );

      return res.status(201).json({
        message: 'Dokumen berhasil diproses dan disimpan',
        details
      });
    } catch (error: any) {
      console.error('Upload processing error:', error);
      return res.status(500).json({
        error: 'Gagal memproses dokumen',
        details: error.message
      });
    }
  }

  async list(req: Request, res: Response): Promise<any> {
    try {
      const category = req.query.category as string | undefined;
      const documents = await this.listDocumentsUseCase.execute(category);
      return res.json({ documents });
    } catch (error: any) {
      console.error('List documents error:', error);
      return res.status(500).json({ error: 'Gagal mengambil daftar dokumen', details: error.message });
    }
  }

  async delete(req: Request, res: Response): Promise<any> {
    try {
      const filename = decodeURIComponent(req.params.filename as string);
      await this.deleteDocumentUseCase.execute(filename);
      return res.json({ message: `Dokumen "${filename}" berhasil dihapus dari database` });
    } catch (error: any) {
      console.error('Delete document error:', error);
      return res.status(500).json({ error: 'Gagal menghapus dokumen', details: error.message });
    }
  }

  async ingestText(req: Request, res: Response): Promise<any> {
    try {
      const { content, title, source } = req.body;

      if (!content) {
        return res.status(400).json({ error: 'Content is required' });
      }

      const data = await this.ingestTextUseCase.execute(content, title, source);
      return res.status(201).json({ message: 'Document ingested successfully', data });
    } catch (error: any) {
      console.error('Ingest error:', error);
      return res.status(500).json({ error: 'Internal server error', details: error.message });
    }
  }

  async preview(req: Request, res: Response): Promise<any> {
    try {
      const filename = decodeURIComponent(req.params.filename as string);
      const text = await this.previewDocumentUseCase.execute(filename);
      return res.json({ text });
    } catch (error: any) {
      console.error('Preview document error:', error);
      return res.status(500).json({ error: 'Gagal mengambil preview dokumen', details: error.message });
    }
  }
}
