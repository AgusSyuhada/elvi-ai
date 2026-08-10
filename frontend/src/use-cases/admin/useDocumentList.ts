import { useState, useEffect } from 'react';
import type { UploadedDoc } from '../../core/types/document';
import { fetchUploadedDocsAPI, deleteDocumentAPI } from '../../infrastructure/api/document.api';

export function useDocumentList() {
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [deletingFile, setDeletingFile] = useState('');

  const fetchDocs = async () => {
    setIsLoadingDocs(true);
    try {
      const data = await fetchUploadedDocsAPI();
      setUploadedDocs(data.documents || []);
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const deleteDoc = async (filename: string) => {
    if (!confirm(`Hapus dokumen "${filename}" dari database?`)) return;

    setDeletingFile(filename);
    try {
      await deleteDocumentAPI(filename);
      setUploadedDocs(prev => prev.filter(d => d.filename !== filename));
    } catch (err: any) {
      console.error('Delete error:', err);
      alert('Gagal menghapus dokumen: ' + (err.response?.data?.error || err.message));
    } finally {
      setDeletingFile('');
    }
  };

  return {
    uploadedDocs,
    isLoadingDocs,
    deletingFile,
    fetchDocs,
    deleteDoc
  };
}
