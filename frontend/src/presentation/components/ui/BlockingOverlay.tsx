import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface BlockingOverlayProps {
  isBlocking: boolean;
  message?: string;
}

export default function BlockingOverlay({ isBlocking, message = 'Memproses data...' }: BlockingOverlayProps) {
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isBlocking) {
        e.preventDefault();
        e.returnValue = ''; // Required for modern browsers to show the default warning
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isBlocking]);

  if (!isBlocking) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white p-8 rounded-2xl shadow-2xl flex flex-col items-center max-w-sm w-full mx-4 text-center">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <h3 className="text-xl font-bold text-slate-800 mb-2">Harap Tunggu</h3>
        <p className="text-slate-600 mb-6">{message}</p>
        <p className="text-xs text-red-500 font-medium px-4 py-2 bg-red-50 rounded-lg border border-red-100">
          Mohon jangan menutup atau me-refresh halaman ini hingga proses selesai.
        </p>
      </div>
    </div>
  );
}
