import prisma from '@/lib/db';
import type { Prisma } from '@prisma/client';

export const milestoneService = {
  async getAll(projectId?: string) {
    const where: Prisma.MilestoneWhereInput = {};

    if (projectId) where.projectId = projectId;

    return prisma.milestone.findMany({
      where,
      include: {
        project: {
          select: { id: true, name: true },
        },
      },
      orderBy: { dueDate: 'asc' },
    });
  },

  async getById(id: string) {
    const milestone = await prisma.milestone.findUnique({
      where: { id },
      include: {
        project: true,
      },
    });

    if (!milestone) return null;

    return milestone;
  },

  async create(data: Prisma.MilestoneCreateInput) {
    return prisma.milestone.create({ data });
  },

  async update(id: string, data: Prisma.MilestoneUpdateInput) {
    return prisma.milestone.update({
      where: { id },
      data,
    });
  },

  async remove(id: string) {
    return prisma.milestone.delete({ where: { id } });
  },

  async getUpcoming(limit: number = 5) {
    const now = new Date();

    return prisma.milestone.findMany({
      where: {
        dueDate: { gte: now },
        completedAt: null,
      },
      include: {
        project: {
          select: { id: true, name: true },
        },
      },
      orderBy: { dueDate: 'asc' },
      take: limit,
    });
  },

  async getAtRisk() {
    const now = new Date();
    const twoWeeksOut = new Date();
    twoWeeksOut.setDate(twoWeeksOut.getDate() + 14);

    return prisma.milestone.findMany({
      where: {
        dueDate: {
          gte: now,
          lte: twoWeeksOut,
        },
        completedAt: null,
        project: {
          completionPercentage: { lt: 50 },
        },
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            completionPercentage: true,
            healthStatus: true,
          },
        },
      },
      orderBy: { dueDate: 'asc' },
    });
  },
};
