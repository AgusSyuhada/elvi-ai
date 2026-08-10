import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';
import { Document } from '../../core/types/document';

export class ListDocumentsUseCase {
  constructor(private documentRepository: IDocumentRepository) {}

  async execute(category?: string): Promise<any[]> {
    const documents = await this.documentRepository.listDocumentsBySourcePrefix('upload:');
    
    const fileMap = new Map<string, { filename: string; file_type: string; chunks: number; uploaded_at: string; storage_path: string; category: string }>();

    for (const doc of documents) {
      const meta = doc.metadata;
      
      if (category && meta?.category !== category) {
        continue;
      }

      const filename = meta?.title || 'Unknown';
      if (fileMap.has(filename)) {
        fileMap.get(filename)!.chunks++;
      } else {
        fileMap.set(filename, {
          filename,
          file_type: meta?.file_type || '',
          chunks: 1,
          uploaded_at: meta?.uploaded_at || '',
          storage_path: meta?.storage_path || '',
          category: meta?.category || 'umum'
        });
      }
    }

    return Array.from(fileMap.values());
  }
}
