import { useState, useEffect } from 'react';
import type { ChatSession } from '../../core/types/chat';
import type { UserProfile } from '../../core/types/auth';
import { chatService } from '../../infrastructure/services/chat.service';

export function useChatSessions(profile: UserProfile | null) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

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

  const createNewSession = () => {
    if (profile?.id === 'guest') {
      createNewGuestSession();
      return;
    }
    
    setSessions(prev => {
      const existingTemp = prev.find(s => s.id.startsWith('temp_'));
      if (existingTemp) {
        setActiveSessionId(existingTemp.id);
        return prev;
      }
      const tempId = 'temp_' + Date.now().toString();
      const newSession = { id: tempId, title: 'Obrolan Baru' };
      setActiveSessionId(tempId);
      return [newSession, ...prev];
    });
  };

  const upgradeSession = (tempId: string, realSession: ChatSession) => {
    setSessions(prev => prev.map(s => s.id === tempId ? realSession : s));
    if (activeSessionId === tempId) {
      setActiveSessionId(realSession.id);
    }
  };

  const createNewGuestSession = () => {
    const newSession = { id: Date.now().toString(), title: 'Obrolan Baru (Guest)' };
    setSessions([newSession]);
    setActiveSessionId(newSession.id);
    localStorage.setItem('elvi_guest_sessions', JSON.stringify([newSession]));
    localStorage.setItem(`elvi_guest_msg_${newSession.id}`, JSON.stringify([]));
  };

  const deleteSessions = async (ids: string[]) => {
    if (ids.length === 0) return;
    
    if (profile?.id === 'guest') {
      const remaining = sessions.filter(s => !ids.includes(s.id));
      setSessions(remaining);
      ids.forEach(id => {
        localStorage.removeItem(`elvi_guest_msg_${id}`);
      });
      localStorage.setItem('elvi_guest_sessions', JSON.stringify(remaining));
      
      if (activeSessionId && ids.includes(activeSessionId)) {
        setActiveSessionId(remaining.length > 0 ? remaining[0].id : null);
      }
      return;
    }

    try {
      // Filter out temp sessions
      const realIds = ids.filter(id => !id.startsWith('temp_'));

      if (realIds.length > 0) {
        await chatService.deleteSessions(realIds);
      }

      const updated = sessions.filter(s => !ids.includes(s.id));
      setSessions(updated);
      
      if (activeSessionId && ids.includes(activeSessionId)) {
        setActiveSessionId(updated.length > 0 ? updated[0].id : null);
      }
    } catch (err) {
      console.error('Error deleting sessions:', err);
    }
  };

  const deleteAllSessions = async () => {
    if (profile?.id === 'guest') {
      setSessions([]);
      setActiveSessionId(null);
      localStorage.removeItem('elvi_guest_sessions');
      // Cannot easily delete all guest messages without iterating keys, just clearing sessions is enough to hide them
      return;
    }

    if (!profile?.id) return;

    try {
      await chatService.deleteAllSessions(profile.id);
      setSessions([]);
      setActiveSessionId(null);
    } catch (err) {
      console.error('Error deleting all sessions:', err);
    }
  };

  const updateSessionTitleState = (id: string, title: string) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, title } : s));
  };

  return {
    sessions,
    activeSessionId,
    setActiveSessionId,
    createNewSession,
    upgradeSession,
    deleteSessions,
    deleteAllSessions,
    updateSessionTitleState
  };
}
