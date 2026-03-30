'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  Plus,
  ListTodo,
  Columns3,
  Calendar,
  User,
  Flag,
  ClipboardList,
} from 'lucide-react';
import { useTasks } from '@/lib/hooks/useTasks';
import { useProjects } from '@/lib/hooks/useProjects';
import { cn, formatDate, isOverdue, getInitials, statusColor } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  projectId?: string;
  project?: { id: string; name: string };
  assignee?: { id: string; name: string; email: string };
  assigneeId?: string;
}

interface Stakeholder {
  id: string;
  name: string;
  email: string;
}

const COLUMNS = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE'] as const;

const COLUMN_LABELS: Record<string, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  BLOCKED: 'Blocked',
  DONE: 'Done',
};

const COLUMN_COLORS: Record<string, string> = {
  TODO: 'border-t-gray-400',
  IN_PROGRESS: 'border-t-primary-500',
  BLOCKED: 'border-t-warning-500',
  DONE: 'border-t-success-500',
};

const PRIORITY_OPTIONS = [
  { label: 'All Priorities', value: '' },
  { label: 'Critical', value: 'CRITICAL' },
  { label: 'High', value: 'HIGH' },
  { label: 'Medium', value: 'MEDIUM' },
  { label: 'Low', value: 'LOW' },
];

function priorityBadgeVariant(priority: string): 'danger' | 'warning' | 'info' | 'default' {
  switch (priority) {
    case 'CRITICAL':
      return 'danger';
    case 'HIGH':
      return 'warning';
    case 'MEDIUM':
      return 'info';
    default:
      return 'default';
  }
}

