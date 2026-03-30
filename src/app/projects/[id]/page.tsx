'use client';

import { use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Pencil,
  CalendarDays,
  ListChecks,
  Milestone,
  Users,
  DollarSign,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Clock,
  CircleDot,
  Ban,
  ChevronRight,
} from 'lucide-react';
import { useProject } from '@/lib/hooks/useProjects';
import { useTasks } from '@/lib/hooks/useTasks';
import { useBudget } from '@/lib/hooks/useBudget';
import { useAlerts } from '@/lib/hooks/useAlerts';
import { useInsights } from '@/lib/hooks/useInsights';
import {
  cn,
  formatCurrency,
  formatDate,
  healthColor,
  statusColor,
  getInitials,
  severityColor,
  timeAgo,
} from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

function priorityVariant(priority: string) {
  switch (priority) {
    case 'CRITICAL':
      return 'danger' as const;
    case 'HIGH':
      return 'warning' as const;
    case 'MEDIUM':
      return 'info' as const;
    default:
      return 'default' as const;
  }
}

function taskStatusIcon(status: string) {
  switch (status) {
    case 'DONE':
    case 'COMPLETED':
      return <CheckCircle2 className="h-4 w-4 text-success-500" />;
    case 'IN_PROGRESS':
      return <Clock className="h-4 w-4 text-primary-500" />;
    case 'BLOCKED':
      return <Ban className="h-4 w-4 text-danger-500" />;
    default:
      return <CircleDot className="h-4 w-4 text-gray-400" />;
  }
}

