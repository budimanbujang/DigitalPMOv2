import prisma from '@/lib/db';
import type { Prisma } from '@prisma/client';

export interface TaskFilters {
  projectId?: string;
  status?: string;
  assigneeId?: string;
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  blocked: number;
  done: number;
  overdue: number;
}

export const taskService = {
  async getAll(filters?: TaskFilters) {
    const where: Prisma.TaskWhereInput = {};

    if (filters?.projectId) where.projectId = filters.projectId;
    if (filters?.status) where.status = filters.status;
    if (filters?.assigneeId) where.assigneeId = filters.assigneeId;

    return prisma.task.findMany({
      where,
      include: {
        project: {
          select: { id: true, name: true },
        },
        assignee: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async getById(id: string) {
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        project: true,
        assignee: true,
        chaseLogs: {
          include: {
            stakeholder: {
              select: { id: true, name: true },
            },
          },
          orderBy: { sentAt: 'desc' },
        },
      },
    });

    if (!task) return null;

    return task;
  },

  async create(data: Prisma.TaskCreateInput) {
    const task = await prisma.task.create({ data });

    // Update the project's lastActivityAt via updatedAt
    if (task.projectId) {
      await prisma.project.update({
        where: { id: task.projectId },
        data: { updatedAt: new Date() },
      });
    }

    return task;
  },

  async update(id: string, data: Prisma.TaskUpdateInput) {
    const task = await prisma.task.update({
      where: { id },
      data: {
        ...data,
        lastActivityAt: new Date(),
      },
    });

    // Update the project's updatedAt
    await prisma.project.update({
      where: { id: task.projectId },
      data: { updatedAt: new Date() },
    });

    return task;
  },

  async remove(id: string) {
    return prisma.task.delete({ where: { id } });
  },

  async getOverdueTasks() {
    const now = new Date();

    return prisma.task.findMany({
      where: {
        dueDate: { lt: now },
        status: { not: 'DONE' },
      },
      include: {
        project: {
          select: { id: true, name: true },
        },
        assignee: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { dueDate: 'asc' },
    });
  },

  async getStagnantTasks(days: number = 14) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    return prisma.task.findMany({
      where: {
        lastActivityAt: { lt: cutoff },
        status: { not: 'DONE' },
      },
      include: {
        project: {
          select: { id: true, name: true },
        },
        assignee: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { lastActivityAt: 'asc' },
    });
  },

  async getTaskStats(): Promise<TaskStats> {
    const now = new Date();

    const [total, todo, inProgress, blocked, done, overdue] =
      await Promise.all([
        prisma.task.count(),
        prisma.task.count({ where: { status: 'TODO' } }),
        prisma.task.count({ where: { status: 'IN_PROGRESS' } }),
        prisma.task.count({ where: { status: 'BLOCKED' } }),
        prisma.task.count({ where: { status: 'DONE' } }),
        prisma.task.count({
          where: {
            dueDate: { lt: now },
            status: { not: 'DONE' },
          },
        }),
      ]);

    return { total, todo, inProgress, blocked, done, overdue };
  },
};
