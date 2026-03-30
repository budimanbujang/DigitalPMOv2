'use client';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useProjects(filters?: Record<string, string>) {
  const params = new URLSearchParams(filters);
  const query = params.toString() ? `?${params.toString()}` : '';
  return useSWR(`/api/projects${query}`, fetcher);
}

export function useProject(id: string | null) {
  return useSWR(id ? `/api/projects/${id}` : null, fetcher);
}
