'use client';

import { store } from './store';
import type { Project } from './types';

const DAY = 86400000;
const daysAgo = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / DAY);
const daysUntil = (iso: string) => Math.floor((new Date(iso).getTime() - Date.now()) / DAY);

export interface RiskScore {
  projectId: string; projectName: string; score: number;
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; factors: string[];
}

export interface BudgetForecast {
  projectId: string; projectName: string; planned: number; actual: number;
  forecast: number; variancePct: number;
  status: 'ON_TRACK' | 'AT_RISK' | 'OVER_BUDGET';
}

export function analyzeRisks(): RiskScore[] {
  const projects = store.projects().filter(p => p.status === 'IN_PROGRESS' || p.status === 'ON_HOLD');
  return projects.map(p => {
    const tasks = store.tasks({ projectId: p.id });
    const milestones = store.milestones(p.id);
    const budget = store.budgetItems(p.id);

    const overdue = tasks.filter(t => t.status !== 'DONE' && daysUntil(t.dueDate) < 0).length;
    const blocked = tasks.filter(t => t.status === 'BLOCKED').length;
    const stagnant = tasks.filter(t => t.status !== 'DONE' && daysAgo(t.lastActivityAt) >= 14).length;
    const missedMs = milestones.filter(m => m.status === 'MISSED' || m.status === 'AT_RISK').length;
    const planned = budget.reduce((s, b) => s + b.plannedAmount, 0);
    const forecast = budget.reduce((s, b) => s + b.forecastAmount, 0);
    const variance = planned > 0 ? ((forecast - planned) / planned) * 100 : 0;

    const total = tasks.length || 1;
    let score = 0;
    score += (overdue / total) * 30;
    score += (blocked / total) * 20;
    score += (stagnant / total) * 20;
    score += Math.min(missedMs * 5, 15);
    score += Math.min(Math.max(variance, 0) / 2, 15);
    score = Math.min(Math.round(score), 100);

    const factors: string[] = [];
    if (overdue > 0) factors.push(`${overdue} of ${total} tasks are overdue`);
    if (blocked > 0) factors.push(`${blocked} tasks blocked`);
    if (stagnant > 0) factors.push(`${stagnant} tasks stagnant 2+ weeks`);
    if (missedMs > 0) factors.push(`${missedMs} milestones at risk or missed`);
    if (variance > 10) factors.push(`Forecast ${variance.toFixed(0)}% over planned budget`);
    if (factors.length === 0) factors.push('No major risk indicators');

    const level: RiskScore['level'] = score >= 70 ? 'CRITICAL' : score >= 50 ? 'HIGH' : score >= 25 ? 'MEDIUM' : 'LOW';
    return { projectId: p.id, projectName: p.name, score, level, factors };
  }).sort((a, b) => b.score - a.score);
}

export function analyzeBudgets(): BudgetForecast[] {
  return store.projects().map(p => {
    const items = store.budgetItems(p.id);
    const planned = items.reduce((s, b) => s + b.plannedAmount, 0);
    const actual = items.reduce((s, b) => s + b.actualAmount, 0);
    const forecast = items.reduce((s, b) => s + b.forecastAmount, 0);
    const variancePct = planned > 0 ? ((forecast - planned) / planned) * 100 : 0;
    const status: BudgetForecast['status'] = variancePct < 10 ? 'ON_TRACK' : variancePct < 20 ? 'AT_RISK' : 'OVER_BUDGET';
    return { projectId: p.id, projectName: p.name, planned, actual, forecast, variancePct, status };
  });
}

