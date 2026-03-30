import { NextResponse } from 'next/server';
import { generateChaseMessages } from '@/lib/ai/chase-engine';

export async function POST() {
  try {
    const messages = await generateChaseMessages();
    return NextResponse.json({ sent: messages.length, messages });
  } catch (error) {
    console.error('Chase failed:', error);
    return NextResponse.json({ error: 'Chase failed' }, { status: 500 });
  }
}
