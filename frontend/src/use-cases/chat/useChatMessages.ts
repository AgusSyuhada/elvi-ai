import { useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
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
  const [isLoading, setIsLoading] = useState<boolean | string>(false);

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

  const sendMessage = async (
    userText: string, 
    files?: File[],
    urls?: string[],
    isFirstMessageInSession: boolean = false
  ) => {
    if (!activeSessionId || !profile) return;
    setIsLoading(true);

    let currentSessionId = activeSessionId;
    const isTemp = currentSessionId.startsWith('temp_');

    let newSessionObj: ChatSession | undefined = undefined;

    if (isTemp && profile.id !== 'guest') {
      try {
        newSessionObj = await chatService.createSession(profile.id);
        currentSessionId = newSessionObj.id;
      } catch (err) {
        console.error('Failed to create session:', err);
        setIsLoading(false);
        return;
      }
    }

    const tempAttachments = [
      ...(files || []).map(f => ({
        url: URL.createObjectURL(f),
        type: f.type.startsWith('image/') ? 'image' : 'text',
        name: f.name,
        status: 'uploading' as const
      })),
      ...(urls || []).map(u => ({
        url: u,
        type: 'url',
        name: u,
        status: 'uploading' as const
      }))
    ];
    
    // Add user message to UI immediately with processing status
    const newUserMsg: Message = { 
      id: Date.now().toString(), 
      role: 'user', 
      text: userText,
      metadata: tempAttachments.length > 0 ? { attachments: tempAttachments } : undefined
    };
    
    // Force React to flush this optimistic message to the DOM immediately
    flushSync(() => {
      setMessages(prev => [...prev, newUserMsg]);
    });

    const finalAttachments: { url?: string; type: string; name: string; status: 'done' | 'error' }[] = [];

    // Process files if present
    if (files && files.length > 0) {
      for (const file of files) {
        try {
          setIsLoading(`📎 Mengunggah ${file.name}...`);
          const url = await chatService.uploadAttachment(file);
          if (url) {
            finalAttachments.push({
              url: url,
              type: file.type.startsWith('image/') ? 'image' : 'text',
              name: file.name,
              status: 'done'
            });
          } else {
            throw new Error("Upload URL is empty");
          }
        } catch (err) {
          console.error(`Failed to upload attachment ${file.name}:`, err);
          finalAttachments.push({
            type: file.type.startsWith('image/') ? 'image' : 'text',
            name: file.name,
            status: 'error'
          });
        }
      }
    }

    if (urls && urls.length > 0) {
      for (const url of urls) {
        finalAttachments.push({
          url: url,
          type: 'url',
          name: url,
          status: 'done'
        });
      }
    }

    if (tempAttachments.length === 0) {
      setIsLoading('💭 Elvi sedang berpikir...');
    } else {
      setIsLoading('💭 Memproses lampiran dan berpikir...');
    }

    // Update message metadata for save (immutable)
    const updatedMetadata = finalAttachments.length > 0 ? {
      attachments: finalAttachments
    } : undefined;

    const updatedUserMsg = { ...newUserMsg, metadata: updatedMetadata };

    // Update UI with done status
    setMessages(prev => prev.map(m => m.id === newUserMsg.id ? updatedUserMsg : m));

    if (profile.id === 'guest') {
      const msgs = await new Promise<Message[]>(resolve => setMessages(curr => { resolve(curr); return curr; }));
      localStorage.setItem(`elvi_guest_msg_${currentSessionId}`, JSON.stringify(msgs));
    } else {
      await chatService.saveMessage(currentSessionId, 'user', userText, updatedMetadata);
      
      if (isTemp && newSessionObj && upgradeTempSession) {
        upgradeTempSession(activeSessionId, newSessionObj);
      }
    }

    if ((isFirstMessageInSession || isTemp) && onFirstMessageTitleUpdate) {
      const displayTitle = userText.trim() ? userText : (files && files.length > 0 ? `Analisis Lampiran ${files[0].name}` : 'Pesan Baru');
      const newTitle = displayTitle.slice(0, 30) + '...';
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
      const currentMsgs = await new Promise<Message[]>(resolve => setMessages(curr => { resolve(curr); return curr; }));
      const chatHistory = currentMsgs.slice(1).slice(-6).map(m => ({
        role: m.role,
        text: m.text
      }));

      const successfulAttachments = finalAttachments.filter(a => a.status === 'done' && a.url);

      const responseData = await sendChatMessageAPI(
        userText, 
        chatHistory, 
        profile,
        { 
          sessionId: currentSessionId, 
          attachments: successfulAttachments.length > 0 ? successfulAttachments : undefined
        }
      );
      
      const aiResponseText = responseData.response || 'Maaf, saya tidak dapat menemukan jawabannya saat ini.';
      const sources = responseData.sources || [];
      
      const newAiMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'ai', 
        text: aiResponseText,
        metadata: { sources }
      };
      
      setMessages(prev => {
        const updated = [...prev, newAiMsg];
        if (profile.id === 'guest') {
          localStorage.setItem(`elvi_guest_msg_${currentSessionId}`, JSON.stringify(updated));
        }
        return updated;
      });

      if (profile.id !== 'guest') {
        await chatService.saveMessage(currentSessionId, 'ai', aiResponseText, { sources });
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', text: 'Maaf, terjadi kesalahan pada server atau koneksi terputus.' };
      setMessages(prev => {
        const updated = [...prev, errorMsg];
        if (profile.id === 'guest') {
          localStorage.setItem(`elvi_guest_msg_${currentSessionId}`, JSON.stringify(updated));
        }
        return updated;
      });
      
      if (profile.id !== 'guest') {
        await chatService.saveMessage(currentSessionId, 'ai', errorMsg.text);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return { messages, isLoading, sendMessage, setMessages };
}
