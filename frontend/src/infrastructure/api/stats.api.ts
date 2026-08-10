import apiClient from './api-client';

export const fetchDashboardStatsAPI = async () => {
  const response = await apiClient.get('/stats/dashboard');
  return response.data;
};
