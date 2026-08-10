
import { Bot, MessageSquare, PlusCircle, X, Menu } from 'lucide-react';
import type { ChatSession } from '../../../core/types/chat';
import type { UserProfile } from '../../../core/types/auth';
import ProfileDropdown from '../../components/ui/ProfileDropdown';

interface ChatSidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  setActiveSessionId: (id: string) => void;
  createNewSession: () => void;
  profile: UserProfile | null;
  onAdminClick: () => void;
  onLogoutClick: () => void;
  onManageChatsClick: () => void;
}

export default function ChatSidebar({
  isSidebarOpen,
  setIsSidebarOpen,
  sessions,
  activeSessionId,
  setActiveSessionId,
  createNewSession,
  profile,
  onAdminClick,
  onLogoutClick,
  onManageChatsClick
}: ChatSidebarProps) {
  const displayedSessions = sessions.filter(session => !session.id.startsWith('temp_'));

  return (
    <>
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className={`fixed inset-y-0 left-0 bg-slate-50 border-r border-slate-200 z-30 transform transition-all duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'w-72 translate-x-0' : 'w-72 -translate-x-full md:w-20 md:translate-x-0'} md:relative`}>
        <div className={`h-[73px] px-4 border-b border-slate-200 flex ${isSidebarOpen ? 'justify-between' : 'justify-center'} items-center flex-shrink-0 overflow-hidden`}>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 -ml-2 text-slate-500 hover:bg-slate-200 hover:text-slate-800 rounded-md transition-colors hidden md:block flex-shrink-0"
              title="Toggle Sidebar"
            >
              <Menu className="w-6 h-6" />
            </button>
            {isSidebarOpen && (
              <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2 whitespace-nowrap">
                <Bot className="w-6 h-6 text-blue-600 flex-shrink-0" /> Elvi-ai
              </h2>
            )}
          </div>
          {isSidebarOpen && (
            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-2 -mr-2 text-slate-500 hover:bg-slate-200 hover:text-slate-800 rounded-md transition-colors flex-shrink-0">
              <X className="w-6 h-6" />
            </button>
          )}
        </div>
        
        <div className={`p-4 border-b border-slate-200 flex ${isSidebarOpen ? '' : 'justify-center'}`}>
          <button 
            onClick={() => { createNewSession(); if(window.innerWidth<768) setIsSidebarOpen(false); }}
            title={!isSidebarOpen ? "Obrolan Baru" : undefined}
            className={`bg-blue-600 text-white p-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm ${isSidebarOpen ? 'w-full' : 'w-10 h-10 px-0'}`}
          >
            <PlusCircle className="w-5 h-5 flex-shrink-0" /> {isSidebarOpen && <span>Obrolan Baru</span>}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          {isSidebarOpen && <div className="text-xs font-bold tracking-wider text-slate-400 px-2 py-3 mt-1">RIWAYAT PERCAKAPAN</div>}
          {displayedSessions.map(session => (
            <div 
              key={session.id}
              onClick={() => { setActiveSessionId(session.id); if(window.innerWidth<768) setIsSidebarOpen(false); }}
              title={!isSidebarOpen ? session.title : undefined}
              className={`p-2.5 rounded-lg cursor-pointer flex items-center ${isSidebarOpen ? 'justify-between' : 'justify-center'} group transition-colors text-sm ${activeSessionId === session.id ? 'bg-blue-100 text-blue-700 font-medium shadow-sm' : 'hover:bg-slate-200 text-slate-600 hover:text-slate-900'} ${!isSidebarOpen ? 'mt-2' : ''}`}
            >
              <div className={`flex items-center ${isSidebarOpen ? 'gap-2' : 'justify-center'} overflow-hidden`}>
                <MessageSquare className="w-4 h-4 flex-shrink-0" />
                {isSidebarOpen && <span className="truncate">{session.title}</span>}
              </div>
            </div>
          ))}
        </div>

        <div className={`p-4 border-t border-slate-200 bg-slate-50/50 flex flex-col justify-end ${!isSidebarOpen ? 'items-center' : ''}`}>
          <ProfileDropdown 
            profile={profile}
            isSidebarOpen={isSidebarOpen}
            onAdminClick={onAdminClick}
            onChatHistoryClick={onManageChatsClick}
            onLogoutClick={onLogoutClick}
          />
        </div>
      </div>
    </>
  );
}
