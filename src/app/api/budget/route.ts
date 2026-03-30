import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(request: NextRequest) {
  const projectId = request.nextUrl.searchParams.get('projectId');

  if (projectId) {
    const items = await prisma.budgetItem.findMany({
      where: { projectId },
      orderBy: { date: 'desc' },
    });
    const summary = {
      totalPlanned: items.reduce((s, b) => s + b.plannedAmount, 0),
      totalActual: items.reduce((s, b) => s + b.actualAmount, 0),
      totalForecast: items.reduce((s, b) => s + b.forecastAmount, 0),
      items,
    };
    return NextResponse.json(summary);
  }

  // Portfolio-level budget
  const projects = await prisma.project.findMany({
    include: {
      budgetItems: { select: { plannedAmount: true, actualAmount: true, forecastAmount: true, category: true } },
    },
  });

  const portfolio = projects.map((p) => ({
    projectId: p.id,
    projectName: p.name,
    totalBudget: p.totalBudget,
    planned: p.budgetItems.reduce((s, b) => s + b.plannedAmount, 0),
    actual: p.budgetItems.reduce((s, b) => s + b.actualAmount, 0),
    forecast: p.budgetItems.reduce((s, b) => s + b.forecastAmount, 0),
  }));

  return NextResponse.json({
    projects: portfolio,
    totals: {
      totalBudget: portfolio.reduce((s, p) => s + p.totalBudget, 0),
      totalPlanned: portfolio.reduce((s, p) => s + p.planned, 0),
      totalActual: portfolio.reduce((s, p) => s + p.actual, 0),
      totalForecast: portfolio.reduce((s, p) => s + p.forecast, 0),
    },
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const item = await prisma.budgetItem.create({
    data: {
      projectId: body.projectId,
      category: body.category,
      description: body.description,
      plannedAmount: body.plannedAmount,
      actualAmount: body.actualAmount || 0,
      forecastAmount: body.forecastAmount || body.plannedAmount,
      date: new Date(body.date),
    },
  });
  return NextResponse.json(item, { status: 201 });
}
