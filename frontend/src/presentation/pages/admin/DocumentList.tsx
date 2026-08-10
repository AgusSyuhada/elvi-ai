import React, { useState } from 'react';
import { FileText, RefreshCw, Loader2, Trash2, Eye, X } from 'lucide-react';
import type { UploadedDoc } from '../../../core/types/document';
import { previewDocumentAPI } from '../../../infrastructure/api/document.api';

interface DocumentListProps {
  uploadedDocs: UploadedDoc[];
  isLoadingDocs: boolean;
  deletingFile: string;
  fetchDocs: () => void;
  deleteDoc: (filename: string) => void;
}

export default function DocumentList({
  uploadedDocs,
  isLoadingDocs,
  deletingFile,
  fetchDocs,
  deleteDoc
}: DocumentListProps) {
  const [previewData, setPreviewData] = useState<{ filename: string; text: string } | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case '.pdf': return '📄';
      case '.docx': return '📝';
      case '.txt': return '📃';
      case '.csv': return '📊';
      case '.md': return '📋';
      default: return '📎';
    }
  };

  const handlePreview = async (filename: string) => {
    setIsPreviewLoading(true);
    try {
      const data = await previewDocumentAPI(filename);
      setPreviewData({ filename, text: data.text });
    } catch (err: any) {
      alert('Gagal mengambil preview: ' + (err.message || 'Error'));
    } finally {
      setIsPreviewLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-blue-100/50 border border-white/60 overflow-hidden mt-6">
        <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50/50 p-5 flex justify-between items-center">
          <div>
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" />
              Dokumen yang Sudah Diupload
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">{uploadedDocs.length} dokumen tersimpan</p>
          </div>
          <button
            onClick={fetchDocs}
            disabled={isLoadingDocs}
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingDocs ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="p-4">
          {isLoadingDocs ? (
            <div className="text-center py-8 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              <p className="text-sm">Memuat daftar dokumen...</p>
            </div>
          ) : uploadedDocs.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Belum ada dokumen yang diupload</p>
            </div>
          ) : (
            <div className="space-y-2">
              {uploadedDocs.map((doc, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50/80 rounded-xl hover:bg-slate-100/80 transition-colors group">
                  <span className="text-2xl">{getFileIcon(doc.file_type)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 truncate">{doc.filename}</p>
                    <p className="text-xs text-slate-400">
                      {doc.chunks} chunks • {doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button
                      onClick={() => handlePreview(doc.filename)}
                      disabled={isPreviewLoading}
                      className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                      title="Lihat Teks"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteDoc(doc.filename)}
                      disabled={deletingFile === doc.filename}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      title="Hapus dokumen"
                    >
                      {deletingFile === doc.filename ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {previewData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/80">
              <h3 className="font-semibold text-slate-800 truncate pr-4">
                Preview: {previewData.filename}
              </h3>
              <button
                onClick={() => setPreviewData(null)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto bg-slate-50 text-sm text-slate-700 whitespace-pre-wrap font-mono leading-relaxed">
              {previewData.text}
            </div>
            <div className="p-4 border-t border-slate-100 bg-white flex justify-end">
              <button
                onClick={() => setPreviewData(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 font-medium transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Loading Overlay for Preview */}
      {isPreviewLoading && !previewData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            <p className="text-sm font-medium text-slate-600">Memuat preview...</p>
          </div>
        </div>
      )}
    </>
  );
}
