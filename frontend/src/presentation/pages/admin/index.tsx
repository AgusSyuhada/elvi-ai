import { useState } from 'react';
import { Database, Upload, Link } from 'lucide-react';
import { useDocumentUpload } from '../../../use-cases/admin/useDocumentUpload';
import { useDocumentList } from '../../../use-cases/admin/useDocumentList';
import { useWebsiteSync } from '../../../use-cases/admin/useWebsiteSync';
import UploadTab from './UploadTab';
import SyncTab from './SyncTab';
import DocumentList from './DocumentList';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'upload' | 'sync'>('upload');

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

  const {
    baseUrl,
    setBaseUrl,
    isSyncing,
    syncResults,
    syncError,
    performSync
  } = useWebsiteSync();

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-blue-100/50 p-6 border border-white/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                <Database className="w-5 h-5 text-white" />
              </div>
              Admin Panel Elvi-ai
            </h1>
            <p className="text-slate-500 mt-1 md:ml-[52px]">Kelola pengetahuan dan data chatbot</p>
          </div>
          <button
            onClick={() => window.location.href = '/'}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium rounded-xl transition-colors border border-slate-200"
          >
            Kembali ke Chat
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-blue-100/50 border border-white/60 p-1.5 flex gap-1.5">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
              activeTab === 'upload'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-200'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <Upload className="w-4 h-4" />
            Upload Dokumen
          </button>
          <button
            onClick={() => setActiveTab('sync')}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
              activeTab === 'sync'
                ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-200'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <Link className="w-4 h-4" />
            Sinkronisasi Website
          </button>
        </div>

        {/* Content Tabs */}
        {activeTab === 'upload' && (
          <>
            <UploadTab
              selectedFile={selectedFile}
              isUploading={isUploading}
              uploadProgress={uploadProgress}
              uploadResult={uploadResult}
              uploadError={uploadError}
              handleFileSelect={handleFileSelect}
              uploadFile={uploadFile}
              clearSelection={clearSelection}
            />
            <DocumentList
              uploadedDocs={uploadedDocs}
              isLoadingDocs={isLoadingDocs}
              deletingFile={deletingFile}
              fetchDocs={fetchDocs}
              deleteDoc={deleteDoc}
            />
          </>
        )}

        {activeTab === 'sync' && (
          <SyncTab
            baseUrl={baseUrl}
            setBaseUrl={setBaseUrl}
            isSyncing={isSyncing}
            syncResults={syncResults}
            syncError={syncError}
            performSync={performSync}
          />
        )}
      </div>
    </div>
  );
}
