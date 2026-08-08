import React, { useState, useRef, useCallback, useEffect } from 'react';
import axios from 'axios';
import {
  Database, Link, Loader2, CheckCircle2, AlertCircle,
  Upload, FileText, Trash2, FileUp, X, File,
  RefreshCw
} from 'lucide-react';
import { supabase } from '../lib/supabase';

const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:3001/api';

interface SyncResult {
  url: string;
  status: string;
  title?: string;
  chunks_processed?: number;
  error?: string;
}

interface UploadedDoc {
  filename: string;
  file_type: string;
  chunks: number;
  uploaded_at: string;
  storage_path: string;
}

export default function Admin() {
  // --- Sync State ---
  const [baseUrl, setBaseUrl] = useState('https://www.smpsmuhammadiyahkarimun.sch.id/');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResults, setSyncResults] = useState<SyncResult[]>([]);
  const [syncError, setSyncError] = useState('');

  // --- Upload State ---
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [uploadError, setUploadError] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Document List State ---
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [deletingFile, setDeletingFile] = useState('');

  // --- Active Tab ---
  const [activeTab, setActiveTab] = useState<'sync' | 'upload'>('upload');

  // Load uploaded documents on mount
  useEffect(() => {
    fetchUploadedDocs();
  }, []);

  const getHeaders = async () => {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {};
  };

  const fetchUploadedDocs = async () => {
    setIsLoadingDocs(true);
    try {
      const headers = await getHeaders();
      const res = await axios.get(`${API_BASE}/upload-document/list`, { headers });
      setUploadedDocs(res.data.documents || []);
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  // --- Sync Handlers ---
  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!baseUrl.trim() || isSyncing) return;

    setIsSyncing(true);
    setSyncError('');
    setSyncResults([]);

    try {
      const headers = await getHeaders();
      const response = await axios.post(`${API_BASE}/sync-website`, {
        baseUrl: baseUrl.trim()
      }, { headers });
      setSyncResults(response.data.details || []);
    } catch (err: any) {
      console.error('Sync error:', err);
      setSyncError(err.response?.data?.error || err.message || 'Terjadi kesalahan saat sinkronisasi');
    } finally {
      setIsSyncing(false);
    }
  };

  // --- Upload Handlers ---
  const handleFileSelect = (file: File) => {
    const allowedExts = ['.pdf', '.docx', '.txt', '.csv', '.md'];
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedExts.includes(ext)) {
      setUploadError(`Format file tidak didukung: ${ext}. Format yang didukung: ${allowedExts.join(', ')}`);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Ukuran file maksimal 10MB');
      return;
    }
    setSelectedFile(file);
    setUploadError('');
    setUploadResult(null);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleUpload = async () => {
    if (!selectedFile || isUploading) return;

    setIsUploading(true);
    setUploadError('');
    setUploadResult(null);
    setUploadProgress('Mengunggah file...');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      setUploadProgress('Mengekstrak teks dan membuat embedding...');

      const headers = await getHeaders();
      const response = await axios.post(`${API_BASE}/upload-document`, formData, {
        headers: { ...headers, 'Content-Type': 'multipart/form-data' },
        timeout: 600000 // 10 minute timeout for large files
      });

      setUploadResult(response.data);
      setSelectedFile(null);
      setUploadProgress('');

      // Refresh document list
      fetchUploadedDocs();
    } catch (err: any) {
      console.error('Upload error:', err);
      setUploadError(err.response?.data?.error || err.message || 'Gagal mengunggah dokumen');
      setUploadProgress('');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDoc = async (filename: string) => {
    if (!confirm(`Hapus dokumen "${filename}" dari database?`)) return;

    setDeletingFile(filename);
    try {
      const headers = await getHeaders();
      await axios.delete(`${API_BASE}/upload-document/${encodeURIComponent(filename)}`, { headers });
      setUploadedDocs(prev => prev.filter(d => d.filename !== filename));
    } catch (err: any) {
      console.error('Delete error:', err);
      alert('Gagal menghapus dokumen: ' + (err.response?.data?.error || err.message));
    } finally {
      setDeletingFile('');
    }
  };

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

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const totalChunks = syncResults.reduce((acc, curr) => acc + (curr.chunks_processed || 0), 0);
  const successfulPages = syncResults.filter(r => r.status === 'success').length;
  const failedPages = syncResults.filter(r => r.status === 'error').length;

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

        {/* =================== UPLOAD TAB =================== */}
        {activeTab === 'upload' && (
          <>
            {/* Upload Zone */}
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
                {/* Drag & Drop Zone */}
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
                          setSelectedFile(null);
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

                {/* Upload Button */}
                {selectedFile && (
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleUpload}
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

                {/* Upload Result */}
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

                {/* Upload Error */}
                {uploadError && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{uploadError}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Uploaded Documents List */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-blue-100/50 border border-white/60 overflow-hidden">
              <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50/50 p-5 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-500" />
                    Dokumen yang Sudah Diupload
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{uploadedDocs.length} dokumen tersimpan</p>
                </div>
                <button
                  onClick={fetchUploadedDocs}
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
                        <button
                          onClick={() => handleDeleteDoc(doc.filename)}
                          disabled={deletingFile === doc.filename}
                          className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                          title="Hapus dokumen"
                        >
                          {deletingFile === doc.filename ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* =================== SYNC TAB =================== */}
        {activeTab === 'sync' && (
          <>
            {/* Sync Panel */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-blue-100/50 border border-white/60 overflow-hidden">
              <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
                <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <Link className="w-5 h-5 text-blue-600" />
                  Sinkronisasi Website (Web Crawler)
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Sistem akan membaca seluruh halaman website dari URL di bawah ini, mengekstrak isinya, dan menyimpannya ke database AI.
                </p>
              </div>

              <div className="p-6">
                <form onSubmit={handleSync} className="flex gap-3">
                  <input
                    type="url"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    placeholder="Masukkan URL Website (Contoh: https://www.smpsmuhammadiyahkarimun.sch.id/)"
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    disabled={isSyncing}
                    required
                  />
                  <button
                    type="submit"
                    disabled={!baseUrl.trim() || isSyncing}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold flex items-center gap-2 shadow-lg shadow-blue-200 hover:shadow-xl"
                  >
                    {isSyncing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Menyinkronkan...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-5 h-5" />
                        Mulai Sinkronisasi
                      </>
                    )}
                  </button>
                </form>

                {syncError && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{syncError}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sync Results */}
            {syncResults.length > 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-blue-100/50 border border-white/60 overflow-hidden">
                <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50/50 p-5 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800">Hasil Sinkronisasi</h3>
                  <div className="flex gap-4 text-sm font-medium">
                    <span className="text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> {successfulPages} Berhasil
                    </span>
                    {failedPages > 0 && (
                      <span className="text-red-500 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" /> {failedPages} Gagal
                      </span>
                    )}
                    <span className="text-blue-600">{totalChunks} Paragraf</span>
                  </div>
                </div>
                <div className="p-0 max-h-[450px] overflow-y-auto">
                  <table className="w-full text-sm text-left text-slate-500">
                    <thead className="text-xs text-slate-600 uppercase bg-slate-50 sticky top-0">
                      <tr>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3">Judul / URL</th>
                        <th className="px-5 py-3 text-center">Paragraf</th>
                      </tr>
                    </thead>
                    <tbody>
                      {syncResults.map((res, i) => (
                        <tr key={i} className="bg-white border-b border-slate-50 hover:bg-blue-50/30 transition-colors">
                          <td className="px-5 py-3.5">
                            {res.status === 'success' ? (
                              <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                                <CheckCircle2 className="w-4 h-4" /> Sukses
                              </span>
                            ) : res.status === 'skipped' ? (
                              <span className="text-slate-400">Dilewati</span>
                            ) : (
                              <span className="flex items-center gap-1.5 text-red-500 font-medium">
                                <AlertCircle className="w-4 h-4" /> Gagal
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="font-medium text-slate-800 truncate max-w-md" title={res.title || res.url}>
                              {res.title || res.url}
                            </div>
                            {res.status === 'error' && (
                              <div className="text-xs text-red-400 mt-0.5 max-w-md truncate" title={res.error}>
                                {res.error}
                              </div>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-center font-semibold text-slate-700">
                            {res.chunks_processed || 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
