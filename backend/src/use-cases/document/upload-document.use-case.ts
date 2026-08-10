import path from 'path';
import fs from 'fs';
import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';
import { ILLMService } from '../../core/interfaces/llm-service.interface';
import { IDocumentParser } from '../../core/interfaces/document-parser.interface';
import { IStorageService } from '../../core/interfaces/storage-service.interface';

export class UploadDocumentUseCase {
  constructor(
    private documentRepository: IDocumentRepository,
    private llmService: ILLMService,
    private documentParser: IDocumentParser,
    private storageService: IStorageService
  ) {}

  private sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  async execute(filePath: string, originalName: string, mimetype: string, size: number, category: string = 'umum'): Promise<any> {
    try {
      console.log(`Processing uploaded file: ${originalName} (${(size / 1024).toFixed(1)} KB)`);

      // 1. Parse the document
      const parsed = await this.documentParser.parseDocument(filePath, originalName);

      if (parsed.chunks.length === 0) {
        throw new Error('File tidak mengandung teks yang dapat diekstrak');
      }

      console.log(`Parsed ${parsed.chunks.length} chunks from ${originalName}`);

      // 2. Upload original file to Storage for archive
      let storagePath = '';
      try {
        const fileBuffer = fs.readFileSync(filePath);
        const storageFileName = `${Date.now()}-${originalName}`;
        storagePath = await this.storageService.uploadFile('documents', storageFileName, fileBuffer, mimetype);
        console.log(`File archived to Storage: ${storagePath}`);
      } catch (storageErr: any) {
        console.warn('Warning: Storage upload failed:', storageErr.message);
        console.warn('Continuing with embedding process...');
      }

      // 3. Delete existing documents from same file name to avoid duplicates
      try {
        await this.documentRepository.deleteDocumentsBySource(`upload:${originalName}`);
      } catch (deleteError) {
        console.error('Error deleting old records:', deleteError);
      }

      // 4. Process each chunk: generate embedding and insert
      let insertedChunks = 0;

      for (let i = 0; i < parsed.chunks.length; i++) {
        const chunk = parsed.chunks[i];

        if (i > 0) {
          await this.sleep(1500);
        }

        try {
          const embedding = await this.llmService.generateEmbedding(chunk);

          await this.documentRepository.insertDocument({
            content: chunk,
            metadata: {
              title: parsed.title,
              source: `upload:${originalName}`,
              file_type: path.extname(originalName).toLowerCase(),
              storage_path: storagePath,
              chunk_index: i,
              total_chunks: parsed.chunks.length,
              uploaded_at: new Date().toISOString(),
              category
            },
            embedding
          });

          insertedChunks++;
          console.log(`Embedded chunk ${i + 1}/${parsed.chunks.length}`);
        } catch (embedError: any) {
          console.error(`Failed to embed chunk ${i}:`, embedError.message);
          
          if (embedError.message?.includes('429') || embedError.message?.includes('RESOURCE_EXHAUSTED')) {
            console.log('Rate limited, waiting 30 seconds before retry...');
            await this.sleep(30000);
            try {
              const embedding = await this.llmService.generateEmbedding(chunk);
              await this.documentRepository.insertDocument({
                content: chunk,
                metadata: {
                  title: parsed.title,
                  source: `upload:${originalName}`,
                  file_type: path.extname(originalName).toLowerCase(),
                  storage_path: storagePath,
                  chunk_index: i,
                  total_chunks: parsed.chunks.length,
                  uploaded_at: new Date().toISOString(),
                  category
                },
                embedding
              });
              insertedChunks++;
            } catch (retryErr) {
              console.error(`Retry also failed for chunk ${i}`);
            }
          }
        }
      }

      return {
        filename: originalName,
        file_size: size,
        total_chunks: parsed.chunks.length,
        chunks_embedded: insertedChunks,
        storage_path: storagePath || null,
        content_preview: parsed.content.substring(0, 200) + '...'
      };
    } finally {
      // Clean up local temp file
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (cleanupErr) {
        console.warn('Warning: Could not delete temp file:', filePath);
      }
    }
  }
}
