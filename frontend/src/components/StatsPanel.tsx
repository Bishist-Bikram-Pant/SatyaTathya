'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { StatsResponse } from '@/lib/types';

export function StatsPanel() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await api.getStats();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load stats');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  if (error) {
    return (
      <div className="p-md bg-error/10 border border-error text-error rounded-lg font-body-md">
        Could not load statistics
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
      <div className="bg-white p-md border border-outline-variant rounded-lg newspaper-shadow">
        <div className="flex items-center justify-between mb-sm">
          <h4 className="font-label-md text-label-md text-on-surface-variant uppercase">Total Analyses</h4>
          <span className="material-symbols-outlined text-primary">fact_check</span>
        </div>
        <div className="font-headline-lg text-headline-lg text-primary">
          {loading ? '-' : stats?.total_analyses || 0}
        </div>
      </div>

      <div className="bg-white p-md border border-outline-variant rounded-lg newspaper-shadow">
        <div className="flex items-center justify-between mb-sm">
          <h4 className="font-label-md text-label-md text-on-surface-variant uppercase">Verified True</h4>
          <span className="material-symbols-outlined text-green-500">check_circle</span>
        </div>
        <div className="font-headline-lg text-headline-lg text-green-600">
          {loading ? '-' : stats?.verdicts.likely_true || 0}
        </div>
      </div>

      <div className="bg-white p-md border border-outline-variant rounded-lg newspaper-shadow">
        <div className="flex items-center justify-between mb-sm">
          <h4 className="font-label-md text-label-md text-on-surface-variant uppercase">Likely False</h4>
          <span className="material-symbols-outlined text-error">cancel</span>
        </div>
        <div className="font-headline-lg text-headline-lg text-error">
          {loading ? '-' : stats?.verdicts.likely_false || 0}
        </div>
      </div>
    </div>
  );
}
