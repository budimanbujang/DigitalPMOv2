import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const unreadOnly = searchParams.get('unread') === 'true';
  const severity = searchParams.get('severity');
  const type = searchParams.get('type');

  const where: Record<string, unknown> = {};
  if (unreadOnly) where.isRead = false;
  if (severity) where.severity = severity;
  if (type) where.type = type;

  const alerts = await prisma.alert.findMany({
    where,
    include: {
      project: { select: { id: true, name: true } },
      task: { select: { id: true, title: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return NextResponse.json(alerts);
}
