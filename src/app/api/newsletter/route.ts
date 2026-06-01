import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Newsletter } from '@/lib/models';

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    try {
      const sub = await Newsletter.create({ email, isActive: true });
      return NextResponse.json(sub);
    } catch (dbErr: any) {
      // unique index constraint (duplicate email)
      if (dbErr.code === 11000) {
        return NextResponse.json({ success: true, message: 'Already subscribed' });
      }
      throw dbErr;
    }
  } catch (err: any) {
    console.error('API newsletter error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}
