import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useChatSessions } from '../../../use-cases/chat/useChatSessions';
import { useChatMessages } from '../../../use-cases/chat/useChatMessages';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import { Menu } from 'lucide-react';
import ChatHistoryManagerModal from '../../components/ui/ChatHistoryManagerModal';
import ChatSidebar from './ChatSidebar';
import ChatArea from './ChatArea';
import ChatInput from './ChatInput';

export default function ChatPage() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    const saved = localStorage.getItem('sidebarOpen');
    if (saved !== null) return JSON.parse(saved);
    return window.innerWidth >= 768;
  });

  useEffect(() => {
    localStorage.setItem('sidebarOpen', JSON.stringify(isSidebarOpen));
  }, [isSidebarOpen]);
  
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isChatManagerOpen, setIsChatManagerOpen] = useState(false);

  const {
    sessions,
    activeSessionId,
    setActiveSessionId,
    createNewSession,
    deleteSessions,
    upgradeSession,
    updateSessionTitleState
  } = useChatSessions(profile);

  const {
    messages,
    isLoading,
    sendMessage
  } = useChatMessages(
    activeSessionId, 
    profile, 
    (newTitle) => {
      if (activeSessionId) {
        updateSessionTitleState(activeSessionId, newTitle);
      }
    },
    upgradeSession
  );

  const activeSession = sessions.find(s => s.id === activeSessionId);

  const handleSendMessage = (text: string, files?: File[], urls?: string[]) => {
    const isFirstMessage = messages.length === 0;
    sendMessage(text, files, urls, isFirstMessage);
  };

  return (
    <div className="flex h-screen w-full bg-white overflow-hidden relative">
      <ChatSidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        sessions={sessions}
        activeSessionId={activeSessionId}
        setActiveSessionId={setActiveSessionId}
        createNewSession={createNewSession}
        profile={profile}
        onAdminClick={() => navigate('/admin')}
        onLogoutClick={() => setIsLogoutModalOpen(true)}
        onManageChatsClick={() => setIsChatManagerOpen(true)}
      />

      <div className="flex-1 flex flex-col h-full relative bg-white min-w-0">
        <header className="h-[73px] px-4 bg-white border-b border-slate-200 flex items-center shadow-sm z-10 sticky top-0 flex-shrink-0">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden mr-3 p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-md transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-slate-800 truncate">{activeSession?.title || 'Obrolan Baru'}</span>
        </header>

        <ChatArea messages={messages} isLoading={isLoading} isActiveSession={!!activeSessionId} />
        
        <ChatInput onSendMessage={handleSendMessage} disabled={!!isLoading || !activeSessionId} />
      </div>

      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        title="Keluar Akun"
        message="Apakah Anda yakin ingin keluar dari akun ini? Sesi Anda akan diakhiri."
        confirmText="Ya, Keluar"
        cancelText="Batal"
        type="warning"
        onConfirm={() => signOut()}
        onCancel={() => setIsLogoutModalOpen(false)}
      />

      <ChatHistoryManagerModal
        isOpen={isChatManagerOpen}
        onClose={() => setIsChatManagerOpen(false)}
        sessions={sessions}
        onDeleteSessions={deleteSessions}
      />
    </div>
  );
}
