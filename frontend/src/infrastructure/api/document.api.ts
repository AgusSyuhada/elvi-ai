import apiClient from './api-client';

export const uploadDocumentAPI = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post('/upload-document', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 600000 
  });
  return response.data;
};

export const fetchUploadedDocsAPI = async () => {
  const response = await apiClient.get('/upload-document/list');
  return response.data;
};

export const deleteDocumentAPI = async (filename: string) => {
  const response = await apiClient.delete(`/upload-document/${encodeURIComponent(filename)}`);
  return response.data;
};
