'use client';

import { useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  BarChart3,
  AlertTriangle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useBudget } from '@/lib/hooks/useBudget';
import { cn, formatCurrency, calculateBudgetHealth } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

interface BudgetEntry {
  id: string;
  project?: { id: string; name: string };
  projectName?: string;
  totalBudget: number;
  planned: number;
  actual: number;
  forecast: number;
}

function healthBadgeVariant(
  health: string,
): 'success' | 'warning' | 'danger' | 'default' {
  switch (health) {
    case 'GREEN':
      return 'success';
    case 'AMBER':
      return 'warning';
    case 'RED':
      return 'danger';
    default:
      return 'default';
  }
}

function rowBorderColor(health: string): string {
  switch (health) {
    case 'GREEN':
      return '';
    case 'AMBER':
      return 'bg-warning-50';
    case 'RED':
      return 'bg-danger-50';
    default:
      return '';
  }
}

export default function BudgetPage() {
  const { data, error, isLoading, mutate } = useBudget();

  const entries: BudgetEntry[] = useMemo(() => {
    if (!data) return [];
    return Array.isArray(data) ? data : data.data ?? [];
  }, [data]);

  const summary = useMemo(() => {
    const totalBudget = entries.reduce((s, e) => s + (e.totalBudget || 0), 0);
    const totalSpent = entries.reduce((s, e) => s + (e.actual || 0), 0);
    const totalForecast = entries.reduce((s, e) => s + (e.forecast || 0), 0);
    const variance = totalBudget - totalForecast;
    return { totalBudget, totalSpent, totalForecast, variance };
  }, [entries]);

  const chartData = useMemo(
    () =>
      entries.map((e) => ({
        name: e.project?.name ?? e.projectName ?? 'Unknown',
        Budget: e.totalBudget,
        Actual: e.actual,
        Forecast: e.forecast,
      })),
    [entries],
  );

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner size="lg" text="Loading budget data..." />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={<DollarSign className="h-6 w-6" />}
        title="Failed to load budget"
        description="Something went wrong. Please try again."
        action={
          <Button variant="secondary" onClick={() => mutate()}>
            Retry
          </Button>
        }
      />
    );
  }

  const summaryCards = [
    {
      title: 'Total Budget',
      value: formatCurrency(summary.totalBudget),
      icon: DollarSign,
      color: 'text-primary-600 bg-primary-50',
    },
    {
      title: 'Total Spent',
      value: formatCurrency(summary.totalSpent),
      icon: TrendingDown,
      color: 'text-warning-600 bg-warning-50',
    },
    {
      title: 'Total Forecast',
      value: formatCurrency(summary.totalForecast),
      icon: TrendingUp,
      color: 'text-gray-600 bg-gray-100',
    },
    {
      title: 'Overall Variance',
      value: formatCurrency(summary.variance),
      icon: summary.variance >= 0 ? TrendingUp : AlertTriangle,
      color:
        summary.variance >= 0
          ? 'text-success-600 bg-success-50'
          : 'text-danger-600 bg-danger-50',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <h1 className="text-2xl font-bold text-gray-900">Budget Overview</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((c) => (
          <Card key={c.title}>
            <CardContent className="flex items-center gap-4">
              <div
                className={cn(
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-lg',
                  c.color,
                )}
              >
                <c.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{c.title}</p>
                <p className="text-xl font-bold text-gray-900">{c.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" />}
          title="No budget data"
          description="Budget information will appear here once projects have budgets configured."
        />
      ) : (
        <>
          {/* Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Budget vs Actual vs Forecast</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                      axisLine={{ stroke: '#d1d5db' }}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                      axisLine={{ stroke: '#d1d5db' }}
                      tickFormatter={(v) =>
                        `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                      }
                    />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #e5e7eb',
                        fontSize: 13,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 13 }} />
                    <Bar dataKey="Budget" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Actual" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Forecast" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Table */}
          <Card>
            <CardHeader>
              <CardTitle>Project Budget Breakdown</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-left">
                    <th className="px-6 py-3 font-semibold text-gray-700">
                      Project
                    </th>
                    <th className="px-6 py-3 font-semibold text-gray-700 text-right">
                      Total Budget
                    </th>
                    <th className="px-6 py-3 font-semibold text-gray-700 text-right">
                      Planned
                    </th>
                    <th className="px-6 py-3 font-semibold text-gray-700 text-right">
                      Actual
                    </th>
                    <th className="px-6 py-3 font-semibold text-gray-700 text-right">
                      Forecast
                    </th>
                    <th className="px-6 py-3 font-semibold text-gray-700 text-right">
                      Variance %
                    </th>
                    <th className="px-6 py-3 font-semibold text-gray-700 text-center">
                      Health
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {entries.map((entry) => {
                    const health = calculateBudgetHealth(
                      entry.totalBudget,
                      entry.actual,
                    );
                    const variance =
                      entry.totalBudget > 0
                        ? ((entry.totalBudget - entry.actual) / entry.totalBudget) *
                          100
                        : 0;
                    const name =
                      entry.project?.name ?? entry.projectName ?? 'Unknown';

                    return (
                      <tr
                        key={entry.id}
                        className={cn(
                          'transition-colors hover:bg-gray-50',
                          rowBorderColor(health),
                        )}
                      >
                        <td className="px-6 py-3 font-medium text-gray-900">
                          {name}
                        </td>
                        <td className="px-6 py-3 text-right text-gray-700">
                          {formatCurrency(entry.totalBudget)}
                        </td>
                        <td className="px-6 py-3 text-right text-gray-700">
                          {formatCurrency(entry.planned)}
                        </td>
                        <td className="px-6 py-3 text-right text-gray-700">
                          {formatCurrency(entry.actual)}
                        </td>
                        <td className="px-6 py-3 text-right text-gray-700">
                          {formatCurrency(entry.forecast)}
                        </td>
                        <td
                          className={cn(
                            'px-6 py-3 text-right font-medium',
                            variance >= 0
                              ? 'text-success-700'
                              : 'text-danger-700',
                          )}
                        >
                          {variance >= 0 ? '+' : ''}
                          {variance.toFixed(1)}%
                        </td>
                        <td className="px-6 py-3 text-center">
                          <Badge variant={healthBadgeVariant(health)}>
                            {health}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
