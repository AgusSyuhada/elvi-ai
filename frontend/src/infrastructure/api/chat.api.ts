import apiClient from './api-client';

export const sendChatMessageAPI = async (query: string, history: any[], userProfile: any) => {
  const response = await apiClient.post('/chat', {
    query,
    history,
    userProfile
  });
  return response.data;
};
