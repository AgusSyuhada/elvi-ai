export interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  metadata?: {
    sources?: any[];
    attachments?: {
      url?: string;
      type: string;
      name: string;
      status?: 'uploading' | 'done' | 'error';
    }[];
    // Legacy fields for backward compatibility
    attachmentUrl?: string;
    attachmentType?: string; // 'image' | 'text'
    attachmentName?: string;
    status?: 'uploading' | 'processing' | 'done' | 'error';
  };
}

export interface ChatSession {
  id: string;
  title: string;
}
