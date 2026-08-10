import apiClient from './api-client';

export const syncWebsiteAPI = async (baseUrl: string) => {
  const response = await apiClient.post('/sync-website', { baseUrl });
  return response.data;
};

export const listSyncedWebsitesAPI = async () => {
  const response = await apiClient.get('/sync-website/list');
  return response.data;
};

export const deleteSyncedWebsiteAPI = async (url: string) => {
  const response = await apiClient.delete(`/sync-website?url=${encodeURIComponent(url)}`);
  return response.data;
};
