import apiClient from './api-client';

export const sendChatMessageAPI = async (
  query: string, 
  history: any[], 
  userProfile: any,
  options?: { sessionId?: string; attachments?: { url?: string; type: string; name: string }[] }
) => {
  const response = await apiClient.post('/chat', {
    query,
    history,
    userProfile,
    sessionId: options?.sessionId,
    attachments: options?.attachments
  });
  return response.data;
};
