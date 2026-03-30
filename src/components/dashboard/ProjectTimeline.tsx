'use client';

import { useMemo } from 'react';
import { CalendarRange } from 'lucide-react';
import { useProjects } from '@/lib/hooks/useProjects';
import { cn, formatDateShort } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const HEALTH_COLORS: Record<string, { bar: string; fill: string; text: string }> = {
  GREEN: {
    bar: 'bg-emerald-200',
    fill: 'bg-emerald-500',
    text: 'text-emerald-700',
  },
  AMBER: {
    bar: 'bg-amber-200',
    fill: 'bg-amber-500',
    text: 'text-amber-700',
  },
  RED: {
    bar: 'bg-red-200',
    fill: 'bg-red-500',
    text: 'text-red-700',
  },
};

const DEFAULT_HEALTH = {
  bar: 'bg-gray-200',
  fill: 'bg-gray-400',
  text: 'text-gray-600',
};

export default function ProjectTimeline() {
  const { data: projects, isLoading } = useProjects();

  const { activeProjects, timelineRange } = useMemo(() => {
    const list = Array.isArray(projects) ? projects : [];
    const active = list.filter(
      (p: any) => p.status !== 'COMPLETED' && p.status !== 'CANCELLED',
    );

    if (active.length === 0) {
      return { activeProjects: [], timelineRange: { start: 0, end: 1, span: 1 } };
    }

    const allStarts = active.map((p: any) => new Date(p.startDate).getTime());
    const allEnds = active.map((p: any) => new Date(p.endDate).getTime());

    const minStart = Math.min(...allStarts);
    const maxEnd = Math.max(...allEnds);
    const span = maxEnd - minStart || 1;

    return {
      activeProjects: active,
      timelineRange: { start: minStart, end: maxEnd, span },
    };
  }, [projects]);

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Project Timeline</CardTitle>
        </CardHeader>
        <CardContent className="flex h-48 items-center justify-center">
          <LoadingSpinner />
        </CardContent>
      </Card>
    );
  }

  if (activeProjects.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarRange className="h-5 w-5 text-indigo-500" />
            Project Timeline
          </CardTitle>
        </CardHeader>
        <CardContent className="flex h-48 items-center justify-center text-sm text-gray-500">
          No active projects to display.
        </CardContent>
      </Card>
    );
  }

  // Today marker position
  const now = Date.now();
  const todayPct =
    ((now - timelineRange.start) / timelineRange.span) * 100;
  const showToday = todayPct >= 0 && todayPct <= 100;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          <CalendarRange className="h-5 w-5 text-indigo-500" />
          Project Timeline
        </CardTitle>
        <p className="text-sm text-gray-500">Active projects with completion status</p>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto">
        <div className="relative space-y-3">
          {activeProjects.map((project: any) => {
            const start = new Date(project.startDate).getTime();
            const end = new Date(project.endDate).getTime();
            const leftPct =
              ((start - timelineRange.start) / timelineRange.span) * 100;
            const widthPct =
              ((end - start) / timelineRange.span) * 100;
            const completion = project.completionPercentage || 0;
            const colors =
              HEALTH_COLORS[project.healthStatus] || DEFAULT_HEALTH;

            return (
              <div key={project.id} className="group">
                <div className="mb-1 flex items-center justify-between">
                  <span className="truncate text-sm font-medium text-gray-800">
                    {project.name}
                  </span>
                  <span className="ml-2 shrink-0 text-xs text-gray-500">
                    {formatDateShort(project.startDate)} -{' '}
                    {formatDateShort(project.endDate)}
                  </span>
                </div>
                <div className="relative h-7 w-full rounded-full bg-gray-100">
                  {/* Today marker */}
                  {showToday && (
                    <div
                      className="absolute top-0 z-10 h-full w-px bg-gray-400"
                      style={{ left: `${Math.min(100, Math.max(0, todayPct))}%` }}
                    />
                  )}
                  {/* Project bar */}
                  <div
                    className={cn(
                      'absolute top-0.5 h-6 rounded-full transition-all',
                      colors.bar,
                    )}
                    style={{
                      left: `${Math.max(0, leftPct)}%`,
                      width: `${Math.min(100 - Math.max(0, leftPct), widthPct)}%`,
                    }}
                  >
                    {/* Filled portion showing completion */}
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        colors.fill,
                      )}
                      style={{ width: `${completion}%` }}
                    />
                  </div>
                  {/* Completion label */}
                  <div
                    className="absolute top-0.5 flex h-6 items-center px-2"
                    style={{
                      left: `${Math.max(0, leftPct)}%`,
                      width: `${Math.min(100 - Math.max(0, leftPct), widthPct)}%`,
                    }}
                  >
                    <span
                      className={cn(
                        'text-xs font-semibold drop-shadow-sm',
                        completion > 30 ? 'text-white' : colors.text,
                      )}
                    >
                      {Math.round(completion)}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
