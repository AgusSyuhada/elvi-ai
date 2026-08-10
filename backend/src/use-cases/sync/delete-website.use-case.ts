import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';

export class DeleteWebsiteUseCase {
  constructor(private documentRepository: IDocumentRepository) {}

  async execute(url: string): Promise<void> {
    await this.documentRepository.deleteDocumentsBySource(url);
  }
}
