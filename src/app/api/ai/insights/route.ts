import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET() {
  const insights = await prisma.insight.findMany({
    include: {
      project: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  return NextResponse.json(insights);
}
