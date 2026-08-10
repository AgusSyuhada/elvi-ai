import { supabase } from '../../lib/supabase';
import type { ChatSession, Message } from '../../core/types/chat';

export const chatService = {
  async fetchSessions(): Promise<ChatSession[]> {
    const { data, error } = await supabase
      .from('chat_sessions')
      .select('id, title')
      .order('updated_at', { ascending: false });
      
    if (error) throw error;
    return data || [];
  },

  async createSession(userId: string, title: string = 'Obrolan Baru'): Promise<ChatSession> {
    const { data, error } = await supabase
      .from('chat_sessions')
      .insert([{ user_id: userId, title }])
      .select()
      .single();
      
    if (error) throw error;
    return data;
  },

  async deleteSession(sessionId: string): Promise<void> {
    const { error } = await supabase.from('chat_sessions').delete().eq('id', sessionId);
    if (error) throw error;
  },

  async deleteSessions(sessionIds: string[]): Promise<void> {
    const { error } = await supabase.from('chat_sessions').delete().in('id', sessionIds);
    if (error) throw error;
  },

  async deleteAllSessions(userId: string): Promise<void> {
    const { error } = await supabase.from('chat_sessions').delete().eq('user_id', userId);
    if (error) throw error;
  },

  async updateSessionTitle(sessionId: string, title: string): Promise<void> {
    const { error } = await supabase.from('chat_sessions').update({ title }).eq('id', sessionId);
    if (error) throw error;
  },

  async fetchMessages(sessionId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('id, role, content')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });
      
    if (error) throw error;
    return (data || []).map(m => ({ id: m.id, role: m.role, text: m.content }));
  },

  async saveMessage(sessionId: string, role: 'user' | 'ai', content: string): Promise<void> {
    await supabase.from('chat_messages').insert([{ session_id: sessionId, role, content }]);
    await supabase.from('chat_sessions').update({ updated_at: new Date().toISOString() }).eq('id', sessionId);
  }
};
