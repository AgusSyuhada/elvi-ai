import React, { useRef, useCallback, useState } from 'react';
import { Upload, FileUp, File, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface UploadTabProps {
  selectedFile: File | null;
  isUploading: boolean;
  uploadProgress: string;
  uploadResult: any;
  uploadError: string;
  handleFileSelect: (file: File) => void;
  uploadFile: () => void;
  clearSelection: () => void;
}

export default function UploadTab({
  selectedFile,
  isUploading,
  uploadProgress,
  uploadResult,
  uploadError,
  handleFileSelect,
  uploadFile,
  clearSelection
}: UploadTabProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-blue-100/50 border border-white/60 overflow-hidden">
      <div className="border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-teal-50 p-5">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <FileUp className="w-5 h-5 text-emerald-600" />
          Upload Dokumen
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Upload file PDF, DOCX, TXT, CSV, atau MD untuk ditambahkan ke database pengetahuan AI.
        </p>
      </div>

      <div className="p-6">
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
            isDragOver
              ? 'border-emerald-400 bg-emerald-50/50 scale-[1.01]'
              : selectedFile
                ? 'border-emerald-300 bg-emerald-50/30'
                : 'border-slate-200 bg-slate-50/50 hover:border-emerald-300 hover:bg-emerald-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.csv,.md"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
            className="hidden"
          />

          {selectedFile ? (
            <div className="space-y-3">
              <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-2xl flex items-center justify-center">
                <File className="w-8 h-8 text-emerald-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">{selectedFile.name}</p>
                <p className="text-sm text-slate-500">{formatFileSize(selectedFile.size)}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  clearSelection();
                }}
                className="inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700 transition-colors"
              >
                <X className="w-4 h-4" /> Hapus pilihan
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-16 h-16 mx-auto bg-slate-100 rounded-2xl flex items-center justify-center">
                <Upload className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <p className="font-semibold text-slate-600">
                  Drag & drop file di sini, atau <span className="text-emerald-600">browse</span>
                </p>
                <p className="text-sm text-slate-400 mt-1">
                  PDF, DOCX, TXT, CSV, MD — Maks. 10MB
                </p>
              </div>
            </div>
          )}
        </div>

        {selectedFile && (
          <div className="mt-4 flex justify-end">
            <button
              onClick={(e) => { e.stopPropagation(); uploadFile(); }}
              disabled={isUploading}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-8 py-3 rounded-xl hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold flex items-center gap-2 shadow-lg shadow-emerald-200 hover:shadow-xl"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {uploadProgress || 'Memproses...'}
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Upload & Proses
                </>
              )}
            </button>
          </div>
        )}

        {uploadResult && (
          <div className="mt-4 p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-emerald-800">{uploadResult.message}</p>
                <div className="mt-2 text-emerald-700 space-y-0.5">
                  <p>📄 File: <strong>{uploadResult.details?.filename}</strong></p>
                  <p>📦 Total chunks: <strong>{uploadResult.details?.total_chunks}</strong></p>
                  <p>✅ Berhasil di-embed: <strong>{uploadResult.details?.chunks_embedded}</strong></p>
                  {uploadResult.details?.storage_path && (
                    <p>☁️ Tersimpan di Supabase Storage</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {uploadError && (
          <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="text-sm">{uploadError}</p>
          </div>
        )}
      </div>
    </div>
  );
}
