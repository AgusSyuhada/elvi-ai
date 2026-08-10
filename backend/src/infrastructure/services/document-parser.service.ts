import fs from 'fs';
import path from 'path';
import { IDocumentParser } from '../../core/interfaces/document-parser.interface';
import { ParsedDocument } from '../../core/types/document';

export class DocumentParserService implements IDocumentParser {
  async parseDocument(filePath: string, originalName: string, maxChunkLength: number = 1000): Promise<ParsedDocument> {
    const ext = path.extname(originalName).toLowerCase();
    let rawText = '';

    switch (ext) {
      case '.pdf':
        rawText = await this.parsePdf(filePath);
        break;
      case '.docx':
        rawText = await this.parseDocx(filePath);
        break;
      case '.txt':
      case '.csv':
      case '.md':
        rawText = await this.parseTextFile(filePath);
        break;
      default:
        throw new Error(`Format file tidak didukung: ${ext}. Format yang didukung: .pdf, .docx, .txt, .csv, .md`);
    }

    const cleanText = rawText
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (!cleanText) {
      return { title: originalName, content: '', chunks: [] };
    }

    const chunks = this.chunkText(cleanText, maxChunkLength);

    return {
      title: originalName,
      content: cleanText,
      chunks
    };
  }

  private async parsePdf(filePath: string): Promise<string> {
    const { PDFParse } = await import('pdf-parse');
    const dataBuffer = fs.readFileSync(filePath);
    const parser = new PDFParse({ data: new Uint8Array(dataBuffer) });
    const result = await parser.getText();
    return result.text || '';
  }

  private async parseDocx(filePath: string): Promise<string> {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value || '';
  }

  private async parseTextFile(filePath: string): Promise<string> {
    return fs.readFileSync(filePath, 'utf-8');
  }

  private chunkText(text: string, maxChunkLength: number): string[] {
    const chunks: string[] = [];
    const words = text.split(/\s+/);
    let currentChunk = '';

    for (const word of words) {
      if (currentChunk.length + word.length + 1 <= maxChunkLength) {
        currentChunk += (currentChunk.length === 0 ? '' : ' ') + word;
      } else {
        if (currentChunk.length > 0) {
          chunks.push(currentChunk);
        }
        currentChunk = word;
      }
    }

    if (currentChunk.length > 0) {
      chunks.push(currentChunk);
    }

    return chunks;
  }
}
