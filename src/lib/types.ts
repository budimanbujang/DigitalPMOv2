export type ProjectStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type Health = 'GREEN' | 'AMBER' | 'RED';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE';
export type MilestoneStatus = 'PENDING' | 'ACHIEVED' | 'MISSED' | 'AT_RISK';
export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';
export type AlertType = 'DEADLINE_RISK' | 'BUDGET_OVERRUN' | 'STAGNANT_TASK' | 'MILESTONE_AT_RISK';
export type InsightType = 'GAP_ANALYSIS' | 'RISK_ASSESSMENT' | 'RECOMMENDATION' | 'TREND' | 'FORECAST';
export type Role = 'PMO_LEAD' | 'PROJECT_MANAGER' | 'TEAM_MEMBER' | 'SPONSOR' | 'EXECUTIVE';

export interface Stakeholder { id: string; name: string; email: string; role: Role; department: string; }

export interface Project {
  id: string; name: string; description: string;
  status: ProjectStatus; priority: Priority; healthStatus: Health;
  startDate: string; endDate: string; completionPercentage: number; totalBudget: number;
  stakeholderIds: string[];
}

export interface Task {
  id: string; projectId: string; title: string; status: TaskStatus; priority: Priority;
  assigneeId: string | null; dueDate: string; lastActivityAt: string;
}

export interface Milestone {
  id: string; projectId: string; title: string; dueDate: string; status: MilestoneStatus;
}

export interface BudgetItem {
  id: string; projectId: string; category: string; description: string;
  plannedAmount: number; actualAmount: number; forecastAmount: number;
}

export interface Alert {
  id: string; projectId: string | null; taskId: string | null;
  type: AlertType; severity: AlertSeverity; title: string; message: string;
  isAcknowledged: boolean; createdAt: string;
}

export interface Insight {
  id: string; projectId: string | null; type: InsightType; title: string;
  content: string; confidence: number; createdAt: string;
}

export interface ChaseLog {
  id: string; taskId: string; stakeholderId: string; message: string; sentAt: string;
}

export interface DataStore {
  projects: Project[]; tasks: Task[]; milestones: Milestone[];
  budgetItems: BudgetItem[]; stakeholders: Stakeholder[];
  alerts: Alert[]; insights: Insight[]; chaseLogs: ChaseLog[];
}
