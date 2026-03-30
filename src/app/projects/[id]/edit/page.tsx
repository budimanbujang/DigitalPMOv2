'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useProject } from '@/lib/hooks/useProjects';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

const STATUS_OPTIONS = [
  { label: 'Planning', value: 'PLANNING' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'On Hold', value: 'ON_HOLD' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const PRIORITY_OPTIONS = [
  { label: 'Low', value: 'LOW' },
  { label: 'Medium', value: 'MEDIUM' },
  { label: 'High', value: 'HIGH' },
  { label: 'Critical', value: 'CRITICAL' },
];

const HEALTH_OPTIONS = [
  { label: 'Green', value: 'GREEN' },
  { label: 'Amber', value: 'AMBER' },
  { label: 'Red', value: 'RED' },
];

interface FormErrors {
  name?: string;
  startDate?: string;
  endDate?: string;
  plannedBudget?: string;
  completionPercentage?: string;
  general?: string;
}

function toDateInputValue(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toISOString().split('T')[0];
  } catch {
    return '';
  }
}

export default function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const { data: project, isLoading, error } = useProject(id);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [initialized, setInitialized] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('PLANNING');
  const [priority, setPriority] = useState('MEDIUM');
  const [healthStatus, setHealthStatus] = useState('GREEN');
  const [plannedBudget, setPlannedBudget] = useState('');
  const [completionPercentage, setCompletionPercentage] = useState('');

  // Populate form when project loads
  useEffect(() => {
    if (project && !initialized) {
      setName(project.name ?? '');
      setDescription(project.description ?? '');
      setStartDate(toDateInputValue(project.startDate));
      setEndDate(toDateInputValue(project.endDate));
      setStatus(project.status ?? 'PLANNING');
      setPriority(project.priority ?? 'MEDIUM');
      setHealthStatus(project.healthStatus ?? 'GREEN');
      setPlannedBudget(
        project.plannedBudget != null ? String(project.plannedBudget) : '',
      );
      setCompletionPercentage(
        project.completionPercentage != null
          ? String(project.completionPercentage)
          : '',
      );
      setInitialized(true);
    }
  }, [project, initialized]);

  function validate(): boolean {
    const next: FormErrors = {};
    if (!name.trim()) next.name = 'Project name is required';
    if (!startDate) next.startDate = 'Start date is required';
    if (!endDate) next.endDate = 'End date is required';
    if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
      next.endDate = 'End date must be after start date';
    }
    if (
      plannedBudget &&
      (isNaN(Number(plannedBudget)) || Number(plannedBudget) < 0)
    ) {
      next.plannedBudget = 'Budget must be a positive number';
    }
    if (completionPercentage) {
      const pct = Number(completionPercentage);
      if (isNaN(pct) || pct < 0 || pct > 100) {
        next.completionPercentage = 'Must be between 0 and 100';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || undefined,
          startDate,
          endDate,
          status,
          priority,
          healthStatus,
          plannedBudget: plannedBudget ? Number(plannedBudget) : undefined,
          completionPercentage: completionPercentage
            ? Number(completionPercentage)
            : undefined,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? 'Failed to update project');
      }

      router.push(`/projects/${id}`);
    } catch (err: any) {
      setErrors({ general: err.message ?? 'Something went wrong' });
    } finally {
      setSubmitting(false);
    }
  }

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
        title="Project not found"
        description="The project you are trying to edit does not exist."
        action={
          <Link href="/projects">
            <Button variant="secondary">Back to Projects</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Back link */}
      <Link
        href={`/projects/${id}`}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Project
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Edit Project</CardTitle>
        </CardHeader>
        <CardContent>
          {errors.general && (
            <div className="mb-4 rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <Input
              label="Project Name"
              placeholder="Enter project name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              required
            />

            {/* Description */}
            <div className="w-full">
              <label
                htmlFor="description"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                placeholder="Describe the project objectives and scope..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:ring-offset-0"
              />
            </div>

            {/* Status & Health */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Select
                label="Status"
                options={STATUS_OPTIONS}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              />
              <Select
                label="Priority"
                options={PRIORITY_OPTIONS}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              />
              <Select
                label="Health Status"
                options={HEALTH_OPTIONS}
                value={healthStatus}
                onChange={(e) => setHealthStatus(e.target.value)}
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                error={errors.startDate}
                required
              />
              <Input
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                error={errors.endDate}
                required
              />
            </div>

            {/* Budget & Completion */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Planned Budget ($)"
                type="number"
                min="0"
                step="1000"
                placeholder="0"
                value={plannedBudget}
                onChange={(e) => setPlannedBudget(e.target.value)}
                error={errors.plannedBudget}
              />
              <Input
                label="Completion (%)"
                type="number"
                min="0"
                max="100"
                step="1"
                placeholder="0"
                value={completionPercentage}
                onChange={(e) => setCompletionPercentage(e.target.value)}
                error={errors.completionPercentage}
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
              <Link href={`/projects/${id}`}>
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" loading={submitting}>
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
