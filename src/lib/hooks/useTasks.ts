'use client';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useTasks(filters?: Record<string, string>) {
  const params = new URLSearchParams(filters);
  const query = params.toString() ? `?${params.toString()}` : '';
  return useSWR(`/api/tasks${query}`, fetcher);
}

export function useTask(id: string | null) {
  return useSWR(id ? `/api/tasks/${id}` : null, fetcher);
}
