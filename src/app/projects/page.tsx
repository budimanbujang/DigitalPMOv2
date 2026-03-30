'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  FolderKanban,
  ListChecks,
  Milestone,
  Users,
} from 'lucide-react';
import { useProjects } from '@/lib/hooks/useProjects';
import { cn, formatCurrency, healthColor, statusColor } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Planning', value: 'PLANNING' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'On Hold', value: 'ON_HOLD' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const PRIORITY_OPTIONS = [
  { label: 'All Priorities', value: '' },
  { label: 'Critical', value: 'CRITICAL' },
  { label: 'High', value: 'HIGH' },
  { label: 'Medium', value: 'MEDIUM' },
  { label: 'Low', value: 'LOW' },
];

const HEALTH_OPTIONS = [
  { label: 'All Health', value: '' },
  { label: 'Green', value: 'GREEN' },
  { label: 'Amber', value: 'AMBER' },
  { label: 'Red', value: 'RED' },
];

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

export default function ProjectsPage() {
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [health, setHealth] = useState('');
  const [search, setSearch] = useState('');

  const filters = useMemo(() => {
    const f: Record<string, string> = {};
    if (status) f.status = status;
    if (priority) f.priority = priority;
    if (health) f.health = health;
    if (search) f.search = search;
    return f;
  }, [status, priority, health, search]);

  const { data: projects, isLoading, error } = useProjects(filters);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor all your projects
          </p>
        </div>
        <Link href="/projects/new">
          <Button icon={<Plus className="h-4 w-4" />}>New Project</Button>
        </Link>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="py-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              options={STATUS_OPTIONS}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              placeholder="All Statuses"
            />
            <Select
              options={PRIORITY_OPTIONS}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              placeholder="All Priorities"
            />
            <Select
              options={HEALTH_OPTIONS}
              value={health}
              onChange={(e) => setHealth(e.target.value)}
              placeholder="All Health"
            />
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      {isLoading ? (
        <LoadingSpinner size="lg" text="Loading projects..." className="py-20" />
      ) : error ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="Failed to load projects"
          description="An error occurred while fetching projects. Please try again."
        />
      ) : !projects || projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="No projects found"
          description="Get started by creating your first project or adjust your filters."
          action={
            <Link href="/projects/new">
              <Button icon={<Plus className="h-4 w-4" />}>New Project</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project: any) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="space-y-4">
                  {/* Title Row */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-1 text-base font-semibold text-gray-900">
                      {project.name}
                    </h3>
                    <span
                      className={cn(
                        'mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full',
                        healthColor(project.healthStatus),
                      )}
                      title={`Health: ${project.healthStatus}`}
                    />
                  </div>

                  {/* Description */}
                  {project.description && (
                    <p className="line-clamp-2 text-sm text-gray-500">
                      {project.description}
                    </p>
                  )}

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2">
                    <Badge className={statusColor(project.status)}>
                      {project.status?.replace('_', ' ')}
                    </Badge>
                    <Badge variant={priorityVariant(project.priority)}>
                      {project.priority}
                    </Badge>
                  </div>

                  {/* Progress */}
                  <ProgressBar
                    value={project.completionPercentage ?? 0}
                    size="sm"
                  />

                  {/* Budget */}
                  {(project.plannedBudget != null || project.actualCost != null) && (
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>
                        Budget:{' '}
                        <span className="font-medium text-gray-700">
                          {formatCurrency(project.plannedBudget ?? 0)}
                        </span>
                      </span>
                      <span>
                        Spent:{' '}
                        <span className="font-medium text-gray-700">
                          {formatCurrency(project.actualCost ?? 0)}
                        </span>
                      </span>
                    </div>
                  )}

                  {/* Counts */}
                  <div className="flex items-center gap-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <ListChecks className="h-3.5 w-3.5" />
                      {project._count?.tasks ?? project.taskCount ?? 0} Tasks
                    </span>
                    <span className="flex items-center gap-1">
                      <Milestone className="h-3.5 w-3.5" />
                      {project._count?.milestones ?? project.milestoneCount ?? 0}{' '}
                      Milestones
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {project._count?.stakeholders ??
                        project.stakeholderCount ??
                        0}{' '}
                      Team
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
