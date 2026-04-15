'use client';

import { FolderKanban, TrendingUp, DollarSign, AlertTriangle, Brain, ArrowRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, Legend, CartesianGrid } from 'recharts';
import { store } from '@/lib/store';
import { fmtCurrency, fmtDate, timeAgo, cn } from '@/lib/utils';
import { analyzeBudgets } from '@/lib/ai';

const STATUS_COLORS: Record<string, string> = {
  NOT_STARTED: '#9ca3af', IN_PROGRESS: '#3b82f6', ON_HOLD: '#f59e0b',
  COMPLETED: '#10b981', CANCELLED: '#ef4444',
};

export default function Dashboard({ onNavigate }: { onNavigate: (s: any) => void }) {
  const projects = store.projects();
  const tasks = store.tasks();
  const alerts = store.alerts();
  const insights = store.insights();
  const budgets = analyzeBudgets();

  const active = projects.filter(p => p.status === 'IN_PROGRESS').length;
  const completed = projects.filter(p => p.status === 'COMPLETED').length;
  const onTrack = projects.filter(p => p.healthStatus === 'GREEN').length;
  const onTrackPct = projects.length ? Math.round((onTrack / projects.length) * 100) : 0;
  const totalBudget = budgets.reduce((s, b) => s + b.planned, 0);
  const totalActual = budgets.reduce((s, b) => s + b.actual, 0);
  const budgetPct = totalBudget ? Math.round((totalActual / totalBudget) * 100) : 0;
  const openAlerts = alerts.filter(a => !a.isAcknowledged).length;

  const statusData = ['NOT_STARTED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'].map(s => ({
    name: s.replace('_', ' '),
    value: projects.filter(p => p.status === s).length,
    color: STATUS_COLORS[s],
  })).filter(d => d.value > 0);

  const budgetChartData = budgets.slice(0, 6).map(b => ({
    name: b.projectName.split(' ').slice(0, 2).join(' '),
    Planned: b.planned, Actual: b.actual, Forecast: b.forecast,
  }));

  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Portfolio Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Real-time overview of all projects, budgets, and AI-powered insights</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard icon={FolderKanban} label="Active Projects" value={active.toString()} sub={`${completed} completed`} color="from-blue-500 to-blue-600" />
        <KpiCard icon={TrendingUp} label="On Track" value={`${onTrackPct}%`} sub={`${onTrack} of ${projects.length} projects`} color="from-emerald-500 to-emerald-600" />
        <KpiCard icon={DollarSign} label="Budget Utilization" value={`${budgetPct}%`} sub={fmtCurrency(totalActual)} color="from-purple-500 to-purple-600" />
        <KpiCard icon={AlertTriangle} label="Open Alerts" value={openAlerts.toString()} sub={`${alerts.length} total`} color="from-orange-500 to-red-500" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">Project Status</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                {statusData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-1.5">
            {statusData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                  <span className="text-gray-600">{d.name}</span>
                </div>
                <span className="font-medium text-gray-900">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">Budget Overview (Top Projects)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={budgetChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => fmtCurrency(v)} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Planned" fill="#3b82f6" />
              <Bar dataKey="Actual" fill="#10b981" />
              <Bar dataKey="Forecast" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Insights + Recent Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-purple-600" />
              <h3 className="text-sm font-semibold text-gray-900">AI Insights</h3>
            </div>
            <button onClick={() => onNavigate('insights')} className="flex items-center gap-1 text-xs text-primary-600 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          {insights.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-400">
              No insights yet. Visit AI Insights to run analysis.
            </div>
          ) : (
            <div className="space-y-3">
              {insights.slice(0, 3).map(i => (
                <div key={i.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700">{i.type.replace('_', ' ')}</span>
                    <span className="text-[10px] text-gray-400">{Math.round(i.confidence * 100)}% confidence</span>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{i.title}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              <h3 className="text-sm font-semibold text-gray-900">Recent Alerts</h3>
            </div>
            <button onClick={() => onNavigate('alerts')} className="flex items-center gap-1 text-xs text-primary-600 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          {alerts.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-400">No alerts. Run analysis to generate.</div>
          ) : (
            <div className="space-y-2">
              {alerts.slice(0, 5).map(a => (
                <div key={a.id} className={cn(
                  'rounded-lg border-l-4 bg-gray-50 px-3 py-2',
                  a.severity === 'CRITICAL' && 'border-l-red-500',
                  a.severity === 'WARNING' && 'border-l-orange-500',
                  a.severity === 'INFO' && 'border-l-blue-500',
                )}>
                  <p className="text-sm font-medium text-gray-900">{a.title}</p>
                  <p className="text-[11px] text-gray-500">{timeAgo(a.createdAt)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Project timeline */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-gray-900">Project Timeline</h3>
        <div className="space-y-3">
          {projects.map(p => (
            <div key={p.id} className="flex items-center gap-3">
              <div className="w-48 truncate text-sm font-medium text-gray-900">{p.name}</div>
              <div className="relative flex-1 h-6 rounded-full bg-gray-100 overflow-hidden">
                <div className={cn(
                  'h-full rounded-full transition-all',
                  p.healthStatus === 'GREEN' && 'bg-emerald-500',
                  p.healthStatus === 'AMBER' && 'bg-orange-400',
                  p.healthStatus === 'RED' && 'bg-red-500',
                )} style={{ width: `${p.completionPercentage}%` }} />
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-white mix-blend-difference">
                  {p.completionPercentage}%
                </div>
              </div>
              <div className="w-24 text-right text-[11px] text-gray-500">{fmtDate(p.endDate)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: string; sub: string; color: string }) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${color} p-6 text-white shadow-md`}>
      <Icon className="absolute right-4 top-4 h-8 w-8 opacity-30" />
      <div className="text-xs font-medium uppercase tracking-wide opacity-90">{label}</div>
      <div className="mt-2 text-3xl font-bold">{value}</div>
      <div className="mt-1 text-xs opacity-80">{sub}</div>
    </div>
  );
}
