import { useState } from 'react';
import { GraduationCap, Upload, File, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useDocumentUpload } from '../../../use-cases/admin/useDocumentUpload';
import { useDocumentList } from '../../../use-cases/admin/useDocumentList';
import DocumentList from './DocumentList';
import BlockingOverlay from '../../components/ui/BlockingOverlay';

export default function TendikSiswaManagement() {
  const [category, setCategory] = useState<'tendik' | 'siswa'>('siswa');

  const {
    uploadedDocs,
    isLoadingDocs,
    deletingFile,
    fetchDocs,
    deleteDoc
  } = useDocumentList();

  const {
    selectedFile,
    isUploading,
    uploadProgress,
    uploadResult,
    uploadError,
    handleFileSelect,
    uploadFile,
    clearSelection
  } = useDocumentUpload(fetchDocs);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <>
      <BlockingOverlay isBlocking={isUploading} message={uploadProgress || 'Sedang memproses dokumen...'} />
      <div className="flex flex-col h-full bg-white w-full">
        <header className="h-[73px] px-4 md:px-6 bg-white border-b border-slate-200 flex items-center shrink-0">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-3 truncate">
          <GraduationCap className="w-5 h-5 text-slate-500 hidden sm:block" />
          Manajemen Data Tendik & Siswa
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 w-full">
        <div className="w-full space-y-6">
          <p className="text-slate-600">
            Upload dokumen profil, pedoman, atau data khusus terkait Tendik dan Siswa.
          </p>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Kategori Data</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer p-3 border rounded-lg hover:bg-slate-50 transition-colors">
                  <input type="radio" value="siswa" checked={category === 'siswa'} onChange={() => setCategory('siswa')} className="w-4 h-4 text-emerald-600 focus:ring-emerald-500" />
                  <span className="font-medium text-slate-700">Siswa</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-3 border rounded-lg hover:bg-slate-50 transition-colors">
                  <input type="radio" value="tendik" checked={category === 'tendik'} onChange={() => setCategory('tendik')} className="w-4 h-4 text-emerald-600 focus:ring-emerald-500" />
                  <span className="font-medium text-slate-700">Tenaga Pendidik (Tendik)</span>
                </label>
              </div>
            </div>

            <div className="relative border-2 border-dashed border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors rounded-xl p-10 text-center">
              <input
                type="file"
                accept=".pdf,.docx,.txt,.csv,.md"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              {selectedFile ? (
                <div className="space-y-3 pointer-events-none">
                  <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center">
                    <File className="w-8 h-8 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{selectedFile.name}</p>
                    <p className="text-sm text-slate-500">{formatFileSize(selectedFile.size)}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 pointer-events-none">
                  <div className="w-16 h-16 mx-auto bg-white rounded-full border shadow-sm flex items-center justify-center">
                    <Upload className="w-8 h-8 text-slate-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700">Klik atau drag & drop file di sini</p>
                    <p className="text-sm text-slate-500 mt-1">PDF, DOCX, TXT, CSV, MD — Maks. 10MB</p>
                  </div>
                </div>
              )}
            </div>

            {selectedFile && (
              <div className="mt-6 flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                <button
                  onClick={clearSelection}
                  className="text-sm font-medium text-slate-600 hover:text-red-600 transition-colors flex items-center gap-2"
                >
                  <X className="w-4 h-4" /> Batal
                </button>
                <button
                  onClick={() => uploadFile(category)}
                  disabled={isUploading}
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-all font-semibold flex items-center gap-2 shadow-sm"
                >
                  {isUploading ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> {uploadProgress || 'Mengupload...'}</>
                  ) : (
                    <><Upload className="w-5 h-5" /> Upload Data {category === 'siswa' ? 'Siswa' : 'Tendik'}</>
                  )}
                </button>
              </div>
            )}

            {uploadResult && (
              <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-emerald-800">
                    <p className="font-semibold">{uploadResult.message}</p>
                    <p>File berhasil dimasukkan ke kategori: <strong className="capitalize">{category}</strong></p>
                  </div>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm">{uploadError}</p>
              </div>
            )}
          </div>
          
          <DocumentList
            uploadedDocs={uploadedDocs}
            isLoadingDocs={isLoadingDocs}
            deletingFile={deletingFile}
            fetchDocs={fetchDocs}
            deleteDoc={deleteDoc}
          />
        </div>
      </div>
    </div>
    </>
  );
}
