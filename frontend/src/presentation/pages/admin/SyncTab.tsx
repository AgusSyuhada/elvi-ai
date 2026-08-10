import React from 'react';
import { Link, Loader2, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import type { SyncResult } from '../../../core/types/sync';

interface SyncTabProps {
  baseUrl: string;
  setBaseUrl: (url: string) => void;
  isSyncing: boolean;
  syncResults: SyncResult[];
  syncError: string;
  performSync: () => void;
}

export default function SyncTab({
  baseUrl,
  setBaseUrl,
  isSyncing,
  syncResults,
  syncError,
  performSync
}: SyncTabProps) {

  const totalChunks = syncResults.reduce((acc, curr) => acc + (curr.chunks_processed || 0), 0);
  const successfulPages = syncResults.filter(r => r.status === 'success').length;
  const failedPages = syncResults.filter(r => r.status === 'error').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSync();
  };

  return (
    <>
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
          <form onSubmit={handleSubmit} className="flex gap-3">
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
  );
}
