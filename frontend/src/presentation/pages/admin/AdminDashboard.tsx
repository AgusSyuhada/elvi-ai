import { Database, Users, GraduationCap, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  return (
    <div className="flex flex-col h-full bg-white">
      <header className="h-[73px] px-6 bg-white border-b border-slate-200 flex items-center shrink-0">
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-3">
          <LayoutDashboard className="w-5 h-5 text-slate-500" />
          Dashboard Admin
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
            <h2 className="text-lg font-bold text-slate-800">Selamat datang di Panel Admin Elvi-ai.</h2>
            <p className="text-slate-600 mt-1">Gunakan navigasi di samping untuk mengelola pengguna atau menambah basis pengetahuan AI.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/admin/users" className="block group">
              <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center gap-4 hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                  <Users className="w-6 h-6 text-slate-600 group-hover:text-blue-600 transition-colors" />
                </div>
                <div>
                  <p className="text-slate-500 text-sm">Manajemen User</p>
                  <h3 className="text-lg font-bold text-slate-800">Kelola Akses</h3>
                </div>
              </div>
            </Link>

            <Link to="/admin/tendik-siswa" className="block group">
              <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center gap-4 hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                  <GraduationCap className="w-6 h-6 text-slate-600 group-hover:text-emerald-600 transition-colors" />
                </div>
                <div>
                  <p className="text-slate-500 text-sm">Data Tendik & Siswa</p>
                  <h3 className="text-lg font-bold text-slate-800">Upload Data</h3>
                </div>
              </div>
            </Link>

            <Link to="/admin/upload" className="block group">
              <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center gap-4 hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                  <Database className="w-6 h-6 text-slate-600 group-hover:text-indigo-600 transition-colors" />
                </div>
                <div>
                  <p className="text-slate-500 text-sm">Basis Pengetahuan</p>
                  <h3 className="text-lg font-bold text-slate-800">Latih AI</h3>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
