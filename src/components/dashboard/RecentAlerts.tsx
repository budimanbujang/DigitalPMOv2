'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  ArrowRight,
} from 'lucide-react';
import { useAlerts } from '@/lib/hooks/useAlerts';
import { cn, timeAgo } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const SEVERITY_CONFIG: Record<
  string,
  { variant: 'danger' | 'warning' | 'info'; icon: typeof AlertTriangle; iconColor: string }
> = {
  CRITICAL: {
    variant: 'danger',
    icon: AlertTriangle,
    iconColor: 'text-danger-600',
  },
  WARNING: {
    variant: 'warning',
    icon: AlertCircle,
    iconColor: 'text-warning-600',
  },
  INFO: {
    variant: 'info',
    icon: Info,
    iconColor: 'text-primary-600',
  },
};

export default function RecentAlerts() {
  const { data: alerts, isLoading } = useAlerts();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Alerts</CardTitle>
        </CardHeader>
        <CardContent className="flex h-40 items-center justify-center">
          <LoadingSpinner />
        </CardContent>
      </Card>
    );
  }

  const alertList = Array.isArray(alerts) ? alerts : [];
  const recentAlerts = alertList
    .sort(
      (a: any, b: any) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Recent Alerts
        </CardTitle>
        <Link
          href="/alerts"
          className="flex items-center gap-1 text-sm font-medium text-primary-600 transition-colors hover:text-primary-700"
        >
          View All
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardHeader>
      <CardContent>
        {recentAlerts.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-sm text-gray-500">
            No alerts at this time. All clear!
          </div>
        ) : (
          <div className="space-y-3">
            {recentAlerts.map((alert: any) => {
              const config =
                SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.INFO;
              const IconComponent = config.icon;

              return (
                <div
                  key={alert.id}
                  className={cn(
                    'flex items-start gap-3 rounded-lg border-l-4 p-3 transition-colors hover:bg-gray-50',
                    alert.severity === 'CRITICAL'
                      ? 'border-l-danger-500 bg-danger-50/50'
                      : alert.severity === 'WARNING'
                        ? 'border-l-warning-500 bg-warning-50/50'
                        : 'border-l-primary-500 bg-primary-50/50',
                  )}
                >
                  <div className="mt-0.5 shrink-0">
                    <IconComponent
                      className={cn('h-5 w-5', config.iconColor)}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {alert.title}
                      </p>
                      <Badge variant={config.variant} className="shrink-0">
                        {alert.severity}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      {alert.project?.name || 'General'}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-gray-400">
                    {timeAgo(alert.createdAt)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
