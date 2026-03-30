'use client';

import { useState, useMemo } from 'react';
import {
  Brain,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Target,
  BarChart3,
  Send,
  RefreshCw,
} from 'lucide-react';
import { useInsights } from '@/lib/hooks/useInsights';
import { cn, timeAgo } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

interface Insight {
  id: string;
  type: string;
  title: string;
  content: string;
  confidence?: number;
  project?: { id: string; name: string };
  projectName?: string;
  createdAt: string;
}

const INSIGHT_TYPES = [
  'ALL',
  'GAP_ANALYSIS',
  'RISK_ASSESSMENT',
  'RECOMMENDATION',
  'TREND',
  'FORECAST',
] as const;

const TYPE_LABELS: Record<string, string> = {
  ALL: 'All',
  GAP_ANALYSIS: 'Gap Analysis',
  RISK_ASSESSMENT: 'Risk Assessment',
  RECOMMENDATION: 'Recommendation',
  TREND: 'Trend',
  FORECAST: 'Forecast',
};

const TYPE_COLORS: Record<string, string> = {
  GAP_ANALYSIS: 'bg-purple-100 text-purple-700',
  RISK_ASSESSMENT: 'bg-danger-100 text-danger-700',
  RECOMMENDATION: 'bg-success-100 text-success-700',
  TREND: 'bg-primary-100 text-primary-700',
  FORECAST: 'bg-warning-100 text-warning-700',
};

const TYPE_ICONS: Record<string, typeof Brain> = {
  GAP_ANALYSIS: Target,
  RISK_ASSESSMENT: AlertTriangle,
  RECOMMENDATION: Sparkles,
  TREND: TrendingUp,
  FORECAST: BarChart3,
};

export default function InsightsPage() {
  const { data, error, isLoading, mutate } = useInsights();
  const [filterType, setFilterType] = useState<string>('ALL');
  const [analyzing, setAnalyzing] = useState(false);
  const [chasing, setChasing] = useState(false);
  const [chaseConfirm, setChaseConfirm] = useState(false);

  const insights: Insight[] = useMemo(() => {
    if (!data) return [];
    return Array.isArray(data) ? data : data.data ?? [];
  }, [data]);

  const filtered = useMemo(() => {
    if (filterType === 'ALL') return insights;
    return insights.filter((i) => i.type === filterType);
  }, [insights, filterType]);

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    try {
      await fetch('/api/ai/analyze', { method: 'POST' });
      await mutate();
    } finally {
      setAnalyzing(false);
    }
  };

  const handleChase = async () => {
    if (!chaseConfirm) {
      setChaseConfirm(true);
      return;
    }
    setChasing(true);
    try {
      await fetch('/api/ai/chase', { method: 'POST' });
      setChaseConfirm(false);
    } finally {
      setChasing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner size="lg" text="Loading insights..." />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={<Brain className="h-6 w-6" />}
        title="Failed to load insights"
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
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
            <Brain className="h-5 w-5 text-purple-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">AI Insights</h1>
        </div>
        <div className="flex items-center gap-2">
          {chaseConfirm ? (
            <div className="flex items-center gap-2 rounded-lg border border-warning-300 bg-warning-50 px-3 py-1.5">
              <span className="text-sm text-warning-700">
                Send reminders to all pending team members?
              </span>
              <Button size="sm" variant="danger" onClick={handleChase} loading={chasing}>
                Confirm
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setChaseConfirm(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              variant="secondary"
              icon={<Send className="h-4 w-4" />}
              onClick={handleChase}
              loading={chasing}
            >
              Chase Team Members
            </Button>
          )}
          <Button
            icon={<RefreshCw className={cn('h-4 w-4', analyzing && 'animate-spin')} />}
            onClick={handleRunAnalysis}
            loading={analyzing}
          >
            Run Full Analysis
          </Button>
        </div>
      </div>

      {/* Type Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {INSIGHT_TYPES.map((type) => {
          const count =
            type === 'ALL'
              ? insights.length
              : insights.filter((i) => i.type === type).length;
          return (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                filterType === type
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
              )}
            >
              {TYPE_LABELS[type]}
              <span
                className={cn(
                  'ml-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs',
                  filterType === type
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-200 text-gray-500',
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Insights Feed */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Brain className="h-6 w-6" />}
          title="No insights yet"
          description="Run a full analysis to generate AI-powered insights about your portfolio."
          action={
            <Button
              icon={<RefreshCw className="h-4 w-4" />}
              onClick={handleRunAnalysis}
              loading={analyzing}
            >
              Run Full Analysis
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((insight) => {
            const Icon = TYPE_ICONS[insight.type] ?? Brain;
            const colorClass = TYPE_COLORS[insight.type] ?? 'bg-gray-100 text-gray-700';
            const projectName =
              insight.project?.name ?? insight.projectName ?? null;

            return (
              <Card key={insight.id} className="transition-shadow hover:shadow-md">
                <CardContent className="flex gap-4">
                  <div
                    className={cn(
                      'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                      colorClass,
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={colorClass}>
                        {TYPE_LABELS[insight.type] ?? insight.type}
                      </Badge>
                      {projectName && (
                        <span className="text-xs text-gray-500">
                          {projectName}
                        </span>
                      )}
                      {insight.confidence != null && (
                        <span className="ml-auto text-xs text-gray-400">
                          {Math.round(insight.confidence * 100)}% confidence
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {insight.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {insight.content}
                    </p>
                    <p className="text-xs text-gray-400">
                      {timeAgo(insight.createdAt)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
