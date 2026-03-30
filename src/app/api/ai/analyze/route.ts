import { NextResponse } from 'next/server';
import { runFullAnalysis } from '@/lib/ai/agent';

export async function POST() {
  try {
    const result = await runFullAnalysis();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Analysis failed:', error);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}
