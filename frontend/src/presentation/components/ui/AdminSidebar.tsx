import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, GraduationCap, Upload, Link as LinkIcon, Shield, ArrowLeft, X, Menu } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import ProfileDropdown from './ProfileDropdown';

interface AdminSidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
}

export default function AdminSidebar({ isSidebarOpen, setIsSidebarOpen }: AdminSidebarProps) {
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/admin/users', icon: Users, label: 'Manajemen User' },
    { to: '/admin/tendik-siswa', icon: GraduationCap, label: 'Tendik & Siswa' },
    { to: '/admin/upload', icon: Upload, label: 'Upload Dokumen' },
    { to: '/admin/sync', icon: LinkIcon, label: 'Sinkronisasi Web' },
  ];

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
                <Shield className="w-6 h-6 text-blue-600 flex-shrink-0" /> Admin Panel
              </h2>
            )}
          </div>
          {isSidebarOpen && (
            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-2 -mr-2 text-slate-500 hover:bg-slate-200 hover:text-slate-800 rounded-md transition-colors flex-shrink-0">
              <X className="w-6 h-6" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => { if(window.innerWidth < 768) setIsSidebarOpen(false); }}
                title={!isSidebarOpen ? link.label : undefined}
                className={({ isActive }) =>
                  `p-2.5 rounded-lg flex items-center ${isSidebarOpen ? 'gap-3' : 'justify-center'} transition-colors text-sm ${
                    isActive 
                      ? 'bg-blue-100 text-blue-700 font-medium shadow-sm' 
                      : 'hover:bg-slate-200 text-slate-600 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {isSidebarOpen && <span className="truncate">{link.label}</span>}
              </NavLink>
            );
          })}
        </div>

        <div className={`p-4 border-t border-slate-200 bg-slate-50/50 flex flex-col justify-end gap-3 ${!isSidebarOpen ? 'items-center' : ''}`}>
          <button
            onClick={() => navigate('/')}
            title={!isSidebarOpen ? "Kembali ke Obrolan" : undefined}
            className={`w-full flex items-center justify-center gap-2 text-sm text-blue-700 bg-blue-50 hover:bg-blue-100 p-2.5 rounded-lg transition-colors border border-blue-200 font-medium ${!isSidebarOpen ? 'px-0' : ''}`}
          >
            <ArrowLeft className="w-5 h-5 text-blue-600 flex-shrink-0" /> 
            {isSidebarOpen && <span>Kembali ke Obrolan</span>}
          </button>
          
          <ProfileDropdown 
            profile={profile}
            isSidebarOpen={isSidebarOpen}
            onLogoutClick={signOut}
          />
        </div>
      </div>
    </>
  );
}
