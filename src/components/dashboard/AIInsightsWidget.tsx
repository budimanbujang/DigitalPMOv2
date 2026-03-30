'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Brain,
  ArrowRight,
  Sparkles,
  Target,
  ShieldAlert,
  Lightbulb,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import { useInsights } from '@/lib/hooks/useInsights';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const TYPE_CONFIG: Record<
  string,
  { label: string; icon: typeof Brain; variant: 'info' | 'warning' | 'success' | 'default' }
> = {
  GAP_ANALYSIS: { label: 'Gap Analysis', icon: Target, variant: 'warning' },
  RISK_ASSESSMENT: {
    label: 'Risk Assessment',
    icon: ShieldAlert,
    variant: 'warning',
  },
  RECOMMENDATION: {
    label: 'Recommendation',
    icon: Lightbulb,
    variant: 'info',
  },
  TREND: { label: 'Trend', icon: TrendingUp, variant: 'success' },
  FORECAST: { label: 'Forecast', icon: BarChart3, variant: 'default' },
};

export default function AIInsightsWidget() {
  const { data: insights, isLoading, mutate } = useInsights();
  const [analyzing, setAnalyzing] = useState(false);

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    try {
      await fetch('/api/ai/analyze', { method: 'POST' });
      await mutate();
    } catch {
      // silently fail; the user can retry
    } finally {
      setAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>AI Insights</CardTitle>
        </CardHeader>
        <CardContent className="flex h-48 items-center justify-center">
          <LoadingSpinner />
        </CardContent>
      </Card>
    );
  }

  const insightList = Array.isArray(insights) ? insights : [];
  const topInsights = insightList
    .sort(
      (a: any, b: any) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 3);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-purple-500" />
          AI Insights
        </CardTitle>
        <Link
          href="/insights"
          className="flex items-center gap-1 text-sm font-medium text-primary-600 transition-colors hover:text-primary-700"
        >
          View All
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        {topInsights.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <Sparkles className="h-10 w-10 text-gray-300" />
            <p className="text-sm text-gray-500">
              No insights yet. Run an analysis to get started.
            </p>
          </div>
        ) : (
          <div className="flex-1 space-y-3">
            {topInsights.map((insight: any) => {
              const config =
                TYPE_CONFIG[insight.type] || TYPE_CONFIG.RECOMMENDATION;
              const IconComponent = config.icon;
              const confidence = Math.round((insight.confidence || 0) * 100);

              return (
                <div
                  key={insight.id}
                  className="rounded-lg border border-gray-100 bg-gray-50/50 p-3 transition-colors hover:bg-gray-50"
                >
                  <div className="flex items-start gap-2">
                    <IconComponent className="mt-0.5 h-4 w-4 shrink-0 text-purple-500" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {insight.title}
                        </p>
                      </div>
                      <Badge variant={config.variant} className="mt-1">
                        {config.label}
                      </Badge>
                      {/* Confidence bar */}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all',
                              confidence >= 80
                                ? 'bg-emerald-500'
                                : confidence >= 60
                                  ? 'bg-amber-500'
                                  : 'bg-red-400',
                            )}
                            style={{ width: `${confidence}%` }}
                          />
                        </div>
                        <span className="shrink-0 text-xs text-gray-500">
                          {confidence}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-4 border-t border-gray-100 pt-4">
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            icon={<Sparkles className="h-4 w-4" />}
            loading={analyzing}
            onClick={handleRunAnalysis}
          >
            Run Analysis
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
