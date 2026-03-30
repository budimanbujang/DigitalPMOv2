'use client';

import { usePathname } from 'next/navigation';
import { Bell, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/projects': 'Projects',
  '/tasks': 'Tasks',
  '/budget': 'Budget',
  '/insights': 'AI Insights',
  '/alerts': 'Alerts',
  '/stakeholders': 'Stakeholders',
};

function getPageTitle(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname];

  // Match nested routes (e.g. /projects/123 -> "Projects")
  const base = '/' + pathname.split('/')[1];
  return pageTitles[base] ?? 'Digital PMO';
}

interface HeaderProps {
  alertCount?: number;
}

export default function Header({ alertCount = 3 }: HeaderProps) {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      {/* Page title */}
      <div className="flex items-center gap-4">
        {/* Spacer for mobile hamburger */}
        <div className="w-8 lg:hidden" />
        <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="h-9 w-64 rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>

        {/* Notification bell */}
        <button
          type="button"
          className="relative rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
        >
          <Bell className="h-5 w-5" />
          {alertCount > 0 && (
            <span
              className={cn(
                'absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white'
              )}
            >
              {alertCount > 99 ? '99+' : alertCount}
            </span>
          )}
        </button>

        {/* User avatar */}
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-600 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          PM
        </button>
      </div>
    </header>
  );
}
