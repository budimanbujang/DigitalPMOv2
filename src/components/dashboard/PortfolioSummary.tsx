'use client';

import { FolderKanban, TrendingUp, DollarSign, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useProjects } from '@/lib/hooks/useProjects';
import { useAlerts } from '@/lib/hooks/useAlerts';
import { cn, formatCurrency } from '@/lib/utils';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface KPICardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend?: { value: string; positive: boolean };
  gradient: string;
  iconBg: string;
}

function KPICard({ icon, label, value, trend, gradient, iconBg }: KPICardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-white/20 p-6 shadow-lg',
        gradient,
      )}
    >
      {/* Decorative background circle */}
      <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10" />
      <div className="absolute -right-2 -top-2 h-16 w-16 rounded-full bg-white/5" />

      <div className="relative flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-white/80">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white">
            {value}
          </p>
          {trend && (
            <div className="mt-2 flex items-center gap-1">
              {trend.positive ? (
                <ArrowUpRight className="h-4 w-4 text-emerald-200" />
              ) : (
                <ArrowDownRight className="h-4 w-4 text-red-200" />
              )}
              <span
                className={cn(
                  'text-xs font-medium',
                  trend.positive ? 'text-emerald-200' : 'text-red-200',
                )}
              >
                {trend.value}
              </span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl',
            iconBg,
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function PortfolioSummary() {
  const { data: projects, isLoading: loadingProjects } = useProjects();
  const { data: alerts, isLoading: loadingAlerts } = useAlerts();

  if (loadingProjects || loadingAlerts) {
    return (
      <div className="flex h-40 items-center justify-center">
        <LoadingSpinner size="lg" text="Loading portfolio summary..." />
      </div>
    );
  }

  const projectList = Array.isArray(projects) ? projects : [];
  const alertList = Array.isArray(alerts) ? alerts : [];

  const activeProjects = projectList.filter(
    (p: any) => p.status !== 'COMPLETED' && p.status !== 'CANCELLED',
  );
  const onTrackCount = activeProjects.filter(
    (p: any) => p.healthStatus === 'GREEN',
  ).length;
  const onTrackPct =
    activeProjects.length > 0
      ? Math.round((onTrackCount / activeProjects.length) * 100)
      : 0;

  const totalBudget = projectList.reduce(
    (sum: number, p: any) => sum + (p.totalBudget || 0),
    0,
  );

  const openAlerts = alertList.filter((a: any) => !a.isAcknowledged).length;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KPICard
        icon={<FolderKanban className="h-6 w-6 text-white" />}
        label="Total Active Projects"
        value={String(activeProjects.length)}
        trend={{ value: `${projectList.length} total`, positive: true }}
        gradient="bg-gradient-to-br from-indigo-600 to-indigo-800"
        iconBg="bg-white/20"
      />
      <KPICard
        icon={<TrendingUp className="h-6 w-6 text-white" />}
        label="On-Track"
        value={`${onTrackPct}%`}
        trend={{
          value: `${onTrackCount} of ${activeProjects.length} projects`,
          positive: onTrackPct >= 70,
        }}
        gradient="bg-gradient-to-br from-emerald-600 to-emerald-800"
        iconBg="bg-white/20"
      />
      <KPICard
        icon={<DollarSign className="h-6 w-6 text-white" />}
        label="Total Budget"
        value={formatCurrency(totalBudget)}
        trend={{ value: 'Across all projects', positive: true }}
        gradient="bg-gradient-to-br from-sky-600 to-sky-800"
        iconBg="bg-white/20"
      />
      <KPICard
        icon={<AlertTriangle className="h-6 w-6 text-white" />}
        label="Open Alerts"
        value={String(openAlerts)}
        trend={{
          value: `${alertList.length} total alerts`,
          positive: openAlerts === 0,
        }}
        gradient="bg-gradient-to-br from-amber-600 to-amber-800"
        iconBg="bg-white/20"
      />
    </div>
  );
}