export default function TasksPage() {
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [modalOpen, setModalOpen] = useState(false);
  const [filterProject, setFilterProject] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formProject, setFormProject] = useState('');
  const [formAssignee, setFormAssignee] = useState('');
  const [formPriority, setFormPriority] = useState('MEDIUM');
  const [formDueDate, setFormDueDate] = useState('');

  const filters: Record<string, string> = {};
  if (filterProject) filters.projectId = filterProject;
  if (filterAssignee) filters.assigneeId = filterAssignee;
  if (filterPriority) filters.priority = filterPriority;

  const { data: tasks, error, isLoading, mutate } = useTasks(
    Object.keys(filters).length > 0 ? filters : undefined,
  );
  const { data: projects } = useProjects();

  const taskList: Task[] = useMemo(() => {
    if (!tasks) return [];
    return Array.isArray(tasks) ? tasks : tasks.data ?? [];
  }, [tasks]);

  const projectOptions = useMemo(() => {
    if (!projects) return [];
    const list = Array.isArray(projects) ? projects : projects.data ?? [];
    return list.map((p: { id: string; name: string }) => ({
      label: p.name,
      value: p.id,
    }));
  }, [projects]);

  const assigneeOptions = useMemo(() => {
    const seen = new Map<string, string>();
    taskList.forEach((t) => {
      if (t.assignee && !seen.has(t.assignee.id)) {
        seen.set(t.assignee.id, t.assignee.name);
      }
    });
    return Array.from(seen.entries()).map(([value, label]) => ({ label, value }));
  }, [taskList]);

  const grouped = useMemo(() => {
    const map: Record<string, Task[]> = {
      TODO: [],
      IN_PROGRESS: [],
      BLOCKED: [],
      DONE: [],
    };
    taskList.forEach((t) => {
      const col = COLUMNS.includes(t.status as typeof COLUMNS[number])
        ? t.status
        : 'TODO';
      map[col].push(t);
    });
    return map;
  }, [taskList]);

  const resetForm = useCallback(() => {
    setFormTitle('');
    setFormDescription('');
    setFormProject('');
    setFormAssignee('');
    setFormPriority('MEDIUM');
    setFormDueDate('');
  }, []);

  const handleCreate = async () => {
    if (!formTitle.trim()) return;
    setSubmitting(true);
    try {
      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle.trim(),
          description: formDescription.trim() || undefined,
          projectId: formProject || undefined,
          assigneeId: formAssignee || undefined,
          priority: formPriority,
          dueDate: formDueDate || undefined,
        }),
      });
      await mutate();
      resetForm();
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  // Render a single task card
  const TaskCard = ({ task }: { task: Task }) => (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="px-4 py-3 space-y-2">
        <p className="text-sm font-medium text-gray-900 leading-snug">
          {task.title}
        </p>
        {task.project && (
          <p className="text-xs text-gray-500 truncate">{task.project.name}</p>
        )}
        <div className="flex items-center justify-between gap-2">
          <Badge variant={priorityBadgeVariant(task.priority)}>
            {task.priority}
          </Badge>
          {task.assignee && (
            <div
              className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700"
              title={task.assignee.name}
            >
              {getInitials(task.assignee.name)}
            </div>
          )}
        </div>
        {task.dueDate && (
          <div
            className={cn(
              'flex items-center gap-1 text-xs',
              isOverdue(task.dueDate) && task.status !== 'DONE'
                ? 'text-danger-600 font-medium'
                : 'text-gray-500',
            )}
          >
            <Calendar className="h-3 w-3" />
            {formatDate(task.dueDate)}
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner size="lg" text="Loading tasks..." />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={<ClipboardList className="h-6 w-6" />}
        title="Failed to load tasks"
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
        <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-gray-300 overflow-hidden">
            <button
              onClick={() => setView('kanban')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition-colors',
                view === 'kanban'
                  ? 'bg-primary-50 text-primary-700'
                  : 'bg-white text-gray-600 hover:bg-gray-50',
              )}
            >
              <Columns3 className="h-4 w-4" />
              Board
            </button>
            <button
              onClick={() => setView('list')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition-colors border-l border-gray-300',
                view === 'list'
                  ? 'bg-primary-50 text-primary-700'
                  : 'bg-white text-gray-600 hover:bg-gray-50',
              )}
            >
              <ListTodo className="h-4 w-4" />
              List
            </button>
          </div>
          <Button
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setModalOpen(true)}
          >
            New Task
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-3">
        <div className="w-48">
          <Select
            options={[{ label: 'All Projects', value: '' }, ...projectOptions]}
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            placeholder="All Projects"
          />
        </div>
        <div className="w-48">
          <Select
            options={[{ label: 'All Assignees', value: '' }, ...assigneeOptions]}
            value={filterAssignee}
            onChange={(e) => setFilterAssignee(e.target.value)}
            placeholder="All Assignees"
          />
        </div>
        <div className="w-48">
          <Select
            options={PRIORITY_OPTIONS}
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
          />
        </div>
      </div>

      {/* Content */}
      {taskList.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No tasks found"
          description="Create your first task to get started."
          action={
            <Button
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setModalOpen(true)}
            >
              New Task
            </Button>
          }
        />
      ) : view === 'kanban' ? (
        /* Kanban Board */
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => (
            <div key={col} className="flex flex-col">
              <div
                className={cn(
                  'mb-3 rounded-t-lg border-t-4 bg-gray-50 px-4 py-2.5',
                  COLUMN_COLORS[col],
                )}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-gray-700">
                    {COLUMN_LABELS[col]}
                  </h2>
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gray-200 px-1.5 text-xs font-medium text-gray-600">
                    {grouped[col].length}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                {grouped[col].map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
                {grouped[col].length === 0 && (
                  <p className="py-8 text-center text-xs text-gray-400">
                    No tasks
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-left">
                  <th className="px-4 py-3 font-semibold text-gray-700">Task</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Project</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Assignee</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Status</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Priority</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {taskList.map((task) => (
                  <tr key={task.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">
                      {task.title}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {task.project?.name ?? '\u2014'}
                    </td>
                    <td className="px-4 py-3">
                      {task.assignee ? (
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 text-[10px] font-semibold text-primary-700">
                            {getInitials(task.assignee.name)}
                          </span>
                          <span className="text-gray-700">{task.assignee.name}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">\u2014</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={statusColor(task.status)}>
                        {COLUMN_LABELS[task.status] ?? task.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={priorityBadgeVariant(task.priority)}>
                        {task.priority}
                      </Badge>
                    </td>
                    <td
                      className={cn(
                        'px-4 py-3',
                        task.dueDate &&
                          isOverdue(task.dueDate) &&
                          task.status !== 'DONE'
                          ? 'text-danger-600 font-medium'
                          : 'text-gray-600',
                      )}
                    >
                      {task.dueDate ? formatDate(task.dueDate) : '\u2014'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* New Task Modal */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          resetForm();
        }}
        title="New Task"
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Title"
            placeholder="Enter task title"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            required
          />
          <div className="w-full">
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              rows={3}
              placeholder="Describe the task..."
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Project"
              options={projectOptions}
              value={formProject}
              onChange={(e) => setFormProject(e.target.value)}
              placeholder="Select project"
            />
            <Select
              label="Assignee"
              options={assigneeOptions}
              value={formAssignee}
              onChange={(e) => setFormAssignee(e.target.value)}
              placeholder="Select assignee"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Priority"
              options={[
                { label: 'Critical', value: 'CRITICAL' },
                { label: 'High', value: 'HIGH' },
                { label: 'Medium', value: 'MEDIUM' },
                { label: 'Low', value: 'LOW' },
              ]}
              value={formPriority}
              onChange={(e) => setFormPriority(e.target.value)}
            />
            <Input
              label="Due Date"
              type="date"
              value={formDueDate}
              onChange={(e) => setFormDueDate(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setModalOpen(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              loading={submitting}
              disabled={!formTitle.trim()}
            >
              Create Task
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
