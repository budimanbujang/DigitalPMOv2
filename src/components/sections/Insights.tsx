'use client';

import { useState } from 'react';
import { Brain, RefreshCw, Send, Target, AlertTriangle, Lightbulb, TrendingUp, BarChart3 } from 'lucide-react';
import { store } from '@/lib/store';
import { runFullAnalysis, generateAlerts, generateChaseMessages } from '@/lib/ai';
import { timeAgo, cn } from '@/lib/utils';

const TYPE_ICONS: Record<string, any> = {
  GAP_ANALYSIS: Target, RISK_ASSESSMENT: AlertTriangle, RECOMMENDATION: Lightbulb,
  TREND: TrendingUp, FORECAST: BarChart3,
};

const TYPE_COLORS: Record<string, string> = {
  GAP_ANALYSIS: 'bg-purple-100 text-purple-700',
  RISK_ASSESSMENT: 'bg-red-100 text-red-700',
  RECOMMENDATION: 'bg-emerald-100 text-emerald-700',
  TREND: 'bg-blue-100 text-blue-700',
  FORECAST: 'bg-orange-100 text-orange-700',
};

export default function Insights() {
  const [_, setTick] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [chasing, setChasing] = useState(false);
  const [filter, setFilter] = useState('ALL');
  const [message, setMessage] = useState('');

  const insights = store.insights().filter(i => filter === 'ALL' || i.type === filter);
  const projects = store.projects();

  const handleAnalyze = () => {
    setAnalyzing(true);
    setTimeout(() => {
      runFullAnalysis();
      const newAlerts = generateAlerts();
      setAnalyzing(false);
      setMessage(`Analysis complete. ${store.insights().length} insights generated, ${newAlerts} new alerts created.`);
      setTimeout(() => setMessage(''), 5000);
      setTick(t => t + 1);
    }, 600);
  };

  const handleChase = () => {
    setChasing(true);
    setTimeout(() => {
      const sent = generateChaseMessages();
      setChasing(false);
      setMessage(`AI agent sent ${sent} chase messages to team members.`);
      setTimeout(() => setMessage(''), 5000);
      setTick(t => t + 1);
    }, 600);
  };

  return (
    <div className="space-y-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
            <Brain className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">AI Insights</h1>
            <p className="mt-0.5 text-sm text-gray-500">Agentic analysis of your project portfolio</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleChase} disabled={chasing} className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50">
            <Send className={cn('h-4 w-4', chasing && 'animate-pulse')} />Chase Team
          </button>
          <button onClick={handleAnalyze} disabled={analyzing} className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50">
            <RefreshCw className={cn('h-4 w-4', analyzing && 'animate-spin')} />Run Analysis
          </button>
        </div>
      </div>

      {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div>}

      <div className="flex flex-wrap gap-2">
        {['ALL', 'GAP_ANALYSIS', 'RISK_ASSESSMENT', 'RECOMMENDATION', 'TREND', 'FORECAST'].map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={cn('rounded-full px-3.5 py-1.5 text-xs font-medium', filter === t ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200')}>
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      {insights.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <Brain className="mx-auto h-12 w-12 text-gray-300" />
          <h3 className="mt-3 text-sm font-semibold text-gray-900">No insights yet</h3>
          <p className="mt-1 text-sm text-gray-500">Click &quot;Run Analysis&quot; to generate AI-powered insights about your portfolio.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {insights.map(i => {
            const Icon = TYPE_ICONS[i.type] ?? Brain;
            const projectName = projects.find(p => p.id === i.projectId)?.name;
            return (
              <div key={i.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex gap-4">
                  <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', TYPE_COLORS[i.type])}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className={cn('rounded px-2 py-0.5 text-[10px] font-semibold uppercase', TYPE_COLORS[i.type])}>
                        {i.type.replace('_', ' ')}
                      </span>
                      {projectName && <span className="text-xs text-gray-500">{projectName}</span>}
                      <span className="ml-auto text-xs text-gray-400">{Math.round(i.confidence * 100)}% confidence</span>
                    </div>
                    <h3 className="mb-1 text-sm font-semibold text-gray-900">{i.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{i.content}</p>
                    <p className="mt-2 text-[11px] text-gray-400">{timeAgo(i.createdAt)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
