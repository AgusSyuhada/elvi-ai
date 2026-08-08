import fs from 'fs';
import path from 'path';

export interface ParsedDocument {
  title: string;
  content: string;
  chunks: string[];
}

/**
 * Parse a document file and extract its text content as chunks.
 * Supports: .pdf, .docx, .txt, .csv, .md
 */
export async function parseDocument(filePath: string, originalName: string, maxChunkLength: number = 1000): Promise<ParsedDocument> {
  const ext = path.extname(originalName).toLowerCase();
  let rawText = '';

  switch (ext) {
    case '.pdf':
      rawText = await parsePdf(filePath);
      break;
    case '.docx':
      rawText = await parseDocx(filePath);
      break;
    case '.txt':
    case '.csv':
    case '.md':
      rawText = await parseTextFile(filePath);
      break;
    default:
      throw new Error(`Format file tidak didukung: ${ext}. Format yang didukung: .pdf, .docx, .txt, .csv, .md`);
  }

  // Clean text
  const cleanText = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!cleanText) {
    return { title: originalName, content: '', chunks: [] };
  }

  // Chunk the text
  const chunks = chunkText(cleanText, maxChunkLength);

  return {
    title: originalName,
    content: cleanText,
    chunks
  };
}

/**
 * Parse PDF file using pdf-parse
 */
async function parsePdf(filePath: string): Promise<string> {
  const { PDFParse } = await import('pdf-parse');
  const dataBuffer = fs.readFileSync(filePath);
  const parser = new PDFParse({ data: new Uint8Array(dataBuffer) });
  const result = await parser.getText();
  return result.text || '';
}

/**
 * Parse DOCX file using mammoth
 */
async function parseDocx(filePath: string): Promise<string> {
  const mammoth = await import('mammoth');
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value || '';
}

/**
 * Parse plain text files (TXT, CSV, MD)
 */
async function parseTextFile(filePath: string): Promise<string> {
  return fs.readFileSync(filePath, 'utf-8');
}

/**
 * Split text into chunks by words, respecting max length
 */
function chunkText(text: string, maxChunkLength: number): string[] {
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
