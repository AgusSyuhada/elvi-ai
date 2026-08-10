import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';

export class PreviewDocumentUseCase {
  constructor(private documentRepository: IDocumentRepository) {}

  async execute(filename: string): Promise<string> {
    const source = `upload:${filename}`;
    const chunks = await this.documentRepository.fetchDocumentChunksBySource(source);

    if (!chunks || chunks.length === 0) {
      throw new Error('Dokumen tidak ditemukan');
    }

    // Sort by chunk index just in case database sorting didn't work properly
    chunks.sort((a, b) => {
      const idxA = a.metadata?.chunk_index || 0;
      const idxB = b.metadata?.chunk_index || 0;
      return idxA - idxB;
    });

    const fullText = chunks.map(chunk => chunk.content).join('\n\n---\n\n');
    return fullText;
  }
}
