'use client';

import { Mail, Building2, Briefcase, MessageSquare } from 'lucide-react';
import { store } from '@/lib/store';
import { initials, timeAgo, cn } from '@/lib/utils';

const COLORS = ['bg-blue-100 text-blue-700', 'bg-emerald-100 text-emerald-700', 'bg-orange-100 text-orange-700', 'bg-purple-100 text-purple-700', 'bg-pink-100 text-pink-700', 'bg-cyan-100 text-cyan-700'];

function colorFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return COLORS[Math.abs(h) % COLORS.length];
}

export default function Stakeholders() {
  const stakeholders = store.stakeholders();
  const projects = store.projects();
  const allTasks = store.tasks();
  const chaseLogs = store.chaseLogs();

  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Stakeholders</h1>
        <p className="mt-1 text-sm text-gray-500">Team members and their project involvement</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stakeholders.map(s => {
          const projCount = projects.filter(p => p.stakeholderIds.includes(s.id)).length;
          const taskCount = allTasks.filter(t => t.assigneeId === s.id).length;
          const chases = chaseLogs.filter(c => c.stakeholderId === s.id);
          return (
            <div key={s.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-4">
                <div className={cn('flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold', colorFor(s.name))}>
                  {initials(s.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900">{s.name}</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-1"><Mail className="h-3 w-3" />{s.email}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700">
                      {s.role.replace('_', ' ')}
                    </span>
                    {s.department && (
                      <span className="text-[10px] text-gray-500 flex items-center gap-1">
                        <Building2 className="h-3 w-3" />{s.department}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex gap-4 border-t border-gray-100 pt-3 text-xs">
                <div className="flex items-center gap-1 text-gray-500">
                  <Briefcase className="h-3 w-3" /><span className="font-semibold text-gray-900">{projCount}</span> projects
                </div>
                <div className="text-gray-500">
                  <span className="font-semibold text-gray-900">{taskCount}</span> tasks
                </div>
                {chases.length > 0 && (
                  <div className="flex items-center gap-1 text-orange-600">
                    <MessageSquare className="h-3 w-3" /><span className="font-semibold">{chases.length}</span> chases
                  </div>
                )}
              </div>
              {chases.length > 0 && (
                <div className="mt-3 rounded-lg bg-orange-50 p-3 text-[11px] text-gray-700">
                  <div className="font-semibold text-orange-700">Latest AI chase:</div>
                  <div className="mt-1 line-clamp-2">{chases[0].message}</div>
                  <div className="mt-1 text-gray-500">{timeAgo(chases[0].sentAt)}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
