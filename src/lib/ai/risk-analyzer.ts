import { prisma } from '@/lib/db';
import { differenceInDays, isBefore } from 'date-fns';
import type { RiskScore } from './types';

function riskLevel(score: number): RiskScore['level'] {
  if (score >= 75) return 'CRITICAL';
  if (score >= 50) return 'HIGH';
  if (score >= 25) return 'MEDIUM';
  return 'LOW';
}

export async function analyzeRisks(): Promise<RiskScore[]> {
  const now = new Date();

  const projects = await prisma.project.findMany({
    where: {
      status: { in: ['IN_PROGRESS', 'NOT_STARTED'] },
    },
    include: {
      tasks: true,
      milestones: true,
      budgetItems: true,
    },
  });

  const scores: RiskScore[] = projects.map((project) => {
    const factors: string[] = [];
    let score = 0;

    const tasks = project.tasks;
    const totalTasks = tasks.length;

    // --- Overdue tasks (weight: 30) ---
    if (totalTasks > 0) {
      const overdueTasks = tasks.filter(
        (t) =>
          t.dueDate &&
          isBefore(t.dueDate, now) &&
          t.status !== 'DONE'
      );
      const overdueRatio = overdueTasks.length / totalTasks;
      const overdueScore = overdueRatio * 30;
      score += overdueScore;

      if (overdueTasks.length > 0) {
        factors.push(
          `${overdueTasks.length} of ${totalTasks} tasks are overdue`
        );
      }
    }

    // --- Blocked tasks (weight: 20) ---
    if (totalTasks > 0) {
      const blockedTasks = tasks.filter((t) => t.status === 'BLOCKED');
      const blockedRatio = blockedTasks.length / totalTasks;
      const blockedScore = blockedRatio * 20;
      score += blockedScore;

      if (blockedTasks.length > 0) {
        factors.push(
          `${blockedTasks.length} of ${totalTasks} tasks are blocked`
        );
      }
    }

    // --- Stagnant tasks (weight: 20) ---
    if (totalTasks > 0) {
      const stagnantTasks = tasks.filter(
        (t) =>
          t.status !== 'DONE' &&
          differenceInDays(now, t.lastActivityAt) >= 14
      );
      const stagnantRatio = stagnantTasks.length / totalTasks;
      const stagnantScore = stagnantRatio * 20;
      score += stagnantScore;

      if (stagnantTasks.length > 0) {
        factors.push(
          `No activity on ${stagnantTasks.length} tasks for 2+ weeks`
        );
      }
    }

    // --- Missed/at-risk milestones (weight: 15) ---
    const milestones = project.milestones;
    if (milestones.length > 0) {
      const problematicMilestones = milestones.filter(
        (m) =>
          m.status === 'MISSED' ||
          m.status === 'AT_RISK' ||
          (m.status === 'PENDING' && isBefore(m.dueDate, now))
      );
      const milestoneRatio = problematicMilestones.length / milestones.length;
      const milestoneScore = milestoneRatio * 15;
      score += milestoneScore;

      if (problematicMilestones.length > 0) {
        const missed = problematicMilestones.filter(
          (m) => m.status === 'MISSED' || (m.status === 'PENDING' && isBefore(m.dueDate, now))
        ).length;
        const atRisk = problematicMilestones.length - missed;

        const parts: string[] = [];
        if (missed > 0) parts.push(`${missed} missed`);
        if (atRisk > 0) parts.push(`${atRisk} at risk`);
        factors.push(
          `${parts.join(' and ')} out of ${milestones.length} milestones`
        );
      }
    }

    // --- Budget variance (weight: 15) ---
    const budgetItems = project.budgetItems;
    if (project.totalBudget > 0 && budgetItems.length > 0) {
      const totalActual = budgetItems.reduce(
        (sum, b) => sum + b.actualAmount,
        0
      );

      const elapsed = differenceInDays(now, project.startDate);
      const totalDuration = differenceInDays(project.endDate, project.startDate);
      const elapsedFraction =
        totalDuration > 0
          ? Math.min(Math.max(elapsed / totalDuration, 0), 1)
          : 1;

      const expectedSpend = project.totalBudget * elapsedFraction;
      const budgetVariance =
        expectedSpend > 0 ? (totalActual - expectedSpend) / expectedSpend : 0;

      // Scale: 20% overrun = full 15 points
      const budgetScore = Math.min(Math.max(budgetVariance / 0.2, 0), 1) * 15;
      score += budgetScore;

      if (budgetVariance > 0.05) {
        const pct = Math.round(budgetVariance * 100);
        factors.push(
          `Budget is ${pct}% over expected spend for this stage of the project`
        );
      }
    }

    // Clamp score
    score = Math.round(Math.min(Math.max(score, 0), 100));

    if (factors.length === 0) {
      factors.push('No significant risk factors detected');
    }

    return {
      projectId: project.id,
      projectName: project.name,
      score,
      level: riskLevel(score),
      factors,
    };
  });

  // Sort descending by score
  scores.sort((a, b) => b.score - a.score);

  return scores;
}
