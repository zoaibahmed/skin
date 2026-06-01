import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { ContactMessage } from '@/lib/models';
import { sendContactFormNotification } from '@/lib/resend';

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    if (!body.name || !body.email || !body.message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newMessage = await ContactMessage.create({
      name: body.name,
      email: body.email,
      phone: body.phone,
      subject: body.subject || 'General Inquiry',
      message: body.message,
      status: 'unread'
    });

    try {
      await sendContactFormNotification(body);
    } catch (emailErr) {
      console.warn('Resend contact email alert failed:', emailErr);
    }

    return NextResponse.json(newMessage);
  } catch (err: any) {
    console.error('API contact form error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}
