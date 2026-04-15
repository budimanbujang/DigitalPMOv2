'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { store } from '@/lib/store';
import { fmtCurrency, fmtDate, cn } from '@/lib/utils';

export default function Projects() {
  const [_, setTick] = useState(0);
  const refresh = () => setTick(t => t + 1);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState({ name: '', description: '', startDate: '', endDate: '', priority: 'MEDIUM', totalBudget: '' });

  const projects = store.projects().filter(p => !filter || p.status === filter);

  const handleCreate = () => {
    if (!form.name || !form.startDate || !form.endDate) return;
    store.createProject({
      name: form.name, description: form.description,
      status: 'NOT_STARTED', priority: form.priority as any, healthStatus: 'GREEN',
      startDate: new Date(form.startDate).toISOString(), endDate: new Date(form.endDate).toISOString(),
      completionPercentage: 0, totalBudget: Number(form.totalBudget) || 0, stakeholderIds: [],
    });
    setForm({ name: '', description: '', startDate: '', endDate: '', priority: 'MEDIUM', totalBudget: '' });
    setShowForm(false);
    refresh();
  };

  return (
    <div className="space-y-6 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="mt-1 text-sm text-gray-500">All projects in your portfolio</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
          <Plus className="h-4 w-4" />New Project
        </button>
      </div>

      <div className="flex gap-2">
        {['', 'NOT_STARTED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED'].map(s => (
          <button key={s || 'all'} onClick={() => setFilter(s)}
            className={cn('rounded-lg px-3 py-1.5 text-xs font-medium', filter === s ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200')}>
            {s ? s.replace('_', ' ') : 'All'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.map(p => {
          const items = store.budgetItems(p.id);
          const planned = items.reduce((s, b) => s + b.plannedAmount, 0);
          const actual = items.reduce((s, b) => s + b.actualAmount, 0);
          const tasks = store.tasks({ projectId: p.id });
          return (
            <div key={p.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className={cn('h-2 w-2 rounded-full',
                      p.healthStatus === 'GREEN' && 'bg-emerald-500',
                      p.healthStatus === 'AMBER' && 'bg-orange-400',
                      p.healthStatus === 'RED' && 'bg-red-500')} />
                    <h3 className="text-base font-semibold text-gray-900">{p.name}</h3>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-gray-500">{p.description}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">{p.status.replace('_', ' ')}</span>
                <span className={cn('rounded px-2 py-0.5 text-[10px] font-medium',
                  p.priority === 'CRITICAL' && 'bg-red-50 text-red-700',
                  p.priority === 'HIGH' && 'bg-orange-50 text-orange-700',
                  p.priority === 'MEDIUM' && 'bg-yellow-50 text-yellow-700',
                  p.priority === 'LOW' && 'bg-gray-100 text-gray-600')}>{p.priority}</span>
              </div>

              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-gray-500">Progress</span>
                  <span className="font-medium text-gray-900">{p.completionPercentage}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-primary-600" style={{ width: `${p.completionPercentage}%` }} />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 text-xs">
                <div>
                  <div className="text-gray-400">Budget</div>
                  <div className="font-semibold text-gray-900">{fmtCurrency(actual)} / {fmtCurrency(planned)}</div>
                </div>
                <div>
                  <div className="text-gray-400">Tasks</div>
                  <div className="font-semibold text-gray-900">{tasks.filter(t => t.status === 'DONE').length}/{tasks.length}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-gray-400">Timeline</div>
                  <div className="font-semibold text-gray-900">{fmtDate(p.startDate)} → {fmtDate(p.endDate)}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">New Project</h2>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <Field label="Project Name"><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Description"><textarea className="input" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Start Date"><input type="date" className="input" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} /></Field>
                <Field label="End Date"><input type="date" className="input" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Priority">
                  <select className="input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                    <option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option>
                  </select>
                </Field>
                <Field label="Total Budget"><input type="number" className="input" value={form.totalBudget} onChange={e => setForm({ ...form, totalBudget: e.target.value })} /></Field>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setShowForm(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium">Cancel</button>
              <button onClick={handleCreate} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white">Create</button>
            </div>
          </div>
          <style jsx>{`.input { width: 100%; border: 1px solid #d1d5db; border-radius: 0.5rem; padding: 0.5rem 0.75rem; font-size: 0.875rem; }`}</style>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}
