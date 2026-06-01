import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { BeforeAfter } from '@/lib/models';

export async function GET() {
  try {
    await connectToDatabase();
    const galleryItems = await BeforeAfter.find({}).sort({ createdAt: -1 });
    return NextResponse.json(galleryItems);
  } catch (err: any) {
    console.error('API gallery GET error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}
