'use client';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useAlerts(filters?: Record<string, string>) {
  const params = new URLSearchParams(filters);
  const query = params.toString() ? `?${params.toString()}` : '';
  return useSWR(`/api/alerts${query}`, fetcher, { refreshInterval: 30000 });
}

export function useUnreadAlertCount() {
  const { data } = useAlerts({ unread: 'true' });
  return data?.length ?? 0;
}
