import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';

export class DeleteDocumentUseCase {
  constructor(private documentRepository: IDocumentRepository) {}

  async execute(filename: string): Promise<void> {
    await this.documentRepository.deleteDocumentsBySource(`upload:${filename}`);
  }
}
