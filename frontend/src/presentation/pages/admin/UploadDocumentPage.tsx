import { useState } from 'react';
import { Upload, File, X, Loader2, CheckCircle2, AlertCircle, Menu } from 'lucide-react';
import { useDocumentUpload } from '../../../use-cases/admin/useDocumentUpload';
import { useDocumentList } from '../../../use-cases/admin/useDocumentList';
import DocumentList from './DocumentList';
import BlockingOverlay from '../../components/ui/BlockingOverlay';
import { useOutletContext } from 'react-router-dom';
import type { AdminOutletContext } from './index';

import DocumentCategoryTabs, { CATEGORY_TABS, type TabCategory } from '../../components/ui/DocumentCategoryTabs';

export default function UploadDocumentPage() {
  const { setIsSidebarOpen } = useOutletContext<AdminOutletContext>();
  const [activeTab, setActiveTab] = useState<TabCategory>('umum');

  const {
    uploadedDocs,
    isLoadingDocs,
    deletingFile,
    fetchDocs,
    deleteDoc
  } = useDocumentList(activeTab);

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
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden mr-3 p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-md transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-slate-800 flex items-center gap-3 truncate">
            <Upload className="w-5 h-5 text-slate-500 hidden sm:block" />
            Manajemen Dokumen
          </h1>
        </header>

        {/* Custom Tabs Navigation */}
        <DocumentCategoryTabs activeTab={activeTab} setActiveTab={setActiveTab} />

        <div className="flex-1 overflow-y-auto p-4 md:p-6 w-full">
          <div className="w-full space-y-6">
            <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-4">
              <h2 className="text-sm font-semibold text-blue-900 mb-1">
                Kategori: {CATEGORY_TABS.find(t => t.id === activeTab)?.label}
              </h2>
              <p className="text-sm text-blue-700">
                Unggah dokumen PDF, DOCX, TXT, CSV, atau MD untuk ditambahkan ke dalam basis pengetahuan AI untuk kategori <strong>{CATEGORY_TABS.find(t => t.id === activeTab)?.label}</strong>.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm w-full">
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
                    <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
                      <File className="w-8 h-8 text-blue-600" />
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
                    onClick={() => uploadFile(activeTab)}
                    disabled={isUploading}
                    className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-all font-semibold flex items-center gap-2 shadow-sm"
                  >
                    {isUploading ? (
                      <><Loader2 className="w-5 h-5 animate-spin" /> {uploadProgress || 'Mengupload...'}</>
                    ) : (
                      <><Upload className="w-5 h-5" /> Upload Dokumen</>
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

