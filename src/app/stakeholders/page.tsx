'use client';

import { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { Plus, Users, Briefcase, Mail, Building2 } from 'lucide-react';
import useSWR from 'swr';
import { cn, getInitials } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface Stakeholder {
  id: string;
  name: string;
  email: string;
  role: string;
  department?: string;
  projectCount?: number;
  taskCount?: number;
  _count?: {
    projects?: number;
    tasks?: number;
  };
}

const ROLE_OPTIONS = [
  { label: 'Project Manager', value: 'PROJECT_MANAGER' },
  { label: 'Developer', value: 'DEVELOPER' },
  { label: 'Designer', value: 'DESIGNER' },
  { label: 'QA Engineer', value: 'QA_ENGINEER' },
  { label: 'Business Analyst', value: 'BUSINESS_ANALYST' },
  { label: 'Stakeholder', value: 'STAKEHOLDER' },
  { label: 'Executive', value: 'EXECUTIVE' },
];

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

export default function StakeholdersPage() {
  const { data, error, isLoading, mutate } = useSWR('/api/stakeholders', fetcher);
  const [modalOpen, setModalOpen] = useState(false);
  const [filterRole, setFilterRole] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formDepartment, setFormDepartment] = useState('');

  const stakeholders: Stakeholder[] = useMemo(() => {
    if (!data) return [];
    return Array.isArray(data) ? data : data.data ?? [];
  }, [data]);

  const filtered = useMemo(() => {
    if (!filterRole) return stakeholders;
    return stakeholders.filter((s) => s.role === filterRole);
  }, [stakeholders, filterRole]);

  const resetForm = useCallback(() => {
    setFormName('');
    setFormEmail('');
    setFormRole('');
    setFormDepartment('');
  }, []);

  const handleCreate = async () => {
    if (!formName.trim() || !formEmail.trim()) return;
    setSubmitting(true);
    try {
      await fetch('/api/stakeholders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName.trim(),
          email: formEmail.trim(),
          role: formRole || undefined,
          department: formDepartment.trim() || undefined,
        }),
      });
      await mutate();
      resetForm();
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner size="lg" text="Loading stakeholders..." />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={<Users className="h-6 w-6" />}
        title="Failed to load stakeholders"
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
        <h1 className="text-2xl font-bold text-gray-900">Stakeholders</h1>
        <Button
          icon={<Plus className="h-4 w-4" />}
          onClick={() => setModalOpen(true)}
        >
          Add Stakeholder
        </Button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3">
        <div className="w-56">
          <Select
            options={[{ label: 'All Roles', value: '' }, ...ROLE_OPTIONS]}
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No stakeholders found"
          description="Add stakeholders to your projects to start tracking involvement."
          action={
            <Button
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setModalOpen(true)}
            >
              Add Stakeholder
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((s) => {
            const projects = s.projectCount ?? s._count?.projects ?? 0;
            const tasks = s.taskCount ?? s._count?.tasks ?? 0;

            return (
              <Link key={s.id} href={`/stakeholders/${s.id}`}>
                <Card className="h-full transition-all hover:shadow-md hover:border-primary-200 cursor-pointer">
                  <CardContent className="flex flex-col items-center text-center space-y-3">
                    {/* Avatar */}
                    <div
                      className={cn(
                        'flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold',
                        avatarColor(s.name),
                      )}
                    >
                      {getInitials(s.name)}
                    </div>

                    {/* Name & Email */}
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-gray-900">
                        {s.name}
                      </p>
                      <p className="flex items-center justify-center gap-1 text-xs text-gray-500">
                        <Mail className="h-3 w-3" />
                        {s.email}
                      </p>
                    </div>

                    {/* Role */}
                    <Badge
                      variant={ROLE_BADGE_VARIANT[s.role] ?? 'default'}
                    >
                      {ROLE_LABELS[s.role] ?? s.role}
                    </Badge>

                    {/* Department */}
                    {s.department && (
                      <p className="flex items-center gap-1 text-xs text-gray-500">
                        <Building2 className="h-3 w-3" />
                        {s.department}
                      </p>
                    )}

                    {/* Counts */}
                    <div className="flex w-full items-center justify-center gap-4 border-t border-gray-100 pt-3">
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Briefcase className="h-3 w-3" />
                        <span className="font-medium text-gray-700">
                          {projects}
                        </span>{' '}
                        projects
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Users className="h-3 w-3" />
                        <span className="font-medium text-gray-700">
                          {tasks}
                        </span>{' '}
                        tasks
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {/* Add Stakeholder Modal */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          resetForm();
        }}
        title="Add Stakeholder"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            placeholder="Full name"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            required
          />
          <Input
            label="Email"
            type="email"
            placeholder="email@example.com"
            value={formEmail}
            onChange={(e) => setFormEmail(e.target.value)}
            required
          />
          <Select
            label="Role"
            options={ROLE_OPTIONS}
            value={formRole}
            onChange={(e) => setFormRole(e.target.value)}
            placeholder="Select role"
          />
          <Input
            label="Department"
            placeholder="e.g. Engineering, Marketing"
            value={formDepartment}
            onChange={(e) => setFormDepartment(e.target.value)}
          />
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
              disabled={!formName.trim() || !formEmail.trim()}
            >
              Add Stakeholder
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
