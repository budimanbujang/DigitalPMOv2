import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const status = searchParams.get('status');
  const priority = searchParams.get('priority');
  const healthStatus = searchParams.get('healthStatus');

  const where: Record<string, string> = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (healthStatus) where.healthStatus = healthStatus;

  const projects = await prisma.project.findMany({
    where,
    include: {
      _count: { select: { tasks: true, milestones: true, stakeholders: true } },
      tasks: { select: { status: true } },
      budgetItems: { select: { plannedAmount: true, actualAmount: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  const result = projects.map((p) => ({
    ...p,
    taskCount: p._count.tasks,
    milestoneCount: p._count.milestones,
    stakeholderCount: p._count.stakeholders,
    taskBreakdown: {
      todo: p.tasks.filter((t) => t.status === 'TODO').length,
      inProgress: p.tasks.filter((t) => t.status === 'IN_PROGRESS').length,
      blocked: p.tasks.filter((t) => t.status === 'BLOCKED').length,
      done: p.tasks.filter((t) => t.status === 'DONE').length,
    },
    budgetSummary: {
      planned: p.budgetItems.reduce((s, b) => s + b.plannedAmount, 0),
      actual: p.budgetItems.reduce((s, b) => s + b.actualAmount, 0),
    },
    tasks: undefined,
    budgetItems: undefined,
    _count: undefined,
  }));

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const project = await prisma.project.create({
    data: {
      name: body.name,
      description: body.description,
      status: body.status || 'NOT_STARTED',
      priority: body.priority || 'MEDIUM',
      healthStatus: body.healthStatus || 'GREEN',
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate),
      totalBudget: body.totalBudget || 0,
    },
  });
  return NextResponse.json(project, { status: 201 });
}
