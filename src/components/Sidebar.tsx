'use client';

import { LayoutDashboard, FolderKanban, CheckSquare, DollarSign, Brain, Bell, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

export type Section = 'dashboard' | 'projects' | 'tasks' | 'budget' | 'insights' | 'alerts' | 'stakeholders';

const NAV: { id: Section; label: string; icon: any }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'budget', label: 'Budget', icon: DollarSign },
  { id: 'insights', label: 'AI Insights', icon: Brain },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'stakeholders', label: 'Stakeholders', icon: Users },
];

export default function Sidebar({ active, onChange, alertCount }: { active: Section; onChange: (s: Section) => void; alertCount: number }) {
  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-gray-900 text-white">
      <div className="flex h-16 items-center gap-2 border-b border-gray-800 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
          <LayoutDashboard className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm font-bold">Digital PMO</div>
          <div className="text-[10px] text-gray-400">Agentic Platform</div>
        </div>
      </div>
      <nav className="px-3 py-4 space-y-1">
        {NAV.map(item => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-primary-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.id === 'alerts' && alertCount > 0 && (
                <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold">{alertCount}</span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
