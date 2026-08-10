import { useState, useEffect } from 'react';
import type { UploadedDoc } from '../../core/types/document';
import { fetchUploadedDocsAPI, deleteDocumentAPI } from '../../infrastructure/api/document.api';

export function useDocumentList(category?: string) {
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [deletingFile, setDeletingFile] = useState('');

  const fetchDocs = async () => {
    setIsLoadingDocs(true);
    try {
      const data = await fetchUploadedDocsAPI(category);
      setUploadedDocs(data.documents || []);
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [category]);

  const deleteDoc = async (filename: string) => {
    setDeletingFile(filename);
    try {
      await deleteDocumentAPI(filename);
      setUploadedDocs(prev => prev.filter(d => d.filename !== filename));
    } catch (err: any) {
      console.error('Delete error:', err);
      // alert('Gagal menghapus dokumen: ' + (err.response?.data?.error || err.message));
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
