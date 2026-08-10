import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useChatSessions } from '../../../use-cases/chat/useChatSessions';
import { useChatMessages } from '../../../use-cases/chat/useChatMessages';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import ChatSidebar from './ChatSidebar';
import ChatArea from './ChatArea';
import ChatInput from './ChatInput';

export default function ChatPage() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const {
    sessions,
    activeSessionId,
    setActiveSessionId,
    deleteSessionId,
    requestDeleteSession,
    cancelDeleteSession,
    createNewSession,
    deleteSession,
    updateSessionTitleState
  } = useChatSessions(profile);

  const {
    messages,
    isLoading,
    sendMessage
  } = useChatMessages(activeSessionId, profile, (newTitle) => {
    if (activeSessionId) {
      updateSessionTitleState(activeSessionId, newTitle);
    }
  });

  const activeSession = sessions.find(s => s.id === activeSessionId);

  const handleSendMessage = (text: string) => {
    const isFirstMessage = messages.length === 0;
    sendMessage(text, isFirstMessage);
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
        requestDeleteSession={requestDeleteSession}
        profile={profile}
        onAdminClick={() => navigate('/admin')}
        onLogoutClick={() => setIsLogoutModalOpen(true)}
      />

      <div className="flex-1 flex flex-col h-full relative bg-white min-w-0">
        <header className="h-[73px] px-4 bg-white border-b border-slate-200 flex items-center shadow-sm z-10 sticky top-0 flex-shrink-0">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-bold text-slate-800 ml-3 truncate">{activeSession?.title || 'Obrolan Baru'}</span>
        </header>

        <ChatArea messages={messages} isLoading={isLoading} isActiveSession={!!activeSessionId} />
        
        <ChatInput onSendMessage={handleSendMessage} disabled={isLoading || !activeSessionId} />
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

      <ConfirmationModal
        isOpen={deleteSessionId !== null}
        title="Hapus Obrolan"
        message="Tindakan ini tidak dapat dibatalkan. Riwayat percakapan ini akan dihapus secara permanen."
        confirmText="Ya, Hapus"
        cancelText="Batal"
        type="danger"
        onConfirm={deleteSession}
        onCancel={cancelDeleteSession}
      />
    </div>
  );
}
