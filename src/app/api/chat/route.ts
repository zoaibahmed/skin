import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { ChatMessage, Appointment, User } from '@/lib/models';

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const appointmentId = searchParams.get('appointmentId');
    const action = searchParams.get('action');

    if (action === 'admin-threads') {
      // Get all unique appointments that have chat messages, or get all appointments to show chat status
      const appointments = await Appointment.find({})
        .populate('userId', 'firstName lastName email phone')
        .sort({ appointmentDate: -1 });

      const threads = [];
      for (const appt of appointments) {
        const lastMessage = await ChatMessage.findOne({ appointmentId: appt._id })
          .sort({ createdAt: -1 });
        
        threads.push({
          appointment: appt,
          lastMessage: lastMessage || null
        });
      }

      // Sort threads so those with messages come first, sorted by message date descending
      threads.sort((a, b) => {
        if (a.lastMessage && b.lastMessage) {
          return new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime();
        }
        if (a.lastMessage) return -1;
        if (b.lastMessage) return 1;
        return 0;
      });

      return NextResponse.json(threads);
    }

    if (!appointmentId) {
      return NextResponse.json({ error: 'Missing appointmentId or action' }, { status: 400 });
    }

    const messages = await ChatMessage.find({ appointmentId })
      .sort({ createdAt: 1 });

    return NextResponse.json(messages);
  } catch (err: any) {
    console.error('Chat GET error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const { appointmentId, senderId, senderRole, message } = await req.json();

    if (!appointmentId || !senderId || !senderRole || !message) {
      return NextResponse.json({ error: 'Missing required chat fields' }, { status: 400 });
    }

    const newChat = await ChatMessage.create({
      appointmentId,
      senderId,
      senderRole,
      message
    });

    return NextResponse.json(newChat);
  } catch (err: any) {
    console.error('Chat POST error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}