export function runFullAnalysis() {
  const risks = analyzeRisks();
  const budgets = analyzeBudgets();
  const projects = store.projects();
  const tasks = store.tasks();
  const insights: { projectId: string | null; type: any; title: string; content: string; confidence: number }[] = [];

  // Risk insights
  risks.filter(r => r.level === 'CRITICAL' || r.level === 'HIGH').forEach(r => {
    insights.push({
      projectId: r.projectId, type: 'RISK_ASSESSMENT',
      title: `${r.level === 'CRITICAL' ? 'Critical' : 'High'}: ${r.projectName} at risk (score ${r.score}/100)`,
      content: `Risk analysis indicates this project requires immediate attention. Factors: ${r.factors.join('; ')}.`,
      confidence: 0.9,
    });
  });

  // Budget forecasts
  budgets.filter(b => b.status === 'OVER_BUDGET').forEach(b => {
    insights.push({
      projectId: b.projectId, type: 'FORECAST',
      title: `${b.projectName}: forecast ${b.variancePct.toFixed(0)}% over budget`,
      content: `At current burn rate, this project will exceed planned budget of $${b.planned.toLocaleString()} by approximately $${(b.forecast - b.planned).toLocaleString()}. Consider scope reduction or budget reallocation.`,
      confidence: 0.85,
    });
  });

  // Gap analysis
  const unassigned = tasks.filter(t => !t.assigneeId && t.status !== 'DONE');
  if (unassigned.length > 0) {
    insights.push({
      projectId: null, type: 'GAP_ANALYSIS',
      title: `${unassigned.length} tasks have no assignee`,
      content: `Unassigned tasks are 3x more likely to become stagnant. Recommend immediate assignment to available team members. Affected projects: ${[...new Set(unassigned.map(t => projects.find(p => p.id === t.projectId)?.name).filter(Boolean))].join(', ')}.`,
      confidence: 0.95,
    });
  }

  // Trend
  const completedTasks = tasks.filter(t => t.status === 'DONE').length;
  const totalTasks = tasks.length;
  const velocity = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  insights.push({
    projectId: null, type: 'TREND',
    title: `Portfolio task completion at ${velocity.toFixed(0)}%`,
    content: `Across all ${projects.length} projects, ${completedTasks} of ${totalTasks} tasks are complete. Active projects: ${projects.filter(p => p.status === 'IN_PROGRESS').length}. Projects on hold: ${projects.filter(p => p.status === 'ON_HOLD').length}.`,
    confidence: 0.88,
  });

  // Recommendation
  const completedProjs = projects.filter(p => p.status === 'COMPLETED');
  const criticalProjs = risks.filter(r => r.level === 'CRITICAL');
  if (completedProjs.length > 0 && criticalProjs.length > 0) {
    insights.push({
      projectId: null, type: 'RECOMMENDATION',
      title: 'Reallocate resources from completed projects',
      content: `Project "${completedProjs[0].name}" is complete and team members are now available. Recommend redirecting capacity to critical risk project "${criticalProjs[0].projectName}" to accelerate progress.`,
      confidence: 0.82,
    });
  }

  // Forecast
  projects.filter(p => p.status === 'IN_PROGRESS').forEach(p => {
    const totalDays = (new Date(p.endDate).getTime() - new Date(p.startDate).getTime()) / DAY;
    const elapsed = (Date.now() - new Date(p.startDate).getTime()) / DAY;
    const expectedPct = (elapsed / totalDays) * 100;
    if (p.completionPercentage < expectedPct - 15) {
      const daysBehind = Math.round((expectedPct - p.completionPercentage) / 100 * totalDays);
      insights.push({
        projectId: p.id, type: 'FORECAST',
        title: `${p.name}: estimated ${daysBehind} days behind schedule`,
        content: `Expected completion at this point would be ~${expectedPct.toFixed(0)}%, but actual is ${p.completionPercentage}%. At current pace, project may complete approximately ${daysBehind} days after the planned end date.`,
        confidence: 0.78,
      });
    }
  });

  store.replaceInsights(insights);
  return insights;
}

