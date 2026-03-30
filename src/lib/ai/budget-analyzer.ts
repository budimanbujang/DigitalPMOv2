import { prisma } from '@/lib/db';
import { differenceInDays } from 'date-fns';
import type { BudgetForecast } from './types';

export async function analyzeBudgets(): Promise<BudgetForecast[]> {
  const now = new Date();

  const projects = await prisma.project.findMany({
    where: {
      totalBudget: { gt: 0 },
    },
    include: {
      budgetItems: true,
    },
  });

  const forecasts: BudgetForecast[] = projects.map((project) => {
    const currentSpend = project.budgetItems.reduce(
      (sum, item) => sum + item.actualAmount,
      0
    );

    const totalDuration = differenceInDays(project.endDate, project.startDate);
    const elapsed = differenceInDays(now, project.startDate);
    const elapsedFraction =
      totalDuration > 0
        ? Math.min(Math.max(elapsed / totalDuration, 0.01), 1)
        : 1;

    // Burn rate: actual spend normalized to elapsed time fraction
    // A burn rate of 1.0 means spending at exactly the planned rate
    const expectedSpendAtThisPoint = project.totalBudget * elapsedFraction;
    const burnRate =
      expectedSpendAtThisPoint > 0
        ? currentSpend / expectedSpendAtThisPoint
        : 0;

    // Forecast at completion: project current spend rate over full duration
    const forecastAtCompletion =
      elapsedFraction > 0 ? currentSpend / elapsedFraction : currentSpend;

    // Variance: how much forecast exceeds planned budget
    const variance = forecastAtCompletion - project.totalBudget;

    // Status based on variance percentage
    const variancePct =
      project.totalBudget > 0
        ? Math.abs(variance) / project.totalBudget
        : 0;

    let status: BudgetForecast['status'];
    if (variance <= 0 || variancePct < 0.1) {
      status = 'ON_TRACK';
    } else if (variancePct < 0.2) {
      status = 'AT_RISK';
    } else {
      status = 'OVER_BUDGET';
    }

    return {
      projectId: project.id,
      projectName: project.name,
      totalBudget: project.totalBudget,
      currentSpend: Math.round(currentSpend * 100) / 100,
      forecastAtCompletion: Math.round(forecastAtCompletion * 100) / 100,
      variance: Math.round(variance * 100) / 100,
      burnRate: Math.round(burnRate * 100) / 100,
      status,
    };
  });

  return forecasts;
}
