export interface DocumentMetadata {
  title?: string;
  source?: string;
  file_type?: string;
  storage_path?: string;
  chunk_index?: number;
  total_chunks?: number;
  uploaded_at?: string;
  [key: string]: any;
}

export interface Document {
  id?: string;
  content: string;
  metadata: DocumentMetadata;
  embedding?: number[];
  created_at?: string;
}

export interface ParsedDocument {
  title: string;
  content: string;
  chunks: string[];
}
