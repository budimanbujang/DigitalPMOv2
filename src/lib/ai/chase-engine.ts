import { prisma } from '@/lib/db';
import { differenceInDays } from 'date-fns';
import type { ChaseMessage } from './types';

export async function generateChaseMessages(): Promise<ChaseMessage[]> {
  const now = new Date();
  const messages: ChaseMessage[] = [];

  // ── Overdue tasks with assignees ──────────────────────────────────

  const overdueTasks = await prisma.task.findMany({
    where: {
      status: { not: 'DONE' },
      dueDate: { lt: now },
      assigneeId: { not: null },
    },
    include: {
      project: true,
      assignee: true,
    },
  });

  for (const task of overdueTasks) {
    if (!task.assignee) continue;

    const daysOverdue = differenceInDays(now, task.dueDate!);

    let urgency: ChaseMessage['urgency'];
    if (daysOverdue > 7) {
      urgency = 'HIGH';
    } else if (daysOverdue > 3) {
      urgency = 'MEDIUM';
    } else {
      urgency = 'LOW';
    }

    let message: string;
    if (daysOverdue > 14) {
      message =
        `Hi ${task.assignee.name}, the task "${task.title}" in project ` +
        `"${task.project.name}" is now ${daysOverdue} days overdue. This has been ` +
        `outstanding for over two weeks and is impacting the overall project timeline. ` +
        `Could you please provide an immediate update on the status and any blockers ` +
        `preventing completion? If additional support or resources are needed, please ` +
        `let the project team know so we can assist.`;
    } else if (daysOverdue > 7) {
      message =
        `Hi ${task.assignee.name}, the task "${task.title}" in project ` +
        `"${task.project.name}" is ${daysOverdue} days past its due date. Could you ` +
        `please provide an update on the current status and a revised expected ` +
        `completion date? If there are any dependencies or blockers, please flag ` +
        `them so the team can help resolve them promptly.`;
    } else if (daysOverdue > 3) {
      message =
        `Hi ${task.assignee.name}, just a reminder that the task "${task.title}" ` +
        `in project "${task.project.name}" was due ${daysOverdue} days ago. ` +
        `Could you please share an update on progress and when you expect it ` +
        `to be completed?`;
    } else {
      message =
        `Hi ${task.assignee.name}, the task "${task.title}" in project ` +
        `"${task.project.name}" is ${daysOverdue} day${daysOverdue !== 1 ? 's' : ''} ` +
        `overdue. Could you please provide an update on the current status and ` +
        `expected completion date?`;
    }

    messages.push({
      taskId: task.id,
      taskTitle: task.title,
      projectName: task.project.name,
      stakeholderId: task.assignee.id,
      stakeholderName: task.assignee.name,
      stakeholderEmail: task.assignee.email,
      message,
      urgency,
    });
  }

  // ── Stagnant tasks with assignees (7+ days, not done) ─────────────

  const stagnantTasks = await prisma.task.findMany({
    where: {
      status: { notIn: ['DONE', 'BLOCKED'] },
      assigneeId: { not: null },
      lastActivityAt: {
        lt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      },
      // Exclude tasks already captured as overdue above
      OR: [
        { dueDate: null },
        { dueDate: { gte: now } },
      ],
    },
    include: {
      project: true,
      assignee: true,
    },
  });

  for (const task of stagnantTasks) {
    if (!task.assignee) continue;

    const daysSinceActivity = differenceInDays(now, task.lastActivityAt);

    const urgency: ChaseMessage['urgency'] =
      daysSinceActivity > 14 ? 'MEDIUM' : 'LOW';

    const message =
      `Hi ${task.assignee.name}, we noticed there has been no update on the task ` +
      `"${task.title}" in project "${task.project.name}" for ${daysSinceActivity} days. ` +
      `${daysSinceActivity > 14
        ? 'This extended period without activity is a concern for project delivery. '
        : ''
      }` +
      `Could you please provide a brief status update? If the task is blocked or ` +
      `no longer relevant, please update its status accordingly so the project ` +
      `plan reflects the current reality.`;

    messages.push({
      taskId: task.id,
      taskTitle: task.title,
      projectName: task.project.name,
      stakeholderId: task.assignee.id,
      stakeholderName: task.assignee.name,
      stakeholderEmail: task.assignee.email,
      message,
      urgency,
    });
  }

  // ── Persist chase logs ────────────────────────────────────────────

  if (messages.length > 0) {
    await prisma.chaseLog.createMany({
      data: messages.map((m) => ({
        taskId: m.taskId,
        stakeholderId: m.stakeholderId,
        message: m.message,
        channel: 'IN_APP',
      })),
    });
  }

  return messages;
}
