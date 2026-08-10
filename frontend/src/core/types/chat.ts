export interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

export interface ChatSession {
  id: string;
  title: string;
}
