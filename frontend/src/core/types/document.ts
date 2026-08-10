export interface UploadedDoc {
  filename: string;
  file_type: string;
  chunks: number;
  uploaded_at: string;
  storage_path: string;
}

export interface UploadResult {
  message: string;
  details?: {
    filename: string;
    total_chunks: number;
    chunks_embedded: number;
    storage_path?: string;
  };
}
