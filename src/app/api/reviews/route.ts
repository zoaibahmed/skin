import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Review } from '@/lib/models';

export async function GET() {
  try {
    await connectToDatabase();
    const list = await Review.find({ isApproved: true }).sort({ createdAt: -1 });
    return NextResponse.json(list);
  } catch (err: any) {
    console.error('API reviews error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const newReview = await Review.create({
      rating: body.rating,
      comment: body.comment,
      reviewerName: body.reviewerName || 'Anonymous Guest',
      isApproved: false, // requires moderator approval
      source: 'site'
    });

    return NextResponse.json(newReview);
  } catch (err: any) {
    console.error('API submit review error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}
