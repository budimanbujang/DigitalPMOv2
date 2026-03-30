import prisma from '@/lib/db';
import type { Prisma } from '@prisma/client';

export interface BudgetSummary {
  totalPlanned: number;
  totalActual: number;
  totalForecast: number;
  variance: number;
  burnRate: number;
}

export interface CategoryBudget {
  category: string;
  plannedAmount: number;
  actualAmount: number;
  forecastAmount: number;
}

export const budgetService = {
  async getProjectBudget(projectId: string) {
    const items = await prisma.budgetItem.findMany({
      where: { projectId },
      orderBy: { date: 'desc' },
    });

    const totalPlanned = items.reduce((sum, i) => sum + i.plannedAmount, 0);
    const totalActual = items.reduce((sum, i) => sum + i.actualAmount, 0);
    const totalForecast = items.reduce((sum, i) => sum + i.forecastAmount, 0);
    const variance = totalPlanned - totalActual;
    const burnRate = totalPlanned > 0 ? totalActual / totalPlanned : 0;

    const summary: BudgetSummary = {
      totalPlanned,
      totalActual,
      totalForecast,
      variance,
      burnRate,
    };

    return { items, summary };
  },

  async getPortfolioBudget() {
    const items = await prisma.budgetItem.findMany({
      include: {
        project: {
          select: { id: true, name: true },
        },
      },
    });

    const totalPlanned = items.reduce((sum, i) => sum + i.plannedAmount, 0);
    const totalActual = items.reduce((sum, i) => sum + i.actualAmount, 0);
    const totalForecast = items.reduce((sum, i) => sum + i.forecastAmount, 0);
    const variance = totalPlanned - totalActual;
    const burnRate = totalPlanned > 0 ? totalActual / totalPlanned : 0;

    // Group by project
    const byProject = items.reduce<
      Record<string, { projectName: string; planned: number; actual: number; forecast: number }>
    >((acc, item) => {
      const pid = item.projectId;
      if (!acc[pid]) {
        acc[pid] = {
          projectName: item.project.name,
          planned: 0,
          actual: 0,
          forecast: 0,
        };
      }
      acc[pid].planned += item.plannedAmount;
      acc[pid].actual += item.actualAmount;
      acc[pid].forecast += item.forecastAmount;
      return acc;
    }, {});

    return {
      summary: {
        totalPlanned,
        totalActual,
        totalForecast,
        variance,
        burnRate,
      } as BudgetSummary,
      byProject,
    };
  },

  async addExpense(data: Prisma.BudgetItemCreateInput) {
    return prisma.budgetItem.create({ data });
  },

  async updateExpense(id: string, data: Prisma.BudgetItemUpdateInput) {
    return prisma.budgetItem.update({
      where: { id },
      data,
    });
  },

  async getBudgetByCategory(projectId?: string) {
    const where: Prisma.BudgetItemWhereInput = {};
    if (projectId) where.projectId = projectId;

    const items = await prisma.budgetItem.findMany({ where });

    const categoryMap = items.reduce<Record<string, CategoryBudget>>(
      (acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = {
            category: item.category,
            plannedAmount: 0,
            actualAmount: 0,
            forecastAmount: 0,
          };
        }
        acc[item.category].plannedAmount += item.plannedAmount;
        acc[item.category].actualAmount += item.actualAmount;
        acc[item.category].forecastAmount += item.forecastAmount;
        return acc;
      },
      {}
    );

    return Object.values(categoryMap);
  },
};
