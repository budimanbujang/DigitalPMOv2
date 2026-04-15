'use client';

import { useState } from 'react';
import { AlertTriangle, AlertCircle, Info, CheckCheck, CheckCircle2 } from 'lucide-react';
import { store } from '@/lib/store';
import { generateAlerts } from '@/lib/ai';
import { timeAgo, cn } from '@/lib/utils';

export default function Alerts() {
  const [_, setTick] = useState(0);
  const refresh = () => setTick(t => t + 1);
  const [filter, setFilter] = useState('ALL');

  const alerts = store.alerts().filter(a => filter === 'ALL' || a.severity === filter);
  const unread = store.alerts().filter(a => !a.isAcknowledged).length;
  const projects = store.projects();

  const handleGenerate = () => {
    generateAlerts();
    refresh();
  };

  const ack = (id: string) => { store.acknowledgeAlert(id); refresh(); };
  const ackAll = () => { store.acknowledgeAllAlerts(); refresh(); };

  return (
    <div className="space-y-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Alert Center</h1>
          {unread > 0 && <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">{unread}</span>}
        </div>
        <div className="flex gap-2">
          <button onClick={handleGenerate} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50">
            Generate Alerts
          </button>
          {unread > 0 && (
            <button onClick={ackAll} className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
              <CheckCheck className="h-4 w-4" />Acknowledge All
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-1 rounded-lg bg-gray-100 p-1 w-fit">
        {['ALL', 'CRITICAL', 'WARNING', 'INFO'].map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={cn('rounded-md px-4 py-1.5 text-xs font-medium', filter === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600')}>
            {t}
          </button>
        ))}
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-300" />
          <h3 className="mt-3 text-sm font-semibold text-gray-900">No alerts</h3>
          <p className="mt-1 text-sm text-gray-500">Click &quot;Generate Alerts&quot; to detect issues across your projects.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map(a => {
            const Icon = a.severity === 'CRITICAL' ? AlertTriangle : a.severity === 'WARNING' ? AlertCircle : Info;
            const project = a.projectId ? projects.find(p => p.id === a.projectId) : null;
            return (
              <div key={a.id} className={cn('flex gap-4 rounded-xl border-l-4 border border-gray-200 bg-white p-4 shadow-sm',
                a.severity === 'CRITICAL' && 'border-l-red-500',
                a.severity === 'WARNING' && 'border-l-orange-500',
                a.severity === 'INFO' && 'border-l-blue-500',
                a.isAcknowledged && 'opacity-60')}>
                <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                  a.severity === 'CRITICAL' && 'bg-red-100 text-red-600',
                  a.severity === 'WARNING' && 'bg-orange-100 text-orange-600',
                  a.severity === 'INFO' && 'bg-blue-100 text-blue-600')}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="mb-1 flex items-center gap-2">
                    <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-semibold',
                      a.severity === 'CRITICAL' && 'bg-red-100 text-red-700',
                      a.severity === 'WARNING' && 'bg-orange-100 text-orange-700',
                      a.severity === 'INFO' && 'bg-blue-100 text-blue-700')}>{a.severity}</span>
                    {project && <span className="text-xs text-gray-500">{project.name}</span>}
                    <span className="ml-auto text-[11px] text-gray-400">{timeAgo(a.createdAt)}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900">{a.title}</h3>
                  <p className="mt-1 text-sm text-gray-600">{a.message}</p>
                </div>
                {!a.isAcknowledged ? (
                  <button onClick={() => ack(a.id)} className="text-xs font-medium text-primary-600 hover:underline">Acknowledge</button>
                ) : <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
