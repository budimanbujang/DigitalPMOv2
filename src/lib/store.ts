'use client';

import type { DataStore, Project, Task, Alert, Insight, ChaseLog, Stakeholder } from './types';
import { getSeedData } from './seed';

const KEY = 'digital-pmo-data-v1';

let cache: DataStore | null = null;

function load(): DataStore {
  if (cache) return cache;
  if (typeof window === 'undefined') {
    cache = getSeedData();
    return cache;
  }
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) { cache = JSON.parse(raw) as DataStore; return cache; }
  } catch {}
  cache = getSeedData();
  save();
  return cache;
}

function save() {
  if (typeof window === 'undefined' || !cache) return;
  try { window.localStorage.setItem(KEY, JSON.stringify(cache)); } catch {}
}

function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export const store = {
  all(): DataStore { return load(); },
  reset() { cache = getSeedData(); save(); },

  // Projects
  projects(): Project[] { return load().projects; },
  project(id: string): Project | undefined { return load().projects.find(p => p.id === id); },
  createProject(data: Omit<Project, 'id'>): Project {
    const p: Project = { ...data, id: uid('p') };
    load().projects.push(p); save(); return p;
  },
  updateProject(id: string, data: Partial<Project>) {
    const d = load();
    const i = d.projects.findIndex(p => p.id === id);
    if (i >= 0) { d.projects[i] = { ...d.projects[i], ...data }; save(); }
  },

  // Tasks
  tasks(filters?: { projectId?: string; assigneeId?: string; status?: string }): Task[] {
    let list = load().tasks;
    if (filters?.projectId) list = list.filter(t => t.projectId === filters.projectId);
    if (filters?.assigneeId) list = list.filter(t => t.assigneeId === filters.assigneeId);
    if (filters?.status) list = list.filter(t => t.status === filters.status);
    return list;
  },
  createTask(data: Omit<Task, 'id' | 'lastActivityAt'>): Task {
    const t: Task = { ...data, id: uid('t'), lastActivityAt: new Date().toISOString() };
    load().tasks.push(t); save(); return t;
  },
  updateTask(id: string, data: Partial<Task>) {
    const d = load();
    const i = d.tasks.findIndex(t => t.id === id);
    if (i >= 0) { d.tasks[i] = { ...d.tasks[i], ...data, lastActivityAt: new Date().toISOString() }; save(); }
  },

  // Milestones
  milestones(projectId?: string) {
    const list = load().milestones;
    return projectId ? list.filter(m => m.projectId === projectId) : list;
  },

  // Budget
  budgetItems(projectId?: string) {
    const list = load().budgetItems;
    return projectId ? list.filter(b => b.projectId === projectId) : list;
  },

  // Stakeholders
  stakeholders(): Stakeholder[] { return load().stakeholders; },
  stakeholder(id: string): Stakeholder | undefined { return load().stakeholders.find(s => s.id === id); },
  createStakeholder(data: Omit<Stakeholder, 'id'>): Stakeholder {
    const s: Stakeholder = { ...data, id: uid('sh') };
    load().stakeholders.push(s); save(); return s;
  },

  // Alerts
  alerts(): Alert[] { return load().alerts.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)); },
  createAlert(data: Omit<Alert, 'id' | 'createdAt' | 'isAcknowledged'>): Alert {
    const a: Alert = { ...data, id: uid('a'), isAcknowledged: false, createdAt: new Date().toISOString() };
    load().alerts.push(a); save(); return a;
  },
  acknowledgeAlert(id: string) {
    const d = load();
    const a = d.alerts.find(x => x.id === id);
    if (a) { a.isAcknowledged = true; save(); }
  },
  acknowledgeAllAlerts() {
    load().alerts.forEach(a => a.isAcknowledged = true); save();
  },

  // Insights
  insights(): Insight[] { return load().insights.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)); },
  replaceInsights(items: Omit<Insight, 'id' | 'createdAt'>[]) {
    const now = new Date().toISOString();
    load().insights = items.map(i => ({ ...i, id: uid('i'), createdAt: now }));
    save();
  },

  // Chase
  chaseLogs(): ChaseLog[] { return load().chaseLogs.slice().sort((a, b) => b.sentAt.localeCompare(a.sentAt)); },
  createChaseLog(data: Omit<ChaseLog, 'id' | 'sentAt'>): ChaseLog {
    const c: ChaseLog = { ...data, id: uid('c'), sentAt: new Date().toISOString() };
    load().chaseLogs.push(c); save(); return c;
  },
};
