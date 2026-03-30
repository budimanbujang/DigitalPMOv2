import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      tasks: {
        include: { assignee: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
      },
      milestones: { orderBy: { dueDate: 'asc' } },
      budgetItems: { orderBy: { date: 'desc' } },
      stakeholders: {
        include: { stakeholder: true },
      },
      alerts: { orderBy: { createdAt: 'desc' }, take: 10 },
      insights: { orderBy: { createdAt: 'desc' }, take: 5 },
    },
  });

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  return NextResponse.json(project);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json();
  const project = await prisma.project.update({
    where: { id: params.id },
    data: {
      ...(body.name && { name: body.name }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.status && { status: body.status }),
      ...(body.priority && { priority: body.priority }),
      ...(body.healthStatus && { healthStatus: body.healthStatus }),
      ...(body.startDate && { startDate: new Date(body.startDate) }),
      ...(body.endDate && { endDate: new Date(body.endDate) }),
      ...(body.totalBudget !== undefined && { totalBudget: body.totalBudget }),
      ...(body.completionPercentage !== undefined && { completionPercentage: body.completionPercentage }),
    },
  });
  return NextResponse.json(project);
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  await prisma.project.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
