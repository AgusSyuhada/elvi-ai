import { useAuth } from '../../context/AuthContext';
import { Bot, LogIn, User } from 'lucide-react';

export default function LandingPage() {
  const { signInWithGoogle, signInAsGuest } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 space-y-8 text-center border border-slate-100">
        
        <div className="space-y-3">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-blue-600">
            <Bot className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Elvi-ai</h1>
          <p className="text-sm text-slate-500">
            Asisten Virtual Cerdas SMPS Muhammadiyah Karimun
          </p>
        </div>

        <div className="space-y-3 pt-4">
          <button 
            onClick={signInWithGoogle}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors shadow-lg shadow-blue-200"
          >
            <LogIn className="w-4 h-4" />
            Login dengan Google
          </button>
          
          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink-0 mx-4 text-slate-400 text-xs uppercase tracking-wider font-semibold">atau</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <button 
            onClick={signInAsGuest}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors"
          >
            <User className="w-4 h-4" />
            Lanjutkan sebagai Tamu
          </button>
        </div>

        <div className="text-xs text-slate-400 pt-4 leading-relaxed">
          Gunakan email <strong>@smp.belajar.id</strong> untuk akun siswa, dan <strong>@guru.smp.belajar.id</strong> untuk akun guru.
        </div>
      </div>
    </div>
  );
}
