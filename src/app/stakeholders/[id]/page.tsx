'use client';

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Mail,
  Building2,
  Briefcase,
  ClipboardList,
  MessageSquare,
  User,
} from 'lucide-react';
import useSWR from 'swr';
import {
  cn,
  getInitials,
  formatDate,
  timeAgo,
  statusColor,
} from '@/lib/utils';
import { useTasks } from '@/lib/hooks/useTasks';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface Stakeholder {
  id: string;
  name: string;
  email: string;
  role: string;
  department?: string;
  projects?: Array<{
    id: string;
    project?: { id: string; name: string };
    projectId?: string;
    projectName?: string;
    role?: string;
  }>;
}

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate?: string;
  project?: { id: string; name: string };
}

interface ChaseLog {
  id: string;
  message: string;
  sentAt?: string;
  createdAt: string;
  type?: string;
}

const ROLE_LABELS: Record<string, string> = {
  PROJECT_MANAGER: 'Project Manager',
  DEVELOPER: 'Developer',
  DESIGNER: 'Designer',
  QA_ENGINEER: 'QA Engineer',
  BUSINESS_ANALYST: 'Business Analyst',
  STAKEHOLDER: 'Stakeholder',
  EXECUTIVE: 'Executive',
};

const ROLE_BADGE_VARIANT: Record<string, 'info' | 'success' | 'warning' | 'danger' | 'default'> = {
  PROJECT_MANAGER: 'info',
  DEVELOPER: 'success',
  DESIGNER: 'warning',
  QA_ENGINEER: 'danger',
  BUSINESS_ANALYST: 'info',
  STAKEHOLDER: 'default',
  EXECUTIVE: 'warning',
};

const STATUS_LABELS: Record<string, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  BLOCKED: 'Blocked',
  DONE: 'Done',
};

const AVATAR_COLORS = [
  'bg-primary-100 text-primary-700',
  'bg-success-100 text-success-700',
  'bg-warning-100 text-warning-700',
  'bg-danger-100 text-danger-700',
  'bg-purple-100 text-purple-700',
  'bg-cyan-100 text-cyan-700',
];

function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function StakeholderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const {
    data: stakeholderData,
    error: stakeholderError,
    isLoading: stakeholderLoading,
  } = useSWR(id ? `/api/stakeholders/${id}` : null, fetcher);

  const { data: tasksData, isLoading: tasksLoading } = useTasks(
    id ? { assigneeId: id } : undefined,
  );

  const { data: chaseData } = useSWR(
    id ? `/api/stakeholders/${id}/chase-log` : null,
    fetcher,
  );

  const stakeholder: Stakeholder | null = useMemo(() => {
    if (!stakeholderData) return null;
    return stakeholderData.data ?? stakeholderData;
  }, [stakeholderData]);

  const tasks: Task[] = useMemo(() => {
    if (!tasksData) return [];
    return Array.isArray(tasksData) ? tasksData : tasksData.data ?? [];
  }, [tasksData]);

  const chaseLogs: ChaseLog[] = useMemo(() => {
    if (!chaseData) return [];
    return Array.isArray(chaseData) ? chaseData : chaseData.data ?? [];
  }, [chaseData]);

  if (stakeholderLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner size="lg" text="Loading stakeholder..." />
      </div>
    );
  }

  if (stakeholderError || !stakeholder) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<User className="h-6 w-6" />}
          title="Stakeholder not found"
          description="The stakeholder you are looking for does not exist or has been removed."
          action={
            <Button variant="secondary" onClick={() => router.push('/stakeholders')}>
              Back to Stakeholders
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Back Button */}
      <Link
        href="/stakeholders"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Stakeholders
      </Link>

      {/* Profile Header */}
      <Card>
        <CardContent className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <div
            className={cn(
              'flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-2xl font-bold',
              avatarColor(stakeholder.name),
            )}
          >
            {getInitials(stakeholder.name)}
          </div>
          <div className="flex-1 text-center sm:text-left space-y-2">
            <h1 className="text-xl font-bold text-gray-900">
              {stakeholder.name}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              <Badge
                variant={ROLE_BADGE_VARIANT[stakeholder.role] ?? 'default'}
              >
                {ROLE_LABELS[stakeholder.role] ?? stakeholder.role}
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500">
                <Mail className="h-3.5 w-3.5" />
                {stakeholder.email}
              </span>
              {stakeholder.department && (
                <span className="flex items-center gap-1 text-sm text-gray-500">
                  <Building2 className="h-3.5 w-3.5" />
                  {stakeholder.department}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Projects */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-gray-500" />
              <CardTitle>Projects</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {stakeholder.projects && stakeholder.projects.length > 0 ? (
              <div className="space-y-3">
                {stakeholder.projects.map((sp) => {
                  const name =
                    sp.project?.name ?? sp.projectName ?? 'Unknown Project';
                  const projectId = sp.project?.id ?? sp.projectId ?? sp.id;
                  return (
                    <div
                      key={sp.id}
                      className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-4 py-3"
                    >
                      <Link
                        href={`/projects/${projectId}`}
                        className="text-sm font-medium text-gray-900 hover:text-primary-600 transition-colors"
                      >
                        {name}
                      </Link>
                      {sp.role && (
                        <Badge variant="default">
                          {ROLE_LABELS[sp.role] ?? sp.role}
                        </Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-gray-400">
                Not assigned to any projects yet.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Tasks */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-gray-500" />
              <CardTitle>Assigned Tasks</CardTitle>
              {tasks.length > 0 && (
                <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gray-200 px-1.5 text-xs font-medium text-gray-600">
                  {tasks.length}
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {tasksLoading ? (
              <div className="flex justify-center py-6">
                <LoadingSpinner size="sm" />
              </div>
            ) : tasks.length > 0 ? (
              <div className="space-y-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 bg-gray-50 px-4 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {task.title}
                      </p>
                      {task.project && (
                        <p className="text-xs text-gray-500">
                          {task.project.name}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge className={statusColor(task.status)}>
                        {STATUS_LABELS[task.status] ?? task.status}
                      </Badge>
                      {task.dueDate && (
                        <span className="text-xs text-gray-400">
                          {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-gray-400">
                No tasks assigned.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Chase Log */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-gray-500" />
            <CardTitle>Chase Log</CardTitle>
            {chaseLogs.length > 0 && (
              <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gray-200 px-1.5 text-xs font-medium text-gray-600">
                {chaseLogs.length}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {chaseLogs.length > 0 ? (
            <div className="space-y-3">
              {chaseLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex gap-3 rounded-lg border border-gray-100 bg-gray-50 px-4 py-3"
                >
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100">
                    <MessageSquare className="h-3.5 w-3.5 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {log.message}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {timeAgo(log.sentAt ?? log.createdAt)}
                    </p>
                  </div>
                  {log.type && (
                    <Badge variant="default" className="shrink-0 self-start">
                      {log.type}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-gray-400">
              No chase reminders have been sent yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
