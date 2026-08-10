import { useState, useRef, useEffect } from 'react';
import { MoreVertical, Database, MessageSquare, LogOut } from 'lucide-react';
import type { UserProfile } from '../../../core/types/auth';

interface ProfileDropdownProps {
  profile: UserProfile | null;
  onAdminClick?: () => void;
  onChatHistoryClick?: () => void;
  onLogoutClick: () => void;
  isSidebarOpen: boolean;
}

export default function ProfileDropdown({ profile, onAdminClick, onChatHistoryClick, onLogoutClick, isSidebarOpen }: ProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className={`flex items-center ${isSidebarOpen ? 'justify-between' : 'justify-center w-full'} p-2 rounded-xl border border-slate-200 bg-white shadow-sm relative`} ref={dropdownRef}>
      <div className={`flex items-center ${isSidebarOpen ? 'gap-3' : 'justify-center'} overflow-hidden`}>
        <div 
          className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold flex-shrink-0 overflow-hidden ring-2 ring-white" 
          title={!isSidebarOpen ? (profile?.full_name || profile?.email) : undefined}
        >
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            profile?.full_name?.charAt(0).toUpperCase() || 'U'
          )}
        </div>
        {isSidebarOpen && (
          <div className="overflow-hidden flex-1">
            <p className="font-semibold text-sm text-slate-800 truncate">{profile?.full_name || profile?.email}</p>
            <p className="text-xs text-slate-500 truncate capitalize">Role: {profile?.role}</p>
          </div>
        )}
      </div>

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 rounded-md transition-colors"
      >
        <MoreVertical className="w-5 h-5" />
      </button>

      {isOpen && (
        <div className={`absolute ${isSidebarOpen ? 'bottom-full left-0 mb-2 w-full' : 'bottom-full left-full ml-2 mb-0 w-48'} bg-white border border-slate-200 rounded-xl shadow-lg z-50 py-2 overflow-hidden`}>
          {profile?.role === 'admin' && onAdminClick && (
            <button
              onClick={() => { setIsOpen(false); onAdminClick(); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
            >
              <Database className="w-4 h-4" /> 
              <span>Admin Panel</span>
            </button>
          )}
          
          {onChatHistoryClick && (
            <button
              onClick={() => { setIsOpen(false); onChatHistoryClick(); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
            >
              <MessageSquare className="w-4 h-4" /> 
              <span>Manajemen Obrolan</span>
            </button>
          )}

          <div className="h-px bg-slate-100 my-1 mx-2"></div>
          
          <button
            onClick={() => { setIsOpen(false); onLogoutClick(); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" /> 
            <span>Keluar Akun</span>
          </button>
        </div>
      )}
    </div>
  );
}
