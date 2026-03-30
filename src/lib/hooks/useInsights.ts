'use client';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useInsights() {
  return useSWR('/api/ai/insights', fetcher);
}
