import { useState, useEffect } from 'react';
import type { ChatSession } from '../../core/types/chat';
import type { UserProfile } from '../../core/types/auth';
import { chatService } from '../../infrastructure/services/chat.service';

export function useChatSessions(profile: UserProfile | null) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [deleteSessionId, setDeleteSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (profile && profile.id !== 'guest') {
      fetchSessions();
    } else if (profile?.id === 'guest') {
      const guestSessions = localStorage.getItem('elvi_guest_sessions');
      if (guestSessions) {
        const parsed = JSON.parse(guestSessions);
        setSessions(parsed);
        if (parsed.length > 0 && !activeSessionId) {
          setActiveSessionId(parsed[0].id);
        }
      } else {
        createNewGuestSession();
      }
    }
  }, [profile]);

  const fetchSessions = async () => {
    try {
      const data = await chatService.fetchSessions();
      setSessions(data);
      if (data && data.length > 0 && !activeSessionId) {
        setActiveSessionId(data[0].id);
      } else if (data?.length === 0 && profile?.id) {
        await createNewSession();
      }
    } catch (err) {
      console.error('Error fetching sessions:', err);
    }
  };

  const createNewSession = async () => {
    if (profile?.id === 'guest') {
      createNewGuestSession();
      return;
    }
    try {
      if (!profile?.id) return;
      const data = await chatService.createSession(profile.id);
      setSessions(prev => [data, ...prev]);
      setActiveSessionId(data.id);
    } catch (err) {
      console.error('Error creating session:', err);
    }
  };

  const createNewGuestSession = () => {
    const newSession = { id: Date.now().toString(), title: 'Obrolan Baru (Guest)' };
    setSessions([newSession]);
    setActiveSessionId(newSession.id);
    localStorage.setItem('elvi_guest_sessions', JSON.stringify([newSession]));
    localStorage.setItem(`elvi_guest_msg_${newSession.id}`, JSON.stringify([]));
  };

  const deleteSession = async () => {
    if (!deleteSessionId) return;
    const id = deleteSessionId;
    
    if (profile?.id === 'guest') {
      setSessions([]);
      setActiveSessionId(null);
      localStorage.removeItem('elvi_guest_sessions');
      localStorage.removeItem(`elvi_guest_msg_${id}`);
      setDeleteSessionId(null);
      return id;
    }

    try {
      await chatService.deleteSession(id);
      const updated = sessions.filter(s => s.id !== id);
      setSessions(updated);
      if (activeSessionId === id) {
        setActiveSessionId(updated.length > 0 ? updated[0].id : null);
      }
    } catch (err) {
      console.error('Error deleting session:', err);
    } finally {
      setDeleteSessionId(null);
    }
    return id;
  };

  const requestDeleteSession = (id: string) => setDeleteSessionId(id);
  const cancelDeleteSession = () => setDeleteSessionId(null);

  const updateSessionTitleState = (id: string, title: string) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, title } : s));
  };

  return {
    sessions,
    activeSessionId,
    setActiveSessionId,
    deleteSessionId,
    requestDeleteSession,
    cancelDeleteSession,
    createNewSession,
    deleteSession,
    updateSessionTitleState
  };
}
