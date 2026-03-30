import { prisma } from '@/lib/db';
import { differenceInDays, subDays, format } from 'date-fns';
import type { InsightResult } from './types';

export async function generateInsights(): Promise<InsightResult[]> {
  const now = new Date();
  const twoWeeksAgo = subDays(now, 14);
  const insights: InsightResult[] = [];

  const projects = await prisma.project.findMany({
    include: {
      tasks: {
        include: { assignee: true },
      },
      milestones: true,
      budgetItems: true,
    },
  });

  const activeProjects = projects.filter(
    (p) => p.status === 'IN_PROGRESS' || p.status === 'NOT_STARTED'
  );

  // ── GAP_ANALYSIS ──────────────────────────────────────────────────

  // Projects without milestones
  const noMilestones = activeProjects.filter((p) => p.milestones.length === 0);
  if (noMilestones.length > 0) {
    insights.push({
      type: 'GAP_ANALYSIS',
      title: 'Projects lacking milestone definitions',
      content:
        `${noMilestones.length} active project${noMilestones.length > 1 ? 's' : ''} ` +
        `(${noMilestones.map((p) => p.name).join(', ')}) ` +
        `ha${noMilestones.length > 1 ? 've' : 's'} no milestones defined. ` +
        `Without milestones it is difficult to track progress against key deliverables. ` +
        `Consider defining at least 3-5 milestones per project to enable better oversight.`,
      confidence: 0.92,
      metadata: { projectIds: noMilestones.map((p) => p.id) },
    });
  }

  // Tasks without assignees
  const unassignedTasks = activeProjects.flatMap((p) =>
    p.tasks.filter((t) => !t.assigneeId && t.status !== 'DONE')
  );
  if (unassignedTasks.length > 0) {
    const projectsAffected = Array.from(
      new Set(unassignedTasks.map((t) => t.projectId))
    );
    insights.push({
      type: 'GAP_ANALYSIS',
      title: 'Unassigned tasks detected across the portfolio',
      content:
        `${unassignedTasks.length} open task${unassignedTasks.length > 1 ? 's' : ''} across ` +
        `${projectsAffected.length} project${projectsAffected.length > 1 ? 's' : ''} ` +
        `currently have no assignee. Unassigned work tends to slip through the cracks and ` +
        `increases the risk of missed deadlines. Prioritize assigning owners to these items ` +
        `to establish clear accountability.`,
      confidence: 0.9,
      metadata: { taskCount: unassignedTasks.length, projectsAffected },
    });
  }

  // Projects with no recent activity
  const dormantProjects = activeProjects.filter((p) => {
    const latestActivity = p.tasks.reduce(
      (latest, t) =>
        t.lastActivityAt > latest ? t.lastActivityAt : latest,
      p.createdAt
    );
    return differenceInDays(now, latestActivity) >= 14;
  });
  if (dormantProjects.length > 0) {
    insights.push({
      type: 'GAP_ANALYSIS',
      title: 'Dormant projects require attention',
      content:
        `${dormantProjects.length} project${dormantProjects.length > 1 ? 's' : ''} ` +
        `(${dormantProjects.map((p) => p.name).join(', ')}) ` +
        `show${dormantProjects.length === 1 ? 's' : ''} no task activity in the last two weeks ` +
        `despite being marked as active. This may indicate resource constraints, unclear ` +
        `requirements, or a need to re-evaluate project priority. Recommend scheduling a ` +
        `status review with project leads.`,
      confidence: 0.85,
      metadata: { projectIds: dormantProjects.map((p) => p.id) },
    });
  }

  // ── RISK_ASSESSMENT ───────────────────────────────────────────────

  // High-risk projects summary
  const highRiskProjects = activeProjects.filter((p) => {
    const totalTasks = p.tasks.length;
    if (totalTasks === 0) return false;
    const overdue = p.tasks.filter(
      (t) => t.dueDate && t.dueDate < now && t.status !== 'DONE'
    ).length;
    const blocked = p.tasks.filter((t) => t.status === 'BLOCKED').length;
    return (overdue + blocked) / totalTasks > 0.3;
  });
  if (highRiskProjects.length > 0) {
    insights.push({
      type: 'RISK_ASSESSMENT',
      title: 'Portfolio risk concentration identified',
      content:
        `${highRiskProjects.length} project${highRiskProjects.length > 1 ? 's' : ''} ` +
        `ha${highRiskProjects.length > 1 ? 've' : 's'} more than 30% of tasks either overdue or blocked. ` +
        `This signals systemic delivery risk that could cascade across the portfolio. ` +
        `Projects affected: ${highRiskProjects.map((p) => p.name).join(', ')}. ` +
        `Immediate intervention is recommended to unblock dependencies and realign timelines.`,
      confidence: 0.88,
      metadata: { projectIds: highRiskProjects.map((p) => p.id) },
    });
  }

  // Projects with many blocked tasks
  for (const project of activeProjects) {
    const blockedTasks = project.tasks.filter((t) => t.status === 'BLOCKED');
    if (blockedTasks.length >= 3) {
      insights.push({
        type: 'RISK_ASSESSMENT',
        title: `Significant blockage in ${project.name}`,
        content:
          `${blockedTasks.length} tasks in "${project.name}" are currently blocked, ` +
          `representing ${Math.round((blockedTasks.length / project.tasks.length) * 100)}% ` +
          `of the project workload. This level of blockage typically indicates a systemic ` +
          `dependency issue rather than isolated problems. A focused unblocking session with ` +
          `the project team could help resolve the underlying bottleneck.`,
        confidence: 0.82,
        projectId: project.id,
        metadata: {
          blockedCount: blockedTasks.length,
          totalTasks: project.tasks.length,
        },
      });
    }
  }

  // ── RECOMMENDATION ────────────────────────────────────────────────

  // Resource reallocation suggestion
  const aheadProjects = activeProjects.filter(
    (p) => p.completionPercentage > 70 && p.status === 'IN_PROGRESS'
  );
  const behindProjects = activeProjects.filter((p) => {
    if (p.status !== 'IN_PROGRESS') return false;
    const totalDuration = differenceInDays(p.endDate, p.startDate);
    const elapsed = differenceInDays(now, p.startDate);
    const expectedCompletion =
      totalDuration > 0 ? (elapsed / totalDuration) * 100 : 0;
    return p.completionPercentage < expectedCompletion - 20;
  });

  if (aheadProjects.length > 0 && behindProjects.length > 0) {
    insights.push({
      type: 'RECOMMENDATION',
      title: 'Resource reallocation opportunity',
      content:
        `Consider reallocating resources from ${aheadProjects.map((p) => `"${p.name}"`).join(', ')} ` +
        `(ahead of schedule at ${aheadProjects.map((p) => `${Math.round(p.completionPercentage)}%`).join(', ')} completion) ` +
        `to support ${behindProjects.map((p) => `"${p.name}"`).join(', ')} ` +
        `which ${behindProjects.length > 1 ? 'are' : 'is'} significantly behind schedule. ` +
        `This cross-project resource optimization could help bring the lagging ` +
        `project${behindProjects.length > 1 ? 's' : ''} back on track without materially impacting the ` +
        `ones that are progressing well.`,
      confidence: 0.72,
      metadata: {
        aheadProjects: aheadProjects.map((p) => p.id),
        behindProjects: behindProjects.map((p) => p.id),
      },
    });
  }

  // Suggest scope review for overloaded projects
  for (const project of activeProjects) {
    const overdueTasks = project.tasks.filter(
      (t) => t.dueDate && t.dueDate < now && t.status !== 'DONE'
    );
    if (overdueTasks.length > 5) {
      insights.push({
        type: 'RECOMMENDATION',
        title: `Scope review recommended for ${project.name}`,
        content:
          `"${project.name}" has ${overdueTasks.length} overdue tasks, which suggests the ` +
          `current scope may be too ambitious for the available timeline and resources. ` +
          `Consider conducting a scope review to identify tasks that can be deferred to a ` +
          `subsequent phase, allowing the team to focus on delivering the highest-priority ` +
          `items within the remaining timeframe.`,
        confidence: 0.78,
        projectId: project.id,
        metadata: { overdueCount: overdueTasks.length },
      });
    }
  }

  // ── TREND ─────────────────────────────────────────────────────────

  // Task completion trend over last 2 weeks
  const recentCompletions = activeProjects.flatMap((p) =>
    p.tasks.filter(
      (t) => t.completedAt && t.completedAt >= twoWeeksAgo
    )
  );
  const olderCompletions = activeProjects.flatMap((p) =>
    p.tasks.filter(
      (t) =>
        t.completedAt &&
        t.completedAt >= subDays(now, 28) &&
        t.completedAt < twoWeeksAgo
    )
  );

  if (recentCompletions.length > 0 || olderCompletions.length > 0) {
    const recentCount = recentCompletions.length;
    const olderCount = olderCompletions.length;
    const direction =
      recentCount > olderCount
        ? 'increased'
        : recentCount < olderCount
          ? 'decreased'
          : 'remained steady';

    const changePct =
      olderCount > 0
        ? Math.round(
            (Math.abs(recentCount - olderCount) / olderCount) * 100
          )
        : 0;

    insights.push({
      type: 'TREND',
      title: 'Portfolio task completion velocity',
      content:
        `Task completion rate across the portfolio has ${direction} over the last two weeks. ` +
        `${recentCount} task${recentCount !== 1 ? 's were' : ' was'} completed in the most recent ` +
        `two-week window compared to ${olderCount} in the preceding period` +
        `${changePct > 0 ? ` (a ${changePct}% ${direction === 'increased' ? 'improvement' : 'decline'})` : ''}. ` +
        `${direction === 'decreased' ? 'This deceleration may warrant investigation into team capacity or impediments.' : ''}` +
        `${direction === 'increased' ? 'This positive momentum suggests current workflow practices are effective.' : ''}`,
      confidence: 0.8,
      metadata: { recentCount, olderCount, direction },
    });
  }

  // ── FORECAST ──────────────────────────────────────────────────────

  for (const project of activeProjects) {
    if (project.tasks.length === 0) continue;

    const completedTasks = project.tasks.filter((t) => t.status === 'DONE');
    const totalTasks = project.tasks.length;
    const completionRate = completedTasks.length / totalTasks;

    const totalDuration = differenceInDays(project.endDate, project.startDate);
    const elapsed = differenceInDays(now, project.startDate);
    const elapsedFraction =
      totalDuration > 0 ? Math.max(elapsed / totalDuration, 0.01) : 1;

    // Projected completion fraction at end date
    const projectedCompletionAtDeadline =
      elapsedFraction > 0 ? completionRate / elapsedFraction : 0;

    if (
      projectedCompletionAtDeadline < 0.9 &&
      completionRate < 1 &&
      elapsed > 0
    ) {
      // Estimate how many extra days needed
      const ratePerDay =
        elapsed > 0 ? completionRate / elapsed : 0;
      const daysNeeded =
        ratePerDay > 0 ? (1 - completionRate) / ratePerDay : totalDuration;
      const daysRemaining = differenceInDays(project.endDate, now);
      const overrunDays = Math.round(daysNeeded - daysRemaining);

      if (overrunDays > 0) {
        const weeksOverrun = Math.round(overrunDays / 7);
        insights.push({
          type: 'FORECAST',
          title: `Timeline forecast for ${project.name}`,
          content:
            `At the current pace of delivery, "${project.name}" is projected to complete ` +
            `approximately ${weeksOverrun > 0 ? `${weeksOverrun} week${weeksOverrun !== 1 ? 's' : ''}` : `${overrunDays} day${overrunDays !== 1 ? 's' : ''}`} ` +
            `after its planned deadline of ${format(project.endDate, 'MMM d, yyyy')}. ` +
            `Currently ${Math.round(completionRate * 100)}% of tasks are complete with ` +
            `${daysRemaining} day${daysRemaining !== 1 ? 's' : ''} remaining. To meet the deadline, ` +
            `the team would need to increase throughput by approximately ` +
            `${Math.round(((1 / projectedCompletionAtDeadline) - 1) * 100)}%.`,
          confidence: 0.7,
          projectId: project.id,
          metadata: {
            completionRate: Math.round(completionRate * 100),
            overrunDays,
            projectedCompletionPct: Math.round(projectedCompletionAtDeadline * 100),
          },
        });
      }
    }
  }

  // ── Portfolio health summary (always include) ─────────────────────

  const totalActive = activeProjects.length;
  const greenProjects = activeProjects.filter((p) => p.healthStatus === 'GREEN').length;
  const amberProjects = activeProjects.filter((p) => p.healthStatus === 'AMBER').length;
  const redProjects = activeProjects.filter((p) => p.healthStatus === 'RED').length;

  if (totalActive > 0) {
    insights.push({
      type: 'RISK_ASSESSMENT',
      title: 'Portfolio health overview',
      content:
        `The portfolio currently comprises ${totalActive} active project${totalActive !== 1 ? 's' : ''}. ` +
        `${greenProjects} ${greenProjects !== 1 ? 'are' : 'is'} rated green, ` +
        `${amberProjects} amber, and ${redProjects} red. ` +
        `${redProjects > 0 ? `The ${redProjects} red-rated project${redProjects !== 1 ? 's' : ''} should be prioritized in the next PMO review. ` : ''}` +
        `${amberProjects > 0 ? `The ${amberProjects} amber project${amberProjects !== 1 ? 's' : ''} may benefit from proactive intervention to prevent further deterioration.` : ''}` +
        `${redProjects === 0 && amberProjects === 0 ? 'All projects are currently in a healthy state.' : ''}`,
      confidence: 0.95,
      metadata: { greenProjects, amberProjects, redProjects },
    });
  }

  return insights;
}
