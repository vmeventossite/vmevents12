import { useState, useEffect } from 'react';
import { analyticsApi } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';

export function useTrafficData() {
  const [metrics, setMetrics] = useState({
    liveCount: 0,
    last10m: 0,
    last30m: 0,
    last60m: 0,
    last12h: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastFetchTime, setLastFetchTime] = useState<Date | null>(null);

  // Function to fetch visitor metrics with better error handling
  const fetchVisitorMetrics = async () => {
    try {
      setIsLoading(true);
      const now = new Date();
      setLastFetchTime(now);
      
      // Definir os intervalos de tempo para cada métrica
      const liveTime = new Date(now.getTime() - 30000); // Últimos 30 segundos
      const time10m = new Date(now.getTime() - 10 * 60000); // Últimos 10 minutos
      const time30m = new Date(now.getTime() - 30 * 60000); // Últimos 30 minutos
      const time60m = new Date(now.getTime() - 60 * 60000); // Últimos 60 minutos
      const time12h = new Date(now.getTime() - 12 * 60 * 60000); // Últimas 12 horas
      
      // Use the analytics API to fetch visitor data
      // Note: This is a simplified implementation - you might want to enhance the API
      // to support time range filtering for more accurate metrics
      const visits: any[] = await analyticsApi.getVisits(1000);
      
      // Filter visits by time ranges and count pageload events
      const liveCount = visits.filter(v => 
        v.acao === 'pageload' && 
        new Date(v.dataHora) >= liveTime
      ).length;
      
      const last10mCount = visits.filter(v => 
        v.acao === 'pageload' && 
        new Date(v.dataHora) >= time10m
      ).length;
      
      const last30mCount = visits.filter(v => 
        v.acao === 'pageload' && 
        new Date(v.dataHora) >= time30m
      ).length;
      
      const last60mCount = visits.filter(v => 
        v.acao === 'pageload' && 
        new Date(v.dataHora) >= time60m
      ).length;
      
      const last12hCount = visits.filter(v => 
        v.acao === 'pageload' && 
        new Date(v.dataHora) >= time12h
      ).length;
      
      setMetrics({
        liveCount,
        last10m: last10mCount,
        last30m: last30mCount,
        last60m: last60mCount,
        last12h: last12hCount,
      });
      
      console.log('Traffic data fetched successfully:', {
        live: liveCount,
        m10: last10mCount,
        m30: last30mCount,
        m60: last60mCount,
        h12: last12hCount
      });
      
      // Clear any previous errors
      setError(null);
      
    } catch (err) {
      console.error('Error fetching visitor metrics:', err);
      setError(err as Error);
      
      // Keep previous metrics when there's an error to prevent UI flickering
      // and maintain some displayed data while we retry
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchVisitorMetrics();

    // Polling for updates (every 30 seconds)
    const intervalId = setInterval(() => {
      console.log('Polling for traffic updates');
      fetchVisitorMetrics().catch(err => {
        console.error('Failed to fetch metrics during polling:', err);
      });
    }, 30000);

    return () => {
      // Clean up interval
      clearInterval(intervalId);
    };
  }, []);

  // Public function to manually refresh data
  const refreshData = async () => {
    return fetchVisitorMetrics();
  };

  return { 
    metrics, 
    isLoading, 
    error, 
    refreshData,
    lastFetchTime
  };
}
