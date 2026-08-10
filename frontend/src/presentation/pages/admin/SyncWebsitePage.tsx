import { Link as LinkIcon, Globe, Loader2, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useWebsiteSync } from '../../../use-cases/admin/useWebsiteSync';

export default function SyncWebsitePage() {
  const {
    baseUrl,
    setBaseUrl,
    isSyncing,
    syncResults,
    syncError,
    performSync,
    syncedWebsites,
    isLoadingList,
    deletingUrl,
    fetchSyncedWebsites,
    deleteWebsite
  } = useWebsiteSync();

  return (
    <div className="flex flex-col h-full bg-white">
      <header className="h-[73px] px-6 bg-white border-b border-slate-200 flex items-center shrink-0">
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-3">
          <LinkIcon className="w-5 h-5 text-slate-500" />
          Sinkronisasi Website
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <p className="text-slate-600">
            Masukkan URL website sekolah untuk disinkronisasi ke dalam basis pengetahuan AI. AI akan mempelajari halaman-halaman yang terkait.
          </p>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2 mb-4">
              <Globe className="w-5 h-5 text-blue-600" />
              Website URL
            </h2>

            <div className="flex flex-col md:flex-row gap-3">
              <input
                type="url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://example.com"
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-700"
              />
              <button
                onClick={performSync}
                disabled={isSyncing || !baseUrl.trim()}
                className="bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold flex items-center justify-center gap-2 shrink-0 shadow-sm"
              >
                {isSyncing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Menyinkronisasi...
                  </>
                ) : (
                  <>
                    <LinkIcon className="w-5 h-5" />
                    Mulai Sinkronisasi
                  </>
                )}
              </button>
            </div>

            {syncResults.length > 0 && (
              <div className="mt-6 space-y-3">
                <h3 className="font-semibold text-slate-800">Hasil Sinkronisasi:</h3>
                <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                  {syncResults.map((result, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg border flex items-start gap-3 ${
                        result.status === 'success' 
                          ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                          : result.status === 'skipped'
                            ? 'bg-amber-50 border-amber-100 text-amber-800'
                            : 'bg-red-50 border-red-100 text-red-800'
                      }`}
                    >
                      {result.status === 'success' ? (
                        <CheckCircle2 className="w-5 h-5 mt-0.5 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-5 h-5 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate" title={result.url}>
                          {result.url}
                        </p>
                        <div className="text-xs mt-1 opacity-80">
                          {result.status === 'success' && `Berhasil: ${result.chunks_processed} chunks diproses`}
                          {result.status === 'skipped' && `Dilewati: ${result.reason}`}
                          {result.status === 'error' && `Gagal: ${result.error}`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {syncError && (
              <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm">{syncError}</p>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mt-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <LinkIcon className="w-5 h-5 text-slate-500" />
                Daftar Website Tersinkronisasi
              </h2>
              <button
                onClick={fetchSyncedWebsites}
                disabled={isLoadingList}
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Loader2 className={`w-4 h-4 ${isLoadingList ? 'animate-spin' : 'hidden'}`} />
                Refresh
              </button>
            </div>

            {isLoadingList ? (
              <div className="text-center py-8 text-slate-400">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                <p className="text-sm">Memuat daftar website...</p>
              </div>
            ) : syncedWebsites.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <Globe className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Belum ada website yang disinkronisasi</p>
              </div>
            ) : (
              <div className="space-y-2">
                {syncedWebsites.map((site, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-lg hover:border-slate-200 transition-colors group">
                    <div className="flex items-center gap-3 min-w-0">
                      <Globe className="w-5 h-5 text-slate-400 shrink-0" />
                      <div className="truncate">
                        <p className="font-medium text-slate-700 truncate">{site.url}</p>
                        <p className="text-xs text-slate-500">{site.chunks_processed} chunks diproses</p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteWebsite(site.url)}
                      disabled={deletingUrl === site.url}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 shrink-0"
                      title="Hapus website dari database"
                    >
                      {deletingUrl === site.url ? (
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
      </div>
    </div>
  );
}
