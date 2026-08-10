export interface SyncResult {
  url: string;
  status: string;
  title?: string;
  chunks_processed?: number;
  error?: string;
  reason?: string;
}
