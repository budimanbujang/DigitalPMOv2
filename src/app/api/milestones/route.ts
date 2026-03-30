import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(request: NextRequest) {
  const projectId = request.nextUrl.searchParams.get('projectId');
  const where = projectId ? { projectId } : {};

  const milestones = await prisma.milestone.findMany({
    where,
    include: { project: { select: { id: true, name: true } } },
    orderBy: { dueDate: 'asc' },
  });

  return NextResponse.json(milestones);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const milestone = await prisma.milestone.create({
    data: {
      projectId: body.projectId,
      title: body.title,
      description: body.description,
      dueDate: new Date(body.dueDate),
      status: body.status || 'PENDING',
    },
  });
  return NextResponse.json(milestone, { status: 201 });
}