function milestoneStatusIcon(status: string) {
  switch (status) {
    case 'ACHIEVED':
    case 'COMPLETED':
      return <CheckCircle2 className="h-5 w-5 text-success-500" />;
    case 'AT_RISK':
      return <AlertTriangle className="h-5 w-5 text-warning-500" />;
    case 'MISSED':
      return <Ban className="h-5 w-5 text-danger-500" />;
    default:
      return <CircleDot className="h-5 w-5 text-gray-400" />;
  }
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: project, isLoading, error } = useProject(id);
  const { data: tasks } = useTasks({ projectId: id });
  const { data: budget } = useBudget(id);
  const { data: alerts } = useAlerts({ projectId: id });
  const { data: allInsights } = useInsights();

  if (isLoading) {
    return (
      <LoadingSpinner
        size="lg"
        text="Loading project..."
        className="py-32"
      />
    );
  }

  if (error || !project) {
    return (
      <EmptyState
        icon={<AlertTriangle className="h-6 w-6" />}
        title="Project not found"
        description="The project you are looking for does not exist or could not be loaded."
        action={
          <Link href="/projects">
            <Button variant="secondary">Back to Projects</Button>
          </Link>
        }
      />
    );
  }

  // Derived data
  const taskList: any[] = Array.isArray(tasks) ? tasks : tasks?.data ?? [];
  const latestTasks = taskList.slice(0, 5);
  const tasksByStatus = taskList.reduce(
    (acc: Record<string, number>, t: any) => {
      acc[t.status] = (acc[t.status] || 0) + 1;
      return acc;
    },
    {},
  );

  const milestones: any[] = project.milestones ?? [];
  const stakeholders: any[] = project.stakeholders ?? [];

  const budgetData = Array.isArray(budget) ? budget : budget?.data ?? [];
  const totalPlanned = project.plannedBudget ?? 0;
  const totalActual =
    project.actualCost ??
    budgetData.reduce((s: number, b: any) => s + (b.actualAmount ?? 0), 0);
  const budgetUsedPct = totalPlanned > 0 ? (totalActual / totalPlanned) * 100 : 0;

  const alertList: any[] = Array.isArray(alerts) ? alerts : alerts?.data ?? [];
  const projectAlerts = alertList.slice(0, 5);

  const insightList: any[] = Array.isArray(allInsights)
    ? allInsights
    : allInsights?.data ?? [];
  const projectInsights = insightList
    .filter((i: any) => i.projectId === id)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-gray-500">
        <Link href="/projects" className="hover:text-gray-700">
          Projects
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-gray-900">{project.name}</span>
      </nav>

      {/* Project Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">
              {project.name}
            </h1>
            <span
              className={cn(
                'h-3 w-3 rounded-full',
                healthColor(project.healthStatus),
              )}
              title={`Health: ${project.healthStatus}`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={statusColor(project.status)}>
              {project.status?.replace('_', ' ')}
            </Badge>
            <Badge variant={priorityVariant(project.priority)}>
              {project.priority}
            </Badge>
            {project.startDate && (
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatDate(project.startDate)} &mdash;{' '}
                {project.endDate ? formatDate(project.endDate) : 'Ongoing'}
              </span>
            )}
          </div>
        </div>
        <Link href={`/projects/${id}/edit`}>
          <Button
            variant="secondary"
            icon={<Pencil className="h-4 w-4" />}
          >
            Edit
          </Button>
        </Link>
      </div>

      {/* Overview */}
      <Card>
        <CardContent className="space-y-4">
          {project.description && (
            <p className="text-sm leading-relaxed text-gray-600">
              {project.description}
            </p>
          )}
          <ProgressBar value={project.completionPercentage ?? 0} />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {taskList.length}
              </p>
              <p className="text-xs text-gray-500">Total Tasks</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {milestones.length}
              </p>
              <p className="text-xs text-gray-500">Milestones</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {stakeholders.length}
              </p>
              <p className="text-xs text-gray-500">Team Members</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(totalPlanned)}
              </p>
              <p className="text-xs text-gray-500">Budget</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: 2/3 */}
        <div className="space-y-6 lg:col-span-2">
          {/* Tasks Summary */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <ListChecks className="h-5 w-5 text-primary-500" />
                  Tasks
                </CardTitle>
                <Link
                  href={`/tasks?projectId=${id}`}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  View All Tasks
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Status breakdown */}
              <div className="flex flex-wrap gap-3">
                {Object.entries(tasksByStatus).map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center gap-1.5 rounded-md bg-gray-50 px-2.5 py-1.5 text-xs"
                  >
                    {taskStatusIcon(status)}
                    <span className="font-medium text-gray-700">
                      {count as number}
                    </span>
                    <span className="text-gray-500">
                      {status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
                {Object.keys(tasksByStatus).length === 0 && (
                  <p className="text-sm text-gray-400">No tasks yet</p>
                )}
              </div>

              {/* Latest tasks */}
              {latestTasks.length > 0 && (
                <div className="divide-y divide-gray-100">
                  {latestTasks.map((task: any) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <div className="flex items-center gap-2">
                        {taskStatusIcon(task.status)}
                        <span className="text-sm font-medium text-gray-800">
                          {task.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        {task.assignee && (
                          <span className="flex items-center gap-1">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-[10px] font-medium text-primary-700">
                              {getInitials(task.assignee.name ?? task.assignee)}
                            </span>
                            <span className="hidden sm:inline">
                              {typeof task.assignee === 'string'
                                ? task.assignee
                                : task.assignee.name}
                            </span>
                          </span>
                        )}
                        {task.dueDate && (
                          <span className="whitespace-nowrap">
                            {formatDate(task.dueDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Milestones */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Milestone className="h-5 w-5 text-primary-500" />
                Milestones
              </CardTitle>
            </CardHeader>
            <CardContent>
              {milestones.length === 0 ? (
                <p className="py-4 text-center text-sm text-gray-400">
                  No milestones defined
                </p>
              ) : (
                <div className="relative space-y-0">
                  {milestones.map((ms: any, idx: number) => (
                    <div key={ms.id} className="relative flex gap-4 pb-6">
                      {/* Timeline line */}
                      {idx < milestones.length - 1 && (
                        <div className="absolute left-[9px] top-6 h-full w-0.5 bg-gray-200" />
                      )}
                      {/* Icon */}
                      <div className="relative z-10 shrink-0">
                        {milestoneStatusIcon(ms.status)}
                      </div>
                      {/* Content */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {ms.title ?? ms.name}
                            </p>
                            {ms.description && (
                              <p className="mt-0.5 text-xs text-gray-500">
                                {ms.description}
                              </p>
                            )}
                          </div>
                          <Badge className={statusColor(ms.status)}>
                            {ms.status?.replace('_', ' ')}
                          </Badge>
                        </div>
                        {ms.dueDate && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                            <CalendarDays className="h-3 w-3" />
                            {formatDate(ms.dueDate)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Budget */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-primary-500" />
                  Budget
                </CardTitle>
                <Link
                  href={`/budget?projectId=${id}`}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  View Budget
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">
                    Planned
                  </p>
                  <p className="mt-0.5 text-lg font-semibold text-gray-900">
                    {formatCurrency(totalPlanned)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">
                    Actual
                  </p>
                  <p className="mt-0.5 text-lg font-semibold text-gray-900">
                    {formatCurrency(totalActual)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">
                    Variance
                  </p>
                  <p
                    className={cn(
                      'mt-0.5 text-lg font-semibold',
                      totalActual > totalPlanned
                        ? 'text-danger-600'
                        : 'text-success-600',
                    )}
                  >
                    {totalActual > totalPlanned ? '+' : ''}
                    {formatCurrency(totalActual - totalPlanned)}
                  </p>
                </div>
              </div>

              {/* Mini bar chart */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Budget Utilization</span>
                  <span className="font-medium">
                    {Math.round(budgetUsedPct)}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      budgetUsedPct > 100
                        ? 'bg-danger-500'
                        : budgetUsedPct > 80
                          ? 'bg-warning-500'
                          : 'bg-success-500',
                    )}
                    style={{ width: `${Math.min(budgetUsedPct, 100)}%` }}
                  />
                </div>
                {budgetUsedPct > 100 && (
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-danger-300"
                      style={{
                        width: `${Math.min(budgetUsedPct - 100, 100)}%`,
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Budget line items */}
              {budgetData.length > 0 && (
                <div className="divide-y divide-gray-100 text-sm">
                  {budgetData.slice(0, 5).map((item: any) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between py-2"
                    >
                      <span className="text-gray-700">
                        {item.category ?? item.name}
                      </span>
                      <div className="flex gap-4 text-xs">
                        <span className="text-gray-400">
                          Plan: {formatCurrency(item.plannedAmount ?? 0)}
                        </span>
                        <span className="font-medium text-gray-700">
                          Act: {formatCurrency(item.actualAmount ?? 0)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Team */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary-500" />
                Team
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stakeholders.length === 0 ? (
                <p className="py-4 text-center text-sm text-gray-400">
                  No team members assigned
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {stakeholders.map((s: any) => (
                    <div
                      key={s.id}
                      className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                        {getInitials(s.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {s.name}
                        </p>
                        {s.email && (
                          <p className="truncate text-xs text-gray-500">
                            {s.email}
                          </p>
                        )}
                      </div>
                      {s.role && (
                        <Badge variant="default" className="shrink-0">
                          {s.role}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: 1/3 - Alerts & Insights */}
        <div className="space-y-6">
          {/* Recent Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning-500" />
                Recent Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {projectAlerts.length === 0 ? (
                <p className="py-4 text-center text-sm text-gray-400">
                  No alerts for this project
                </p>
              ) : (
                <div className="space-y-3">
                  {projectAlerts.map((alert: any) => (
                    <div
                      key={alert.id}
                      className={cn(
                        'rounded-lg border-l-4 p-3',
                        severityColor(alert.severity),
                      )}
                    >
                      <p className="text-sm font-medium text-gray-900">
                        {alert.title ?? alert.message}
                      </p>
                      {alert.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">
                          {alert.description}
                        </p>
                      )}
                      <div className="mt-1.5 flex items-center gap-2">
                        <Badge
                          variant={
                            alert.severity === 'CRITICAL'
                              ? 'danger'
                              : alert.severity === 'WARNING'
                                ? 'warning'
                                : 'info'
                          }
                        >
                          {alert.severity}
                        </Badge>
                        {alert.createdAt && (
                          <span className="text-xs text-gray-400">
                            {timeAgo(alert.createdAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-warning-500" />
                AI Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              {projectInsights.length === 0 ? (
                <p className="py-4 text-center text-sm text-gray-400">
                  No insights available
                </p>
              ) : (
                <div className="space-y-3">
                  {projectInsights.map((insight: any) => (
                    <div
                      key={insight.id}
                      className="rounded-lg border border-gray-100 bg-gray-50 p-3"
                    >
                      <div className="flex items-start gap-2">
                        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-warning-500" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900">
                            {insight.title ?? insight.type}
                          </p>
                          <p className="mt-0.5 line-clamp-3 text-xs text-gray-500">
                            {insight.content ?? insight.summary}
                          </p>
                          {insight.recommendation && (
                            <p className="mt-1 text-xs font-medium text-primary-600">
                              {insight.recommendation}
                            </p>
                          )}
                          {insight.createdAt && (
                            <p className="mt-1 text-xs text-gray-400">
                              {timeAgo(insight.createdAt)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
