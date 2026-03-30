import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json();
  const alert = await prisma.alert.update({
    where: { id: params.id },
    data: {
      ...(body.isRead !== undefined && { isRead: body.isRead }),
      ...(body.isAcknowledged !== undefined && { isAcknowledged: body.isAcknowledged, isRead: true }),
    },
  });
  return NextResponse.json(alert);
}
