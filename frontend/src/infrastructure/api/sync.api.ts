import apiClient from './api-client';

export const syncWebsiteAPI = async (baseUrl: string) => {
  const response = await apiClient.post('/sync-website', { baseUrl });
  return response.data;
};
