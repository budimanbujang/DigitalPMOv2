import prisma from '@/lib/db';
import type { Prisma } from '@prisma/client';

export interface ProjectFilters {
  status?: string;
  priority?: string;
  healthStatus?: string;
}

export interface PortfolioStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  onTrackPercentage: number;
  totalBudget: number;
  totalSpent: number;
}

export const projectService = {
  async getAll(filters?: ProjectFilters) {
    const where: Prisma.ProjectWhereInput = {};

    if (filters?.status) where.status = filters.status;
    if (filters?.priority) where.priority = filters.priority;
    if (filters?.healthStatus) where.healthStatus = filters.healthStatus;

    const projects = await prisma.project.findMany({
      where,
      include: {
        _count: {
          select: {
            tasks: true,
            stakeholders: true,
          },
        },
        tasks: {
          select: {
            status: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return projects.map((project) => {
      const totalTasks = project.tasks.length;
      const doneTasks = project.tasks.filter((t) => t.status === 'DONE').length;
      const completionPercentage =
        totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

      const { tasks, ...rest } = project;
      return {
        ...rest,
        taskCount: rest._count.tasks,
        stakeholderCount: rest._count.stakeholders,
        completionPercentage,
      };
    });
  },

  async getById(id: string) {
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        tasks: {
          orderBy: { createdAt: 'desc' },
        },
        milestones: {
          orderBy: { dueDate: 'asc' },
        },
        budgetItems: {
          orderBy: { date: 'desc' },
        },
        stakeholders: {
          include: {
            stakeholder: true,
          },
        },
      },
    });

    if (!project) return null;

    return project;
  },

  async create(data: Prisma.ProjectCreateInput) {
    return prisma.project.create({ data });
  },

  async update(id: string, data: Prisma.ProjectUpdateInput) {
    return prisma.project.update({
      where: { id },
      data,
    });
  },

  async remove(id: string) {
    return prisma.project.delete({ where: { id } });
  },

  async getPortfolioStats(): Promise<PortfolioStats> {
    const projects = await prisma.project.findMany({
      select: {
        status: true,
        healthStatus: true,
        totalBudget: true,
        budgetItems: {
          select: {
            actualAmount: true,
          },
        },
      },
    });

    const totalProjects = projects.length;
    const activeProjects = projects.filter(
      (p) => p.status === 'IN_PROGRESS'
    ).length;
    const completedProjects = projects.filter(
      (p) => p.status === 'COMPLETED'
    ).length;

    const onTrackCount = projects.filter(
      (p) => p.healthStatus === 'GREEN'
    ).length;
    const onTrackPercentage =
      totalProjects > 0 ? Math.round((onTrackCount / totalProjects) * 100) : 0;

    const totalBudget = projects.reduce((sum, p) => sum + p.totalBudget, 0);
    const totalSpent = projects.reduce(
      (sum, p) =>
        sum + p.budgetItems.reduce((bSum, b) => bSum + b.actualAmount, 0),
      0
    );

    return {
      totalProjects,
      activeProjects,
      completedProjects,
      onTrackPercentage,
      totalBudget,
      totalSpent,
    };
  },
};
