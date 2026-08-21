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

  async _deleteAttachmentsForSessions(sessionIds: string[]) {
    try {
      const { data: messages } = await supabase
        .from('chat_messages')
        .select('metadata')
        .in('session_id', sessionIds)
        .not('metadata', 'is', null);

      if (messages && messages.length > 0) {
        const pathsToDelete: string[] = [];
        for (const msg of messages) {
          if (msg.metadata?.attachmentUrl) {
            const url = msg.metadata.attachmentUrl as string;
            // Extract filename from public URL (matches /chat_attachments/{filename})
            const match = url.match(/chat_attachments\/(.+?)(\?|$)/);
            if (match && match[1]) {
              pathsToDelete.push(match[1]);
            }
          }
        }
        if (pathsToDelete.length > 0) {
          // This will require a DELETE policy on storage.objects for chat_attachments
          await supabase.storage.from('chat_attachments').remove(pathsToDelete);
        }
      }
    } catch (err) {
      console.error("Failed to delete attachments for sessions:", err);
    }
  },

  async deleteSession(sessionId: string): Promise<void> {
    await this._deleteAttachmentsForSessions([sessionId]);
    const { error } = await supabase.from('chat_sessions').delete().eq('id', sessionId);
    if (error) throw error;
  },

  async deleteSessions(sessionIds: string[]): Promise<void> {
    await this._deleteAttachmentsForSessions(sessionIds);
    const { error } = await supabase.from('chat_sessions').delete().in('id', sessionIds);
    if (error) throw error;
  },

  async deleteAllSessions(userId: string): Promise<void> {
    // Need to fetch all session IDs first to delete their attachments
    const { data: sessions } = await supabase.from('chat_sessions').select('id').eq('user_id', userId);
    if (sessions && sessions.length > 0) {
      const sessionIds = sessions.map(s => s.id);
      await this._deleteAttachmentsForSessions(sessionIds);
    }
    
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
      .select('id, role, content, metadata')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });
      
    if (error) throw error;
    return (data || []).map(m => ({ id: m.id, role: m.role, text: m.content, metadata: m.metadata }));
  },

  async saveMessage(sessionId: string, role: 'user' | 'ai', content: string, metadata?: any): Promise<void> {
    await supabase.from('chat_messages').insert([{ session_id: sessionId, role, content, metadata }]);
    await supabase.from('chat_sessions').update({ updated_at: new Date().toISOString() }).eq('id', sessionId);
  },

  async uploadAttachment(file: File): Promise<string | null> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('chat_attachments')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return null;
    }

    const { data } = supabase.storage
      .from('chat_attachments')
      .getPublicUrl(filePath);

    return data.publicUrl;
  }
};
