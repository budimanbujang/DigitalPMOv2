'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { analyzeBudgets } from '@/lib/ai';
import { fmtCurrency, cn } from '@/lib/utils';

export default function Budget() {
  const budgets = analyzeBudgets();
  const totals = budgets.reduce((acc, b) => ({
    planned: acc.planned + b.planned, actual: acc.actual + b.actual, forecast: acc.forecast + b.forecast,
  }), { planned: 0, actual: 0, forecast: 0 });
  const variancePct = totals.planned > 0 ? ((totals.forecast - totals.planned) / totals.planned) * 100 : 0;

  const chartData = budgets.map(b => ({
    name: b.projectName.split(' ').slice(0, 2).join(' '),
    Planned: b.planned, Actual: b.actual, Forecast: b.forecast,
  }));

  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Budget Overview</h1>
        <p className="mt-1 text-sm text-gray-500">Portfolio-wide budget tracking and forecasts</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <SummaryCard label="Total Planned" value={fmtCurrency(totals.planned)} color="text-gray-900" />
        <SummaryCard label="Total Spent" value={fmtCurrency(totals.actual)} color="text-blue-600" />
        <SummaryCard label="Forecast at Completion" value={fmtCurrency(totals.forecast)} color="text-purple-600" />
        <SummaryCard label="Variance" value={`${variancePct >= 0 ? '+' : ''}${variancePct.toFixed(1)}%`} color={variancePct > 10 ? 'text-red-600' : variancePct > 0 ? 'text-orange-600' : 'text-emerald-600'} />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-gray-900">Budget by Project</h3>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={chartData}>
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

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Project</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-700">Planned</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-700">Actual</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-700">Forecast</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-700">Variance</th>
              <th className="px-4 py-3 text-center font-semibold text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {budgets.map(b => (
              <tr key={b.projectId} className={cn(
                b.status === 'OVER_BUDGET' && 'bg-red-50/50',
                b.status === 'AT_RISK' && 'bg-orange-50/50',
              )}>
                <td className="px-4 py-3 font-medium text-gray-900">{b.projectName}</td>
                <td className="px-4 py-3 text-right text-gray-700">{fmtCurrency(b.planned)}</td>
                <td className="px-4 py-3 text-right text-gray-700">{fmtCurrency(b.actual)}</td>
                <td className="px-4 py-3 text-right text-gray-700">{fmtCurrency(b.forecast)}</td>
                <td className={cn('px-4 py-3 text-right font-medium',
                  b.variancePct > 10 ? 'text-red-600' : b.variancePct > 0 ? 'text-orange-600' : 'text-emerald-600')}>
                  {b.variancePct >= 0 ? '+' : ''}{b.variancePct.toFixed(1)}%
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold',
                    b.status === 'ON_TRACK' && 'bg-emerald-100 text-emerald-700',
                    b.status === 'AT_RISK' && 'bg-orange-100 text-orange-700',
                    b.status === 'OVER_BUDGET' && 'bg-red-100 text-red-700')}>
                    {b.status.replace('_', ' ')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</div>
      <div className={`mt-2 text-2xl font-bold ${color}`}>{value}</div>
    </div>
  );
}
