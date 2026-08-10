import { useState, useEffect } from 'react';
import { fetchDashboardStatsAPI } from '../../infrastructure/api/stats.api';

export function useDashboardStats() {
  const [stats, setStats] = useState<{
    totalUsers: number;
    totalDocuments: number;
    totalWebsites: number;
    chartData: any[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await fetchDashboardStatsAPI();
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  return { stats, isLoading };
}
