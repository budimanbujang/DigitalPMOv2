'use client';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useBudget(projectId?: string) {
  const url = projectId ? `/api/budget?projectId=${projectId}` : '/api/budget';
  return useSWR(url, fetcher);
}
