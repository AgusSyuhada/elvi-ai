import { useState } from 'react';
import type { SyncResult } from '../../core/types/sync';
import { syncWebsiteAPI } from '../../infrastructure/api/sync.api';

export function useWebsiteSync() {
  const [baseUrl, setBaseUrl] = useState('https://www.smpsmuhammadiyahkarimun.sch.id/');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResults, setSyncResults] = useState<SyncResult[]>([]);
  const [syncError, setSyncError] = useState('');

  const performSync = async () => {
    if (!baseUrl.trim() || isSyncing) return;

    setIsSyncing(true);
    setSyncError('');
    setSyncResults([]);

    try {
      const data = await syncWebsiteAPI(baseUrl.trim());
      setSyncResults(data.details || []);
    } catch (err: any) {
      console.error('Sync error:', err);
      setSyncError(err.response?.data?.error || err.message || 'Terjadi kesalahan saat sinkronisasi');
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    baseUrl,
    setBaseUrl,
    isSyncing,
    syncResults,
    syncError,
    performSync
  };
}
