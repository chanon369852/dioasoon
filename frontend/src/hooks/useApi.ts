import { useState, useEffect } from 'react';
import { getDashboardMetrics, getCampaigns } from '../services/api';
import { DashboardMetricPoint, Campaign } from '../types/api';

export const useMetrics = (filters?: {
  startDate?: string;
  endDate?: string;
  platform?: string;
}) => {
  const [metrics, setMetrics] = useState<DashboardMetricPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDashboardMetrics('30d');
      setMetrics(response);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [JSON.stringify(filters)]);

  return { metrics, loading, error, refetch: fetchMetrics };
};

export const useCampaigns = (platform?: string) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCampaigns = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getCampaigns({ platform });
      setCampaigns(response.campaigns);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch campaigns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, [platform]);

  return { campaigns, loading, error, refetch: fetchCampaigns };
};
