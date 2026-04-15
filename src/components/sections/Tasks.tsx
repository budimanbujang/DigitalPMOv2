'use client';

import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { store } from '@/lib/store';
import { fmtDate, daysUntil, initials, cn } from '@/lib/utils';

const COLUMNS = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE'] as const;
const LABELS: Record<string, string> = { TODO: 'To Do', IN_PROGRESS: 'In Progress', BLOCKED: 'Blocked', DONE: 'Done' };
const COLORS: Record<string, string> = { TODO: 'border-t-gray-400', IN_PROGRESS: 'border-t-blue-500', BLOCKED: 'border-t-orange-500', DONE: 'border-t-emerald-500' };

export default function Tasks() {
  const [filterProject, setFilterProject] = useState('');
  const projects = store.projects();
  const allTasks = store.tasks();
  const tasks = filterProject ? allTasks.filter(t => t.projectId === filterProject) : allTasks;

  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        <p className="mt-1 text-sm text-gray-500">Cross-project task board</p>
      </div>

      <select value={filterProject} onChange={e => setFilterProject(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
        <option value="">All Projects</option>
        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col);
          return (
            <div key={col}>
              <div className={cn('mb-3 rounded-t-lg border-t-4 bg-white px-4 py-3 shadow-sm', COLORS[col])}>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">{LABELS[col]}</h3>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium">{colTasks.length}</span>
                </div>
              </div>
              <div className="space-y-2">
                {colTasks.map(t => {
                  const project = projects.find(p => p.id === t.projectId);
                  const assignee = t.assigneeId ? store.stakeholder(t.assigneeId) : null;
                  const overdue = t.status !== 'DONE' && daysUntil(t.dueDate) < 0;
                  return (
                    <div key={t.id} className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
                      <p className="mb-2 text-sm font-medium text-gray-900">{t.title}</p>
                      <p className="mb-2 text-[11px] text-gray-500">{project?.name}</p>
                      <div className="flex items-center justify-between">
                        <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-medium',
                          t.priority === 'CRITICAL' && 'bg-red-50 text-red-700',
                          t.priority === 'HIGH' && 'bg-orange-50 text-orange-700',
                          t.priority === 'MEDIUM' && 'bg-yellow-50 text-yellow-700',
                          t.priority === 'LOW' && 'bg-gray-100 text-gray-600')}>{t.priority}</span>
                        {assignee && (
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700" title={assignee.name}>
                            {initials(assignee.name)}
                          </div>
                        )}
                      </div>
                      <div className={cn('mt-2 flex items-center gap-1 text-[11px]', overdue ? 'text-red-600 font-medium' : 'text-gray-500')}>
                        <Calendar className="h-3 w-3" />{fmtDate(t.dueDate)}
                      </div>
                    </div>
                  );
                })}
                {colTasks.length === 0 && <p className="py-6 text-center text-xs text-gray-400">No tasks</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
