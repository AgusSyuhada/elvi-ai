import { useState, useCallback, useEffect } from 'react';
import type { SyncResult } from '../../core/types/sync';
import { syncWebsiteAPI, listSyncedWebsitesAPI, deleteSyncedWebsiteAPI } from '../../infrastructure/api/sync.api';

export interface SyncedWebsite {
  url: string;
  title: string;
  chunks_processed: number;
}

export function useWebsiteSync() {
  const [baseUrl, setBaseUrl] = useState('https://www.smpsmuhammadiyahkarimun.sch.id/');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResults, setSyncResults] = useState<SyncResult[]>([]);
  const [syncError, setSyncError] = useState('');
  
  const [syncedWebsites, setSyncedWebsites] = useState<SyncedWebsite[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [deletingUrl, setDeletingUrl] = useState('');

  const fetchSyncedWebsites = useCallback(async () => {
    setIsLoadingList(true);
    try {
      const data = await listSyncedWebsitesAPI();
      setSyncedWebsites(data.websites || []);
    } catch (error) {
      console.error('Failed to fetch synced websites:', error);
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetchSyncedWebsites();
  }, [fetchSyncedWebsites]);

  const performSync = async () => {
    if (!baseUrl.trim() || isSyncing) return;

    setIsSyncing(true);
    setSyncError('');
    setSyncResults([]);

    try {
      const data = await syncWebsiteAPI(baseUrl.trim());
      setSyncResults(data.details || []);
      await fetchSyncedWebsites();
    } catch (err: any) {
      console.error('Sync error:', err);
      setSyncError(err.response?.data?.error || err.message || 'Terjadi kesalahan saat sinkronisasi');
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteWebsite = async (url: string) => {
    if (!confirm(`Hapus data website "${url}" dari database?`)) return;

    setDeletingUrl(url);
    try {
      await deleteSyncedWebsiteAPI(url);
      setSyncedWebsites(prev => prev.filter(w => w.url !== url));
    } catch (err: any) {
      console.error('Delete error:', err);
      alert('Gagal menghapus website: ' + (err.response?.data?.error || err.message));
    } finally {
      setDeletingUrl('');
    }
  };

  return {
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
  };
}
