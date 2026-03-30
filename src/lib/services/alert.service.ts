import prisma from '@/lib/db';
import type { Prisma } from '@prisma/client';

export interface AlertFilters {
  isRead?: boolean;
  severity?: string;
  type?: string;
}

export const alertService = {
  async getAll(filters?: AlertFilters) {
    const where: Prisma.AlertWhereInput = {};

    if (filters?.isRead !== undefined) where.isRead = filters.isRead;
    if (filters?.severity) where.severity = filters.severity;
    if (filters?.type) where.type = filters.type;

    return prisma.alert.findMany({
      where,
      include: {
        project: {
          select: { id: true, name: true },
        },
        task: {
          select: { id: true, title: true },
        },
        recipient: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async getById(id: string) {
    const alert = await prisma.alert.findUnique({
      where: { id },
      include: {
        project: true,
        task: true,
        recipient: true,
      },
    });

    if (!alert) return null;

    return alert;
  },

  async create(data: Prisma.AlertCreateInput) {
    return prisma.alert.create({ data });
  },

  async acknowledge(id: string) {
    return prisma.alert.update({
      where: { id },
      data: {
        isAcknowledged: true,
        isRead: true,
      },
    });
  },

  async markAsRead(id: string) {
    return prisma.alert.update({
      where: { id },
      data: { isRead: true },
    });
  },

  async getUnreadCount() {
    return prisma.alert.count({
      where: { isRead: false },
    });
  },

  async getRecent(limit: number = 10) {
    return prisma.alert.findMany({
      include: {
        project: {
          select: { id: true, name: true },
        },
        task: {
          select: { id: true, title: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  },
};
