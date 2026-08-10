import { ParsedDocument } from '../types/document';

export interface IDocumentParser {
  parseDocument(filePath: string, originalName: string): Promise<ParsedDocument>;
}