export function generateAlerts(): number {
  let count = 0;
  const tasks = store.tasks();
  const milestones = store.milestones();
  const budgets = analyzeBudgets();
  const projects = store.projects();
  const existing = store.alerts();
  const now = Date.now();
  const has = (type: string, projectId: string | null, taskId: string | null) =>
    existing.some(a => a.type === type && a.projectId === projectId && a.taskId === taskId &&
      (now - new Date(a.createdAt).getTime()) < 24 * 3600 * 1000);

  tasks.forEach(t => {
    if (t.status === 'DONE') return;
    const overdueDays = -daysUntil(t.dueDate);
    if (overdueDays > 0 && !has('DEADLINE_RISK', t.projectId, t.id)) {
      const project = projects.find(p => p.id === t.projectId);
      store.createAlert({
        projectId: t.projectId, taskId: t.id, type: 'DEADLINE_RISK',
        severity: overdueDays > 7 ? 'CRITICAL' : 'WARNING',
        title: `Task overdue: ${t.title}`,
        message: `Task "${t.title}" in ${project?.name ?? 'project'} is ${overdueDays} day(s) overdue.`,
      });
      count++;
    }
    if (daysAgo(t.lastActivityAt) >= 14 && !has('STAGNANT_TASK', t.projectId, t.id)) {
      const project = projects.find(p => p.id === t.projectId);
      store.createAlert({
        projectId: t.projectId, taskId: t.id, type: 'STAGNANT_TASK', severity: 'WARNING',
        title: `Stagnant task: ${t.title}`,
        message: `No activity on "${t.title}" in ${project?.name ?? 'project'} for ${daysAgo(t.lastActivityAt)} days.`,
      });
      count++;
    }
  });

  budgets.filter(b => b.status === 'OVER_BUDGET').forEach(b => {
    if (!has('BUDGET_OVERRUN', b.projectId, null)) {
      store.createAlert({
        projectId: b.projectId, taskId: null, type: 'BUDGET_OVERRUN',
        severity: b.variancePct > 25 ? 'CRITICAL' : 'WARNING',
        title: `Budget overrun: ${b.projectName}`,
        message: `Forecast is ${b.variancePct.toFixed(0)}% over the planned budget of $${b.planned.toLocaleString()}.`,
      });
      count++;
    }
  });

  milestones.forEach(m => {
    if (m.status !== 'PENDING' && m.status !== 'AT_RISK') return;
    const days = daysUntil(m.dueDate);
    if (days <= 7 && !has('MILESTONE_AT_RISK', m.projectId, null)) {
      const project = projects.find(p => p.id === m.projectId);
      store.createAlert({
        projectId: m.projectId, taskId: null, type: 'MILESTONE_AT_RISK',
        severity: days < 0 ? 'CRITICAL' : 'WARNING',
        title: `Milestone at risk: ${m.title}`,
        message: `Milestone "${m.title}" in ${project?.name ?? 'project'} is due in ${days} day(s).`,
      });
      count++;
    }
  });

  return count;
}

export function generateChaseMessages(): number {
  let sent = 0;
  const tasks = store.tasks();
  const projects = store.projects();
  tasks.forEach(t => {
    if (t.status === 'DONE' || !t.assigneeId) return;
    const overdueDays = -daysUntil(t.dueDate);
    const stagnantDays = daysAgo(t.lastActivityAt);
    if (overdueDays > 0 || stagnantDays >= 7) {
      const sh = store.stakeholder(t.assigneeId);
      const project = projects.find(p => p.id === t.projectId);
      if (!sh || !project) return;
      const msg = overdueDays > 0
        ? `Hi ${sh.name}, the task "${t.title}" in project "${project.name}" is ${overdueDays} day(s) overdue. Could you please provide an update on the current status and expected completion date?`
        : `Hi ${sh.name}, just checking in on "${t.title}" in "${project.name}" — there hasn't been activity for ${stagnantDays} days. Could you share an update?`;
      store.createChaseLog({ taskId: t.id, stakeholderId: sh.id, message: msg });
      sent++;
    }
  });
  return sent;
}
