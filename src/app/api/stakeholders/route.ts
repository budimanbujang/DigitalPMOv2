import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET() {
  const stakeholders = await prisma.stakeholder.findMany({
    include: {
      _count: { select: { projects: true, tasks: true } },
    },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json(
    stakeholders.map((s) => ({
      ...s,
      projectCount: s._count.projects,
      taskCount: s._count.tasks,
      _count: undefined,
    }))
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const stakeholder = await prisma.stakeholder.create({
    data: {
      name: body.name,
      email: body.email,
      role: body.role,
      department: body.department,
    },
  });
  return NextResponse.json(stakeholder, { status: 201 });
}
