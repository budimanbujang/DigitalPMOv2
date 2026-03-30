import prisma from '@/lib/db';
import type { Prisma } from '@prisma/client';

export const stakeholderService = {
  async getAll() {
    const stakeholders = await prisma.stakeholder.findMany({
      include: {
        _count: {
          select: {
            projects: true,
            tasks: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return stakeholders.map((s) => ({
      ...s,
      projectCount: s._count.projects,
      taskCount: s._count.tasks,
    }));
  },

  async getById(id: string) {
    const stakeholder = await prisma.stakeholder.findUnique({
      where: { id },
      include: {
        projects: {
          include: {
            project: {
              select: {
                id: true,
                name: true,
                status: true,
                healthStatus: true,
              },
            },
          },
        },
        tasks: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            dueDate: true,
            project: {
              select: { id: true, name: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!stakeholder) return null;

    return stakeholder;
  },

  async create(data: Prisma.StakeholderCreateInput) {
    return prisma.stakeholder.create({ data });
  },

  async update(id: string, data: Prisma.StakeholderUpdateInput) {
    return prisma.stakeholder.update({
      where: { id },
      data,
    });
  },

  async remove(id: string) {
    return prisma.stakeholder.delete({ where: { id } });
  },

  async getByProject(projectId: string) {
    const projectStakeholders = await prisma.projectStakeholder.findMany({
      where: { projectId },
      include: {
        stakeholder: true,
      },
      orderBy: {
        stakeholder: { name: 'asc' },
      },
    });

    return projectStakeholders.map((ps) => ({
      ...ps.stakeholder,
      roleInProject: ps.roleInProject,
    }));
  },
};
