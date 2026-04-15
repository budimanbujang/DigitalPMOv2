'use client';

import { useState, useEffect } from 'react';
import Sidebar, { type Section } from '@/components/Sidebar';
import Dashboard from '@/components/sections/Dashboard';
import Projects from '@/components/sections/Projects';
import Tasks from '@/components/sections/Tasks';
import Budget from '@/components/sections/Budget';
import Insights from '@/components/sections/Insights';
import Alerts from '@/components/sections/Alerts';
import Stakeholders from '@/components/sections/Stakeholders';
import { store } from '@/lib/store';

export default function Page() {
  const [mounted, setMounted] = useState(false);
  const [section, setSection] = useState<Section>('dashboard');
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    setMounted(true);
    setAlertCount(store.alerts().filter(a => !a.isAcknowledged).length);
    const timer = setInterval(() => {
      setAlertCount(store.alerts().filter(a => !a.isAcknowledged).length);
    }, 2000);
    return () => clearInterval(timer);
  }, [section]);

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-sm text-gray-500">Loading Digital PMO...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar active={section} onChange={setSection} alertCount={alertCount} />
      <main className="ml-64">
        {section === 'dashboard' && <Dashboard onNavigate={setSection} />}
        {section === 'projects' && <Projects />}
        {section === 'tasks' && <Tasks />}
        {section === 'budget' && <Budget />}
        {section === 'insights' && <Insights />}
        {section === 'alerts' && <Alerts />}
        {section === 'stakeholders' && <Stakeholders />}
      </main>
    </div>
  );
}
