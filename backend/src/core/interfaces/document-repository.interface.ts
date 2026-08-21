import { Document } from '../types/document';

export interface IDocumentRepository {
  insertDocument(document: Document): Promise<Document>;
  insertDocuments(documents: Document[]): Promise<Document[]>;
  matchDocuments(queryEmbedding: number[], matchThreshold: number, matchCount: number): Promise<any[]>;
  deleteDocumentsBySource(source: string): Promise<void>;
  listDocumentsBySourcePrefix(prefix: string): Promise<Document[]>;
  fetchDocumentChunksBySource(source: string): Promise<Document[]>;
  
  // Session Attachments (RAG)
  insertSessionAttachment(sessionId: string, content: string, embedding: number[], metadata?: any): Promise<void>;
  matchSessionAttachments(queryEmbedding: number[], sessionId: string, matchThreshold: number, matchCount: number): Promise<any[]>;
}
