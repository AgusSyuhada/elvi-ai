import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Send, Bot, Loader2, MessageSquare, PlusCircle, Trash2, LogOut, Database, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

interface ChatSession {
  id: string;
  title: string;
}

export default function Chat() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  
  // State
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load sessions from Supabase on mount
  useEffect(() => {
    if (profile && profile.role !== 'guest') {
      fetchSessions();
    } else if (profile?.role === 'guest') {
      // Guest mode - memory only or local storage
      const guestSessions = localStorage.getItem('elvi_guest_sessions');
      if (guestSessions) {
        setSessions(JSON.parse(guestSessions));
      } else {
        createNewGuestSession();
      }
    }
  }, [profile]);

  // Load messages when active session changes
  useEffect(() => {
    if (activeSessionId) {
      if (profile?.role === 'guest') {
        const guestMessages = localStorage.getItem(`elvi_guest_msg_${activeSessionId}`);
        if (guestMessages) {
          setMessages(JSON.parse(guestMessages));
        } else {
          setMessages([]);
        }
      } else {
        fetchMessages(activeSessionId);
      }
    }
  }, [activeSessionId, profile]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const fetchSessions = async () => {
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .select('id, title')
        .order('updated_at', { ascending: false });
        
      if (error) throw error;
      setSessions(data || []);
      if (data && data.length > 0 && !activeSessionId) {
        setActiveSessionId(data[0].id);
      } else if (data?.length === 0) {
        await createNewSession();
      }
    } catch (err) {
      console.error('Error fetching sessions:', err);
    }
  };

  const fetchMessages = async (sessionId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('id, role, content')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });
        
      if (error) throw error;
      setMessages((data || []).map(m => ({ id: m.id, role: m.role, text: m.content })));
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const createNewSession = async () => {
    if (profile?.role === 'guest') {
      createNewGuestSession();
      return;
    }

    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .insert([{ user_id: profile?.id, title: 'Obrolan Baru' }])
        .select()
        .single();
        
      if (error) throw error;
      
      setSessions(prev => [data, ...prev]);
      setActiveSessionId(data.id);
      
      // Add welcome message
      const welcomeMsg = `Halo ${profile?.full_name || 'pengguna'}! Saya Elvi-ai, asisten virtual SMPS Muhammadiyah Karimun. Ada yang bisa saya bantu hari ini?`;
      await supabase
        .from('chat_messages')
        .insert([{ session_id: data.id, role: 'ai', content: welcomeMsg }]);
        
      setMessages([{ id: Date.now().toString(), role: 'ai', text: welcomeMsg }]);
    } catch (err) {
      console.error('Error creating session:', err);
    }
  };

  const createNewGuestSession = () => {
    const newSession = { id: Date.now().toString(), title: 'Obrolan Baru (Guest)' };
    setSessions([newSession]);
    setActiveSessionId(newSession.id);
    localStorage.setItem('elvi_guest_sessions', JSON.stringify([newSession]));
    
    const welcomeMsg = [{ id: '1', role: 'ai', text: 'Halo Tamu! Saya Elvi-ai, asisten virtual SMPS Muhammadiyah Karimun. Ada yang bisa saya bantu?' }];
    setMessages(welcomeMsg as Message[]);
    localStorage.setItem(`elvi_guest_msg_${newSession.id}`, JSON.stringify(welcomeMsg));
  };

  const deleteSession = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    
    if (profile?.role === 'guest') {
      setSessions([]);
      setActiveSessionId(null);
      setMessages([]);
      localStorage.removeItem('elvi_guest_sessions');
      localStorage.removeItem(`elvi_guest_msg_${id}`);
      return;
    }

    try {
      await supabase.from('chat_sessions').delete().eq('id', id);
      const updated = sessions.filter(s => s.id !== id);
      setSessions(updated);
      if (activeSessionId === id) {
        setActiveSessionId(updated.length > 0 ? updated[0].id : null);
      }
    } catch (err) {
      console.error('Error deleting session:', err);
    }
  };

  const saveMessageToDB = async (sessionId: string, role: 'user'|'ai', content: string) => {
    if (profile?.role === 'guest') return;
    try {
      await supabase.from('chat_messages').insert([{ session_id: sessionId, role, content }]);
      // Update session updated_at
      await supabase.from('chat_sessions').update({ updated_at: new Date().toISOString() }).eq('id', sessionId);
    } catch (err) {
      console.error('Error saving message:', err);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !activeSessionId || !profile) return;

    const userText = input.trim();
    setInput('');
    setIsLoading(true);

    const newUserMsg: Message = { id: Date.now().toString(), role: 'user', text: userText };
    const newMessages = [...messages, newUserMsg];
    setMessages(newMessages);

    // Save to Guest local storage if guest
    if (profile.role === 'guest') {
      localStorage.setItem(`elvi_guest_msg_${activeSessionId}`, JSON.stringify(newMessages));
    } else {
      await saveMessageToDB(activeSessionId, 'user', userText);
    }

    // Auto update title if first user message
    if (newMessages.length <= 2 && sessions.find(s => s.id === activeSessionId)?.title.includes('Obrolan Baru')) {
      const newTitle = userText.slice(0, 30) + '...';
      setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, title: newTitle } : s));
      if (profile.role !== 'guest') {
        supabase.from('chat_sessions').update({ title: newTitle }).eq('id', activeSessionId).then();
      } else {
        localStorage.setItem('elvi_guest_sessions', JSON.stringify([{id: activeSessionId, title: newTitle}]));
      }
    }

    try {
      // Get chat history for context
      const chatHistory = newMessages.slice(1).slice(-6).map(m => ({
        role: m.role,
        text: m.text
      }));

      // Pass token if not guest
      const token = profile.role !== 'guest' ? (await supabase.auth.getSession()).data.session?.access_token : undefined;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.post(`${API_BASE}/api/chat`, {
        query: userText,
        history: chatHistory,
        userProfile: profile
      }, { headers });
      
      const aiResponseText = response.data.response || 'Maaf, saya tidak dapat menemukan jawabannya saat ini.';
      const newAiMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', text: aiResponseText };
      
      const updatedMessages = [...newMessages, newAiMsg];
      setMessages(updatedMessages);

      if (profile.role === 'guest') {
        localStorage.setItem(`elvi_guest_msg_${activeSessionId}`, JSON.stringify(updatedMessages));
      } else {
        await saveMessageToDB(activeSessionId, 'ai', aiResponseText);
      }

    } catch (error) {
      console.error('Chat error:', error);
      const errorMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', text: 'Maaf, terjadi kesalahan pada server atau koneksi terputus.' };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const activeSession = sessions.find(s => s.id === activeSessionId);

  return (
    <div className="flex h-screen w-full bg-white overflow-hidden relative">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 w-72 bg-slate-50 border-r border-slate-200 z-30 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <Bot className="w-6 h-6 text-blue-600" /> Elvi-ai
          </h2>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-500 hover:text-slate-800">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-4 border-b border-slate-200">
          <button 
            onClick={() => { createNewSession(); if(window.innerWidth<768) setIsSidebarOpen(false); }}
            className="w-full bg-blue-600 text-white p-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            <PlusCircle className="w-4 h-4" /> Obrolan Baru
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          <div className="text-xs font-bold tracking-wider text-slate-400 px-2 py-3 mt-1">RIWAYAT PERCAKAPAN</div>
          {sessions.map(session => (
            <div 
              key={session.id}
              onClick={() => { setActiveSessionId(session.id); if(window.innerWidth<768) setIsSidebarOpen(false); }}
              className={`p-2.5 rounded-lg cursor-pointer flex items-center justify-between group transition-colors text-sm ${activeSessionId === session.id ? 'bg-blue-100 text-blue-700 font-medium shadow-sm' : 'hover:bg-slate-200 text-slate-600 hover:text-slate-900'}`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{session.title}</span>
              </div>
              <button 
                onClick={(e) => deleteSession(e, session.id)}
                className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* User Profile & Actions Bottom Section */}
        <div className="p-4 border-t border-slate-200 bg-white/50 space-y-3">
          {profile?.role === 'admin' && (
            <button
              onClick={() => navigate('/admin')}
              className="w-full flex items-center justify-center gap-2 text-sm text-blue-700 bg-blue-50 hover:bg-blue-100 p-2.5 rounded-lg transition-colors border border-blue-200 font-medium"
            >
              <Database className="w-4 h-4 text-blue-600" /> Admin Panel
            </button>
          )}
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold flex-shrink-0 overflow-hidden ring-2 ring-white shadow-sm">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                profile?.full_name?.charAt(0).toUpperCase() || 'U'
              )}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="font-semibold text-sm text-slate-800 truncate">{profile?.full_name || profile?.email}</p>
              <p className="text-xs text-slate-500 truncate capitalize">Role: {profile?.role}</p>
            </div>
          </div>
          <button onClick={() => signOut()} className="w-full flex items-center justify-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 hover:bg-red-600 hover:text-white p-2.5 rounded-lg transition-colors mt-2 font-medium shadow-sm">
            <LogOut className="w-4 h-4" /> Keluar Akun
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full relative bg-white">
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center shadow-sm z-10 sticky top-0">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-bold text-slate-800 ml-2">Elvi-ai Chat</span>
        </header>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {(!activeSession || messages.length === 0) ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
              <Bot className="w-16 h-16 text-slate-200" />
              <p>Mulai percakapan baru dengan Elvi-ai</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex max-w-[95%] md:max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
                  
                  {msg.role === 'ai' && (
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-blue-100 text-blue-600">
                      <Bot className="w-5 h-5" />
                    </div>
                  )}

                  <div className={`p-4 shadow-sm ${msg.role === 'user' ? 'bg-slate-100 text-slate-800 rounded-2xl rounded-tr-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-tl-sm'}`}>
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <div className="prose prose-sm md:prose-base prose-slate max-w-none">
                        <ReactMarkdown 
                          remarkPlugins={[remarkGfm]}
                          components={{
                            img: ({node, ...props}) => <img className="max-h-64 rounded-lg my-2 object-contain" {...props} />
                          }}
                        >
                          {msg.text}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex justify-start">
              <div className="flex flex-row items-center gap-3 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-500 rounded-tl-sm flex items-center gap-2 shadow-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Elvi-ai sedang berpikir...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)]">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Ketik pesan Anda di sini..."
              className="flex-1 min-h-[52px] max-h-32 px-4 py-3 bg-white border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none shadow-sm"
              disabled={isLoading || !activeSessionId}
              rows={1}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading || !activeSessionId}
              className="bg-blue-600 text-white h-[52px] w-[52px] rounded-2xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center justify-center flex-shrink-0"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <div className="text-center mt-3 text-xs text-slate-400">
            Elvi-ai dapat membuat kesalahan. Harap periksa kembali informasi penting.
          </div>
        </div>
      </div>
    </div>
  );
}
