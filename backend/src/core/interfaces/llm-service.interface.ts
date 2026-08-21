export interface UserProfile {
  name: string;
  role: string;
  full_name?: string;
}

export interface ChatMessage {
  role: string;
  text: string;
}

export interface ILLMService {
  generateEmbedding(text: string): Promise<number[]>;
  generateChatResponse(
    query: string, 
    contextDocuments: string[], 
    history?: ChatMessage[], 
    userProfile?: UserProfile,
    webSearchContext?: string
  ): Promise<string>;
}
