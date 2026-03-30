import { prisma } from '@/lib/db';
import { differenceInDays, subHours } from 'date-fns';

export async function generateAlerts(): Promise<number> {
  const now = new Date();
  const oneDayAgo = subHours(now, 24);
  let alertsCreated = 0;

  // Helper: check if a similar alert already exists in the last 24h
  async function alertExists(
    type: string,
    projectId?: string | null,
    taskId?: string | null
  ): Promise<boolean> {
    const where: Record<string, unknown> = {
      type,
      createdAt: { gte: oneDayAgo },
    };
    if (taskId) where.taskId = taskId;
    if (projectId) where.projectId = projectId;

    const existing = await prisma.alert.findFirst({ where });
    return existing !== null;
  }

  // ── Overdue tasks ─────────────────────────────────────────────────

  const overdueTasks = await prisma.task.findMany({
    where: {
      status: { not: 'DONE' },
      dueDate: { lt: now },
    },
    include: {
      project: true,
    },
  });

  for (const task of overdueTasks) {
    if (await alertExists('DEADLINE_RISK', task.projectId, task.id)) continue;

    const daysOverdue = differenceInDays(now, task.dueDate!);
    const severity = daysOverdue > 7 ? 'CRITICAL' : 'WARNING';

    await prisma.alert.create({
      data: {
        projectId: task.projectId,
        taskId: task.id,
        type: 'DEADLINE_RISK',
        severity,
        title: `Task overdue: ${task.title}`,
        message:
          `The task "${task.title}" in project "${task.project.name}" is ${daysOverdue} ` +
          `day${daysOverdue !== 1 ? 's' : ''} past its due date. ` +
          `${severity === 'CRITICAL' ? 'This requires immediate attention.' : 'Please review and update the timeline.'}`,
      },
    });
    alertsCreated++;
  }

  // ── Stagnant tasks ────────────────────────────────────────────────

  const stagnantTasks = await prisma.task.findMany({
    where: {
      status: { not: 'DONE' },
      lastActivityAt: {
        lt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      },
    },
    include: {
      project: true,
    },
  });

  for (const task of stagnantTasks) {
    if (await alertExists('STAGNANT_TASK', task.projectId, task.id)) continue;

    const daysSinceActivity = differenceInDays(now, task.lastActivityAt);

    await prisma.alert.create({
      data: {
        projectId: task.projectId,
        taskId: task.id,
        type: 'STAGNANT_TASK',
        severity: 'WARNING',
        title: `Stagnant task: ${task.title}`,
        message:
          `The task "${task.title}" in project "${task.project.name}" has had no activity ` +
          `for ${daysSinceActivity} days. This may indicate the task is blocked, ` +
          `deprioritized, or the assignee needs support.`,
      },
    });
    alertsCreated++;
  }

  // ── Budget overrun ────────────────────────────────────────────────

  const projectsWithBudget = await prisma.project.findMany({
    where: {
      totalBudget: { gt: 0 },
      status: { in: ['IN_PROGRESS', 'NOT_STARTED'] },
    },
    include: {
      budgetItems: true,
    },
  });

  for (const project of projectsWithBudget) {
    const totalActual = project.budgetItems.reduce(
      (sum, b) => sum + b.actualAmount,
      0
    );

    const totalDuration = differenceInDays(project.endDate, project.startDate);
    const elapsed = differenceInDays(now, project.startDate);
    const elapsedFraction =
      totalDuration > 0
        ? Math.min(Math.max(elapsed / totalDuration, 0), 1)
        : 1;
    const expectedSpend = project.totalBudget * elapsedFraction;

    if (expectedSpend > 0 && totalActual > expectedSpend * 1.1) {
      if (await alertExists('BUDGET_OVERRUN', project.id)) continue;

      const overrunPct = Math.round(
        ((totalActual - expectedSpend) / expectedSpend) * 100
      );
      const severity = overrunPct > 25 ? 'CRITICAL' : 'WARNING';

      await prisma.alert.create({
        data: {
          projectId: project.id,
          type: 'BUDGET_OVERRUN',
          severity,
          title: `Budget overrun: ${project.name}`,
          message:
            `Project "${project.name}" is currently ${overrunPct}% over the expected budget ` +
            `at this stage. Actual spend is $${totalActual.toLocaleString()} against an ` +
            `expected $${Math.round(expectedSpend).toLocaleString()} ` +
            `(${Math.round(elapsedFraction * 100)}% through the project timeline).`,
        },
      });
      alertsCreated++;
    }
  }

  // ── Milestones at risk ────────────────────────────────────────────

  const sevenDaysFromNow = new Date(
    now.getTime() + 7 * 24 * 60 * 60 * 1000
  );

  const atRiskMilestones = await prisma.milestone.findMany({
    where: {
      status: 'PENDING',
      dueDate: {
        gte: now,
        lte: sevenDaysFromNow,
      },
    },
    include: {
      project: true,
    },
  });

  for (const milestone of atRiskMilestones) {
    if (await alertExists('MILESTONE_AT_RISK', milestone.projectId)) continue;

    const daysUntilDue = differenceInDays(milestone.dueDate, now);

    await prisma.alert.create({
      data: {
        projectId: milestone.projectId,
        type: 'MILESTONE_AT_RISK',
        severity: daysUntilDue <= 3 ? 'CRITICAL' : 'WARNING',
        title: `Milestone approaching: ${milestone.title}`,
        message:
          `The milestone "${milestone.title}" in project "${milestone.project.name}" ` +
          `is due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''} and is still pending. ` +
          `Review progress and ensure all prerequisite tasks are on track for completion.`,
      },
    });
    alertsCreated++;
  }

  return alertsCreated;
}
