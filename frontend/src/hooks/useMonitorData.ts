import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import type { HealthResponse, SummaryResponse } from '../types';

export function useMonitorData(active: boolean) {
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [healthResult, summaryResult] = await Promise.allSettled([
        api.getHealth(),
        api.getSummary(),
      ]);
      const errors: string[] = [];

      if (healthResult.status === 'fulfilled') {
        setHealth(healthResult.value);
      } else {
        errors.push(
          healthResult.reason instanceof Error
            ? healthResult.reason.message
            : 'Falha ao carregar a saúde da API.',
        );
      }

      if (summaryResult.status === 'fulfilled') {
        setSummary(summaryResult.value);
      } else {
        errors.push(
          summaryResult.reason instanceof Error
            ? summaryResult.reason.message
            : 'Falha ao carregar o resumo do acervo.',
        );
      }

      if (errors.length) setError(errors.join(' '));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (active) void refresh();
  }, [active, refresh]);

  return { summary, health, loading, error, refresh };
}
