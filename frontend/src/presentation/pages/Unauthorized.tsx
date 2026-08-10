import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 space-y-6 text-center border border-slate-100">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-500">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Akses Ditolak</h1>
          <p className="text-sm text-slate-500 mt-3 leading-relaxed">
            Maaf, Anda tidak memiliki izin (otorisasi) untuk mengakses halaman ini. Halaman ini hanya diperuntukkan bagi Administrator.
          </p>
        </div>
        <div className="pt-4">
          <button 
            onClick={() => navigate('/')}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors shadow-lg shadow-slate-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Chat
          </button>
        </div>
      </div>
    </div>
  );
}
