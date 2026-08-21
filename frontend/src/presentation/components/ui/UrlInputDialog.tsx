import React, { useState, useEffect } from 'react';
import { X, Link as LinkIcon, Plus } from 'lucide-react';

interface UrlInputDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (url: string) => void;
}

export default function UrlInputDialog({ isOpen, onClose, onSubmit }: UrlInputDialogProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setUrl('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Tautan tidak boleh kosong.');
      return;
    }
    
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setError('Tautan tidak valid. Harus diawali dengan http:// atau https://');
      return;
    }

    onSubmit(trimmed);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-slate-800 font-semibold">
            <div className="bg-blue-50 p-1.5 rounded-lg text-blue-600">
              <LinkIcon className="w-5 h-5" />
            </div>
            Tambahkan Tautan
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-5">
          <div className="mb-4">
            <label htmlFor="url-input" className="block text-sm font-medium text-slate-700 mb-1.5">
              URL
            </label>
            <input
              id="url-input"
              type="text"
              autoFocus
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError('');
              }}
              placeholder="https://contoh.com/artikel"
              className={`w-full px-4 py-2.5 rounded-xl border outline-none transition-all ${
                error 
                  ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' 
                  : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
              }`}
            />
            {error && <p className="text-red-500 text-xs mt-1.5 font-medium">{error}</p>}
          </div>
          
          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Tambahkan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
