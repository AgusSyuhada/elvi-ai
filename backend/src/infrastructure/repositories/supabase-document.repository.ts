import { supabase } from '../../config/supabase';
import { IDocumentRepository } from '../../core/interfaces/document-repository.interface';
import { Document } from '../../core/types/document';

export class SupabaseDocumentRepository implements IDocumentRepository {
  async insertDocument(document: Document): Promise<Document> {
    const { data, error } = await supabase
      .from('educational_documents')
      .insert({
        content: document.content,
        metadata: document.metadata,
        embedding: document.embedding,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async insertDocuments(documents: Document[]): Promise<Document[]> {
    const { data, error } = await supabase
      .from('educational_documents')
      .insert(documents.map(doc => ({
        content: doc.content,
        metadata: doc.metadata,
        embedding: doc.embedding,
      })))
      .select();

    if (error) throw error;
    return data;
  }

  async matchDocuments(queryEmbedding: number[], matchThreshold: number, matchCount: number): Promise<any[]> {
    const { data, error } = await supabase.rpc('match_documents', {
      query_embedding: queryEmbedding,
      match_threshold: matchThreshold,
      match_count: matchCount
    });

    if (error) {
      console.error('Supabase RPC error:', error);
      throw error;
    }

    return data || [];
  }

  async deleteDocumentsBySource(source: string): Promise<void> {
    const { error } = await supabase
      .from('educational_documents')
      .delete()
      .eq('metadata->>source', source);

    if (error) throw error;
  }

  async listDocumentsBySourcePrefix(prefix: string): Promise<Document[]> {
    const { data, error } = await supabase
      .from('educational_documents')
      .select('metadata')
      .like('metadata->>source', `${prefix}%`);

    if (error) throw error;
    return data as Document[];
  }

  async fetchDocumentChunksBySource(source: string): Promise<Document[]> {
    const { data, error } = await supabase
      .from('educational_documents')
      .select('*')
      .eq('metadata->>source', source)
      .order('metadata->>chunk_index', { ascending: true } as any);

    if (error) throw error;
    return data as Document[];
  }

  // ==========================================
  // Session Attachments (RAG for Uploads)
  // ==========================================

  async insertSessionAttachment(sessionId: string, content: string, embedding: number[], metadata?: any): Promise<void> {
    const { error } = await supabase
      .from('session_attachments')
      .insert({
        session_id: sessionId,
        content: content,
        embedding: embedding,
        metadata: metadata || {}
      });

    if (error) throw error;
  }

  async matchSessionAttachments(queryEmbedding: number[], sessionId: string, matchThreshold: number, matchCount: number): Promise<any[]> {
    const { data, error } = await supabase.rpc('match_session_attachments', {
      query_embedding: queryEmbedding,
      target_session_id: sessionId,
      match_threshold: matchThreshold,
      match_count: matchCount
    });

    if (error) {
      console.error('Supabase RPC error (match_session_attachments):', error);
      throw error;
    }

    return data || [];
  }
}
