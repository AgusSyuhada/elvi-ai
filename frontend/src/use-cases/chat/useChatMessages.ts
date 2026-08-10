import { useState, useEffect } from 'react';
import type { ChatSession, Message } from '../../core/types/chat';
import type { UserProfile } from '../../core/types/auth';
import { chatService } from '../../infrastructure/services/chat.service';
import { sendChatMessageAPI } from '../../infrastructure/api/chat.api';

export function useChatMessages(
  activeSessionId: string | null, 
  profile: UserProfile | null, 
  onFirstMessageTitleUpdate?: (newTitle: string) => void,
  upgradeTempSession?: (tempId: string, realSession: ChatSession) => void
) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (activeSessionId) {
      if (profile?.id === 'guest') {
        const guestMessages = localStorage.getItem(`elvi_guest_msg_${activeSessionId}`);
        if (guestMessages) {
          setMessages(JSON.parse(guestMessages));
        } else {
          setMessages([]);
        }
      } else {
        if (activeSessionId.startsWith('temp_')) {
          setMessages([]);
        } else {
          fetchMessages(activeSessionId);
        }
      }
    } else {
      setMessages([]);
    }
  }, [activeSessionId, profile]);

  const fetchMessages = async (sessionId: string) => {
    try {
      const data = await chatService.fetchMessages(sessionId);
      setMessages(data);
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const sendMessage = async (userText: string, isFirstMessageInSession: boolean) => {
    if (!activeSessionId || !profile) return;
    setIsLoading(true);

    let currentSessionId = activeSessionId;
    const isTemp = currentSessionId.startsWith('temp_');

    if (isTemp && profile.id !== 'guest') {
      try {
        const newSession = await chatService.createSession(profile.id);
        if (upgradeTempSession) {
          upgradeTempSession(currentSessionId, newSession);
        }
        currentSessionId = newSession.id;
      } catch (err) {
        console.error('Failed to create session:', err);
        setIsLoading(false);
        return;
      }
    }

    const newUserMsg: Message = { id: Date.now().toString(), role: 'user', text: userText };
    const newMessages = [...messages, newUserMsg];
    setMessages(newMessages);

    if (profile.id === 'guest') {
      localStorage.setItem(`elvi_guest_msg_${currentSessionId}`, JSON.stringify(newMessages));
    } else {
      await chatService.saveMessage(currentSessionId, 'user', userText);
    }

    if ((isFirstMessageInSession || isTemp) && onFirstMessageTitleUpdate) {
      const newTitle = userText.slice(0, 30) + '...';
      onFirstMessageTitleUpdate(newTitle);
      if (profile.id !== 'guest') {
        chatService.updateSessionTitle(currentSessionId, newTitle).catch(console.error);
      } else {
        const existing = localStorage.getItem('elvi_guest_sessions');
        const parsed = existing ? JSON.parse(existing) : [];
        const updated = parsed.map((s: any) => s.id === currentSessionId ? { ...s, title: newTitle } : s);
        localStorage.setItem('elvi_guest_sessions', JSON.stringify(updated));
      }
    }

    try {
      const chatHistory = newMessages.slice(1).slice(-6).map(m => ({
        role: m.role,
        text: m.text
      }));

      const responseData = await sendChatMessageAPI(userText, chatHistory, profile);
      const aiResponseText = responseData.response || 'Maaf, saya tidak dapat menemukan jawabannya saat ini.';
      
      const newAiMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', text: aiResponseText };
      const updatedMessages = [...newMessages, newAiMsg];
      
      setMessages(updatedMessages);

      if (profile.id === 'guest') {
        localStorage.setItem(`elvi_guest_msg_${currentSessionId}`, JSON.stringify(updatedMessages));
      } else {
        await chatService.saveMessage(currentSessionId, 'ai', aiResponseText);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', text: 'Maaf, terjadi kesalahan pada server atau koneksi terputus.' };
      const updatedMessages = [...newMessages, errorMsg];
      setMessages(updatedMessages);
      
      if (profile.id === 'guest') {
        localStorage.setItem(`elvi_guest_msg_${currentSessionId}`, JSON.stringify(updatedMessages));
      } else {
        await chatService.saveMessage(currentSessionId, 'ai', errorMsg.text);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return { messages, isLoading, sendMessage, setMessages };
}
