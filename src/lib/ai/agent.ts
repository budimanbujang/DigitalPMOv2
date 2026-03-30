import { prisma } from '@/lib/db';
import { analyzeRisks } from './risk-analyzer';
import { analyzeBudgets } from './budget-analyzer';
import { generateInsights } from './insights-engine';
import { generateAlerts } from './alert-generator';
import { generateChaseMessages } from './chase-engine';
import type { AnalysisResult, RiskScore, BudgetForecast, InsightResult, ChaseMessage } from './types';

/**
 * Run a full portfolio analysis: risks, budgets, insights, alerts, and chase messages.
 * Persists insights to the database and returns the combined result.
 */
export async function runFullAnalysis(): Promise<AnalysisResult> {
  const [risks, budgetForecasts, insights, generatedAlerts, chaseMessages] =
    await Promise.all([
      analyzeRisks(),
      analyzeBudgets(),
      generateInsights(),
      generateAlerts(),
      generateChaseMessages(),
    ]);

  // Persist insights to the database
  if (insights.length > 0) {
    await prisma.insight.createMany({
      data: insights.map((insight) => ({
        projectId: insight.projectId ?? null,
        type: insight.type,
        title: insight.title,
        content: insight.content,
        confidence: insight.confidence,
        metadata: insight.metadata ? JSON.stringify(insight.metadata) : null,
      })),
    });
  }

  return {
    risks,
    budgetForecasts,
    insights,
    chaseMessages,
    generatedAlerts,
    timestamp: new Date(),
  };
}

/**
 * Run analysis scoped to a single project.
 * Returns risks, budget forecast, and insights for the given project only.
 */
export async function runQuickAnalysis(projectId: string): Promise<AnalysisResult> {
  const [allRisks, allBudgets, allInsights, generatedAlerts, allChaseMessages] =
    await Promise.all([
      analyzeRisks(),
      analyzeBudgets(),
      generateInsights(),
      generateAlerts(),
      generateChaseMessages(),
    ]);

  const risks = allRisks.filter((r) => r.projectId === projectId);
  const budgetForecasts = allBudgets.filter((b) => b.projectId === projectId);
  const insights = allInsights.filter(
    (i) => i.projectId === projectId || !i.projectId
  );
  const chaseMessages = allChaseMessages.filter(
    (c) =>
      // Match chase messages for tasks belonging to this project
      allRisks.some((r) => r.projectId === projectId) &&
      c.projectName ===
        allRisks.find((r) => r.projectId === projectId)?.projectName
  );

  // Persist project-specific insights
  const projectInsights = allInsights.filter(
    (i) => i.projectId === projectId
  );
  if (projectInsights.length > 0) {
    await prisma.insight.createMany({
      data: projectInsights.map((insight) => ({
        projectId: insight.projectId ?? null,
        type: insight.type,
        title: insight.title,
        content: insight.content,
        confidence: insight.confidence,
        metadata: insight.metadata ? JSON.stringify(insight.metadata) : null,
      })),
    });
  }

  return {
    risks,
    budgetForecasts,
    insights,
    chaseMessages,
    generatedAlerts,
    timestamp: new Date(),
  };
}

/**
 * Retrieve the latest persisted insights from the database.
 */
export async function getLatestInsights(
  limit: number = 20
): Promise<InsightResult[]> {
  const insights = await prisma.insight.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return insights.map((i) => ({
    type: i.type as InsightResult['type'],
    title: i.title,
    content: i.content,
    confidence: i.confidence,
    projectId: i.projectId ?? undefined,
    metadata: i.metadata ? JSON.parse(i.metadata) : undefined,
  }));
}

/**
 * Generate a portfolio-level dashboard summary with key metrics.
 */
export async function getDashboardSummary(): Promise<{
  totalProjects: number;
  activeProjects: number;
  healthBreakdown: { green: number; amber: number; red: number };
  topRisks: RiskScore[];
  budgetSummary: {
    totalBudget: number;
    totalSpend: number;
    totalForecast: number;
    projectsOnTrack: number;
    projectsAtRisk: number;
    projectsOverBudget: number;
  };
  recentInsights: InsightResult[];
  pendingChaseMessages: number;
  unresolvedAlerts: number;
}> {
  const [risks, budgets, recentInsights] = await Promise.all([
    analyzeRisks(),
    analyzeBudgets(),
    getLatestInsights(5),
  ]);

  const projects = await prisma.project.findMany({
    where: { status: { in: ['IN_PROGRESS', 'NOT_STARTED'] } },
  });

  const allProjects = await prisma.project.count();

  const healthBreakdown = {
    green: projects.filter((p) => p.healthStatus === 'GREEN').length,
    amber: projects.filter((p) => p.healthStatus === 'AMBER').length,
    red: projects.filter((p) => p.healthStatus === 'RED').length,
  };

  const budgetSummary = {
    totalBudget: budgets.reduce((sum, b) => sum + b.totalBudget, 0),
    totalSpend: budgets.reduce((sum, b) => sum + b.currentSpend, 0),
    totalForecast: budgets.reduce((sum, b) => sum + b.forecastAtCompletion, 0),
    projectsOnTrack: budgets.filter((b) => b.status === 'ON_TRACK').length,
    projectsAtRisk: budgets.filter((b) => b.status === 'AT_RISK').length,
    projectsOverBudget: budgets.filter((b) => b.status === 'OVER_BUDGET').length,
  };

  const unresolvedAlerts = await prisma.alert.count({
    where: { isAcknowledged: false },
  });

  const pendingChaseMessages = await prisma.chaseLog.count({
    where: { responseReceivedAt: null },
  });

  return {
    totalProjects: allProjects,
    activeProjects: projects.length,
    healthBreakdown,
    topRisks: risks.slice(0, 5),
    budgetSummary,
    recentInsights,
    pendingChaseMessages,
    unresolvedAlerts,
  };
}
