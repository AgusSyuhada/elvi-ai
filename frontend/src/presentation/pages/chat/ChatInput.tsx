import React, { useRef, useState, useEffect } from 'react';
import { Send, Plus, X, FileText, Link as LinkIcon, AlertCircle } from 'lucide-react';
import UrlInputDialog from '../../components/ui/UrlInputDialog';

interface ChatInputProps {
  onSendMessage: (text: string, files?: File[], urls?: string[]) => void;
  disabled: boolean;
}

const MAX_FILES = 3;
const MAX_URLS = 10;
const MAX_FILE_SIZE_MB = 5;

export default function ChatInput({ onSendMessage, disabled }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);
  const [showMenu, setShowMenu] = useState(false);
  const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (alertMsg) {
      const timer = setTimeout(() => setAlertMsg(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [alertMsg]);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 128)}px`;
    }
  };

  const processFiles = (files: File[]) => {
    const validFiles: File[] = [];
    let sizeError = false;
    let typeError = false;

    for (const file of files) {
      // Validate type
      if (!file.name.match(/\.(pdf|doc|docx|xls|xlsx|txt|md|csv)$/i)) {
        typeError = true;
        continue;
      }

      // Validate size
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        sizeError = true;
        continue;
      }
      validFiles.push(file);
    }

    if (typeError && sizeError) {
      setAlertMsg(`Beberapa file ditolak karena format tidak didukung dan ukurannya melebihi ${MAX_FILE_SIZE_MB}MB.`);
    } else if (typeError) {
      setAlertMsg('Beberapa file ditolak. Hanya format dokumen (PDF, DOCX, XLS, TXT, MD, CSV) yang didukung.');
    } else if (sizeError) {
      setAlertMsg(`Beberapa file ditolak karena ukurannya melebihi batas maksimal ${MAX_FILE_SIZE_MB}MB.`);
    }

    setSelectedFiles(prev => {
      const combined = [...prev, ...validFiles];
      if (combined.length > MAX_FILES) {
        setAlertMsg(`Maksimal hanya ${MAX_FILES} dokumen yang diizinkan.`);
        return combined.slice(0, MAX_FILES);
      }
      return combined;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      processFiles(files);
      setShowMenu(false);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUrlSubmit = (url: string) => {
    setIsUrlDialogOpen(false);
    setSelectedUrls(prev => {
      if (prev.length >= MAX_URLS) {
        setAlertMsg(`Maksimal hanya ${MAX_URLS} tautan yang diizinkan.`);
        return prev;
      }
      if (prev.includes(url)) {
        setAlertMsg('Tautan ini sudah ditambahkan.');
        return prev;
      }
      return [...prev, url];
    });
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const removeUrl = (index: number) => {
    setSelectedUrls(prev => prev.filter((_, i) => i !== index));
  };

  // Global drag listener to show overlay
  useEffect(() => {
    const onWindowDragEnter = (e: DragEvent) => {
      // Only show if we're dragging a file
      if (e.dataTransfer?.types.includes('Files')) {
        setIsDragging(true);
      }
    };
    window.addEventListener('dragenter', onWindowDragEnter);
    return () => window.removeEventListener('dragenter', onWindowDragEnter);
  }, []);

  const handleOverlayDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only close if leaving the window (relatedTarget is null)
    if (!e.relatedTarget) {
      setIsDragging(false);
    }
  };

  const handleOverlayDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFiles(files);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && selectedFiles.length === 0 && selectedUrls.length === 0) || disabled) return;

    onSendMessage(
      input.trim(),
      selectedFiles.length > 0 ? selectedFiles : undefined,
      selectedUrls.length > 0 ? selectedUrls : undefined
    );

    setInput('');
    setSelectedFiles([]);
    setSelectedUrls([]);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  return (
    <div
      className="p-4 md:p-6 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)] relative transition-colors"
    >
      {isDragging && (
        <div 
          className="fixed inset-0 z-[100] bg-blue-500/10 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-8"
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={handleOverlayDragLeave}
          onDrop={handleOverlayDrop}
        >
          <div className="w-full h-full border-4 border-blue-500 border-dashed rounded-3xl flex flex-col items-center justify-center bg-blue-50/50 pointer-events-none">
            <div className="bg-white px-8 py-4 rounded-full shadow-lg font-medium text-blue-600 flex items-center gap-3 mb-4 animate-bounce">
              <Plus className="w-6 h-6" />
              <span className="text-xl">Jatuhkan file di sini</span>
            </div>
            <p className="text-blue-600/80 font-medium text-sm">PDF, DOCX, XLS, TXT, CSV, MD (Maks 5 file)</p>
          </div>
        </div>
      )}

      {alertMsg && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <p>{alertMsg}</p>
        </div>
      )}

      {(selectedFiles.length > 0 || selectedUrls.length > 0) && (
        <div className="mb-4 flex flex-wrap gap-3">
          {selectedFiles.map((file, idx) => (
            <div key={`file-${idx}`} className="relative group">
              <div className="w-20 h-20 bg-slate-100 rounded-xl border border-slate-200 flex flex-col items-center justify-center text-xs text-center p-2 overflow-hidden relative shadow-sm hover:border-slate-300 transition-colors">
                <FileText className="w-6 h-6 text-slate-400 mb-1" />
                <span className="w-full truncate px-1 text-[10px] font-medium text-slate-600" title={file.name}>
                  {file.name}
                </span>
                <span className="text-[9px] text-slate-400 mt-0.5">{(file.size / 1024 / 1024).toFixed(1)}MB</span>
              </div>
              <button
                onClick={() => removeFile(idx)}
                className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-md hover:bg-red-500"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {selectedUrls.map((url, idx) => (
            <div key={`url-${idx}`} className="relative group">
              <div className="w-20 h-20 bg-blue-50 rounded-xl border border-blue-100 flex flex-col items-center justify-center text-xs text-center p-2 overflow-hidden relative shadow-sm hover:border-blue-200 transition-colors">
                <LinkIcon className="w-6 h-6 text-blue-500 mb-1" />
                <span className="w-full truncate px-1 text-[10px] font-medium text-blue-700" title={url}>
                  Tautan
                </span>
                <span className="text-[9px] text-blue-400 mt-0.5 max-w-[60px] truncate">{new URL(url).hostname}</span>
              </div>
              <button
                onClick={() => removeUrl(idx)}
                className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-md hover:bg-red-500"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSend} className="w-full relative flex items-end gap-3">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.md,.csv"
          multiple
        />

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            disabled={disabled}
            className={`h-[52px] w-[52px] rounded-2xl flex items-center justify-center transition-colors flex-shrink-0 border ${showMenu ? 'bg-blue-50 text-blue-600 border-blue-200' : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50 border-slate-200'}`}
          >
            <Plus className={`w-6 h-6 transition-transform duration-200 ${showMenu ? 'rotate-45' : ''}`} />
          </button>

          {showMenu && (
            <div className="absolute bottom-full left-0 mb-3 bg-white border border-slate-200 rounded-xl shadow-lg py-2 w-48 z-50 animate-in fade-in slide-in-from-bottom-2">
              <button
                type="button"
                onClick={() => { fileInputRef.current?.click(); setShowMenu(false); }}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                Dokumen
              </button>
              <button
                type="button"
                onClick={() => { setIsUrlDialogOpen(true); setShowMenu(false); }}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                  <LinkIcon className="w-4 h-4" />
                </div>
                Tautan (URL)
              </button>
            </div>
          )}
        </div>

        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInput}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend(e);
            }
          }}
          placeholder={isDragging ? 'Lepaskan untuk mengunggah' : 'Ketik pesan Anda di sini...'}
          className="flex-1 min-h-[52px] text-sm px-4 py-3 bg-white border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none shadow-sm overflow-y-auto"
          style={{ maxHeight: '128px' }}
          disabled={disabled}
          rows={1}
        />
        <button
          type="submit"
          disabled={(!input.trim() && selectedFiles.length === 0 && selectedUrls.length === 0) || disabled}
          className="bg-blue-600 text-white h-[52px] w-[52px] rounded-2xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center justify-center flex-shrink-0"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
      <div className="text-center mt-3 text-xs text-slate-400">
        Elvi dapat membuat kesalahan. Harap periksa kembali informasi penting.
      </div>

      <UrlInputDialog
        isOpen={isUrlDialogOpen}
        onClose={() => setIsUrlDialogOpen(false)}
        onSubmit={handleUrlSubmit}
      />
    </div>
  );
}
