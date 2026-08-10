import { useState } from 'react';
import { uploadDocumentAPI } from '../../infrastructure/api/document.api';

export function useDocumentUpload(onSuccess: () => void) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [uploadError, setUploadError] = useState('');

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

  const uploadFile = async (category: string = 'umum') => {
    if (!selectedFile || isUploading) return;

    setIsUploading(true);
    setUploadError('');
    setUploadResult(null);
    setUploadProgress('Mengekstrak teks dan membuat embedding...');

    try {
      const data = await uploadDocumentAPI(selectedFile, category);
      setUploadResult(data);
      setSelectedFile(null);
      setUploadProgress('');
      onSuccess();
    } catch (err: any) {
      console.error('Upload error:', err);
      setUploadError(err.response?.data?.error || err.message || 'Gagal mengunggah dokumen');
      setUploadProgress('');
    } finally {
      setIsUploading(false);
    }
  };

  const clearSelection = () => setSelectedFile(null);

  return {
    selectedFile,
    isUploading,
    uploadProgress,
    uploadResult,
    uploadError,
    handleFileSelect,
    uploadFile,
    clearSelection
  };
}
