
import { Bot, MessageSquare, Trash2, Database, LogOut, PlusCircle, X } from 'lucide-react';
import type { ChatSession } from '../../../core/types/chat';
import type { UserProfile } from '../../../core/types/auth';

interface ChatSidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  setActiveSessionId: (id: string) => void;
  createNewSession: () => void;
  requestDeleteSession: (id: string) => void;
  profile: UserProfile | null;
  onAdminClick: () => void;
  onLogoutClick: () => void;
}

export default function ChatSidebar({
  isSidebarOpen,
  setIsSidebarOpen,
  sessions,
  activeSessionId,
  setActiveSessionId,
  createNewSession,
  requestDeleteSession,
  profile,
  onAdminClick,
  onLogoutClick
}: ChatSidebarProps) {
  return (
    <>
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className={`fixed inset-y-0 left-0 w-72 bg-slate-50 border-r border-slate-200 z-30 transform transition-all duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 ${isSidebarOpen ? 'md:ml-0' : 'md:-ml-72'}`}>
        <div className="h-[73px] px-4 border-b border-slate-200 flex justify-between items-center flex-shrink-0">
          <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <Bot className="w-6 h-6 text-blue-600" /> Elvi-ai
          </h2>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-2 -mr-2 text-slate-500 hover:bg-slate-200 hover:text-slate-800 rounded-md transition-colors">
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
                onClick={(e) => { e.stopPropagation(); requestDeleteSession(session.id); }}
                className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-200 bg-white/50 space-y-3">
          {profile?.role === 'admin' && (
            <button
              onClick={onAdminClick}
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
          <button onClick={onLogoutClick} className="w-full flex items-center justify-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 hover:bg-red-600 hover:text-white p-2.5 rounded-lg transition-colors mt-2 font-medium shadow-sm">
            <LogOut className="w-4 h-4" /> Keluar Akun
          </button>
        </div>
      </div>
    </>
  );
}
