import apiClient from './api-client';

export const uploadDocumentAPI = async (file: File, category: string = 'umum') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('category', category);
  const response = await apiClient.post('/upload-document', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 600000 
  });
  return response.data;
};

export const fetchUploadedDocsAPI = async (category?: string) => {
  const url = category ? `/upload-document/list?category=${category}` : '/upload-document/list';
  const response = await apiClient.get(url);
  return response.data;
};

export const deleteDocumentAPI = async (filename: string) => {
  const response = await apiClient.delete(`/upload-document/${encodeURIComponent(filename)}`);
  return response.data;
};

export const previewDocumentAPI = async (filename: string) => {
  const response = await apiClient.get(`/upload-document/${encodeURIComponent(filename)}/preview`);
  return response.data;
};
