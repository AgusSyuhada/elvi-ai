import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, GraduationCap, Upload, Link as LinkIcon, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

export default function AdminSidebar() {
  const { signOut } = useAuth();

  const links = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/admin/users', icon: Users, label: 'Manajemen User' },
    { to: '/admin/tendik-siswa', icon: GraduationCap, label: 'Tendik & Siswa' },
    { to: '/admin/upload', icon: Upload, label: 'Upload Dokumen' },
    { to: '/admin/sync', icon: LinkIcon, label: 'Sinkronisasi Web' },
  ];

  return (
    <div className="w-64 bg-slate-900 h-screen flex flex-col text-slate-300">
      <div className="h-[73px] flex items-center px-6 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2 text-white">
          <Shield className="w-6 h-6 text-blue-500" />
          <span className="font-bold text-lg">Admin Panel</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4">
        <div className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                      : 'hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </NavLink>
            );
          })}
        </div>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={() => signOut()}
          className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-slate-400 hover:bg-slate-800 hover:text-white transition-all font-medium"
        >
          <LogOut className="w-5 h-5" />
          Keluar Admin
        </button>
      </div>
    </div>
  );
}
