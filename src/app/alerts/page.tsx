'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  Bell,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  CheckCheck,
} from 'lucide-react';
import { useAlerts } from '@/lib/hooks/useAlerts';
import { cn, timeAgo, severityColor } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

interface Alert {
  id: string;
  severity: string;
  title: string;
  message: string;
  acknowledged: boolean;
  project?: { id: string; name: string };
  projectName?: string;
  task?: { id: string; title: string };
  taskName?: string;
  createdAt: string;
}

const SEVERITY_TABS = ['ALL', 'CRITICAL', 'WARNING', 'INFO'] as const;

const SEVERITY_ICONS: Record<string, typeof AlertTriangle> = {
  CRITICAL: AlertTriangle,
  WARNING: AlertCircle,
  INFO: Info,
};

const SEVERITY_BADGE_VARIANT: Record<string, 'danger' | 'warning' | 'info' | 'default'> = {
  CRITICAL: 'danger',
  WARNING: 'warning',
  INFO: 'info',
};

const SEVERITY_BORDER: Record<string, string> = {
  CRITICAL: 'border-l-4 border-l-danger-500',
  WARNING: 'border-l-4 border-l-warning-500',
  INFO: 'border-l-4 border-l-primary-500',
};

export default function AlertsPage() {
  const { data, error, isLoading, mutate } = useAlerts();
  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [acknowledgingId, setAcknowledgingId] = useState<string | null>(null);
  const [acknowledgingAll, setAcknowledgingAll] = useState(false);

  const alerts: Alert[] = useMemo(() => {
    if (!data) return [];
    return Array.isArray(data) ? data : data.data ?? [];
  }, [data]);

  const unreadCount = useMemo(
    () => alerts.filter((a) => !a.acknowledged).length,
    [alerts],
  );

  const filtered = useMemo(() => {
    if (activeTab === 'ALL') return alerts;
    return alerts.filter((a) => a.severity === activeTab);
  }, [alerts, activeTab]);

  const severityCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: alerts.length };
    alerts.forEach((a) => {
      counts[a.severity] = (counts[a.severity] || 0) + 1;
    });
    return counts;
  }, [alerts]);

  const handleAcknowledge = useCallback(
    async (id: string) => {
      setAcknowledgingId(id);
      try {
        await fetch(`/api/alerts/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ acknowledged: true }),
        });
        await mutate();
      } finally {
        setAcknowledgingId(null);
      }
    },
    [mutate],
  );

  const handleAcknowledgeAll = useCallback(async () => {
    setAcknowledgingAll(true);
    try {
      const unread = alerts.filter((a) => !a.acknowledged);
      await Promise.all(
        unread.map((a) =>
          fetch(`/api/alerts/${a.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ acknowledged: true }),
          }),
        ),
      );
      await mutate();
    } finally {
      setAcknowledgingAll(false);
    }
  }, [alerts, mutate]);

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner size="lg" text="Loading alerts..." />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={<Bell className="h-6 w-6" />}
        title="Failed to load alerts"
        description="Something went wrong. Please try again."
        action={
          <Button variant="secondary" onClick={() => mutate()}>
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Alert Center</h1>
          {unreadCount > 0 && (
            <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-danger-500 px-2 text-xs font-bold text-white">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <Button
            variant="secondary"
            icon={<CheckCheck className="h-4 w-4" />}
            onClick={handleAcknowledgeAll}
            loading={acknowledgingAll}
          >
            Acknowledge All
          </Button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
        {SEVERITY_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-colors',
              activeTab === tab
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900',
            )}
          >
            {tab === 'ALL' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
            <span
              className={cn(
                'flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs',
                activeTab === tab
                  ? 'bg-gray-200 text-gray-700'
                  : 'bg-gray-200/70 text-gray-500',
              )}
            >
              {severityCounts[tab] || 0}
            </span>
          </button>
        ))}
      </div>

      {/* Alert List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-6 w-6" />}
          title="No alerts"
          description={
            activeTab === 'ALL'
              ? 'You are all caught up! No alerts at this time.'
              : `No ${activeTab.toLowerCase()} alerts.`
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((alert) => {
            const Icon = SEVERITY_ICONS[alert.severity] ?? Info;
            const badgeVariant =
              SEVERITY_BADGE_VARIANT[alert.severity] ?? 'default';
            const borderClass =
              SEVERITY_BORDER[alert.severity] ?? 'border-l-4 border-l-gray-300';
            const projectName =
              alert.project?.name ?? alert.projectName ?? null;
            const taskName = alert.task?.title ?? alert.taskName ?? null;

            return (
              <Card
                key={alert.id}
                className={cn(
                  borderClass,
                  'transition-all',
                  alert.acknowledged && 'opacity-60',
                )}
              >
                <CardContent className="flex items-start gap-4">
                  <div
                    className={cn(
                      'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                      alert.severity === 'CRITICAL' &&
                        'bg-danger-100 text-danger-600',
                      alert.severity === 'WARNING' &&
                        'bg-warning-100 text-warning-600',
                      alert.severity === 'INFO' &&
                        'bg-primary-100 text-primary-600',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={badgeVariant}>{alert.severity}</Badge>
                      {projectName && (
                        <span className="text-xs text-gray-500">
                          {projectName}
                        </span>
                      )}
                      {taskName && (
                        <span className="text-xs text-gray-400">
                          / {taskName}
                        </span>
                      )}
                      <span className="ml-auto text-xs text-gray-400">
                        {timeAgo(alert.createdAt)}
                      </span>
                    </div>
                    <h3
                      className={cn(
                        'text-sm font-semibold',
                        alert.acknowledged ? 'text-gray-500' : 'text-gray-900',
                      )}
                    >
                      {alert.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {alert.message}
                    </p>
                  </div>
                  {!alert.acknowledged && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleAcknowledge(alert.id)}
                      loading={acknowledgingId === alert.id}
                      className="shrink-0 mt-0.5"
                    >
                      Acknowledge
                    </Button>
                  )}
                  {alert.acknowledged && (
                    <div className="mt-1 shrink-0">
                      <CheckCircle2 className="h-4 w-4 text-success-500" />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
