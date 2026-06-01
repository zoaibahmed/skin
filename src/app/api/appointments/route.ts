import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Appointment, User } from '@/lib/models';
import { generateJwt, hashPassword } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }

    const list = await Appointment.find({ userId }).sort({ appointmentDate: -1 });
    return NextResponse.json(list);
  } catch (err: any) {
    console.error('API appointments error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    // Validate userId; if invalid, create a temporary user document
    let userId: string | null = null;
    if (body.userId && typeof body.userId === 'string' && /^[0-9a-fA-F]{24}$/.test(body.userId)) {
      userId = body.userId;
    } else {
      const hashedPassword = body.password ? await hashPassword(body.password) : undefined;
      // create a user with provided details
      const guestUser = await User.create({
        email: body.email,
        firstName: body.firstName,
        lastName: body.lastName,
        phone: body.phone,
        password: hashedPassword
      });
      userId = guestUser._id.toString();
    }

    const userProfile = await User.findById(userId);
    if (!userProfile) {
      throw new Error('User profile could not be retrieved');
    }

    const newAppointment = await Appointment.create({
      userId,
      serviceId: body.serviceId,
      serviceName: body.serviceName,
      appointmentDate: body.appointmentDate,
      appointmentTime: body.appointmentTime,
      status: 'pending',
      notes: body.notes
    });

    // Generate JWT for the user (temporary or existing)
    const token = generateJwt(userId!);
    const responsePayload = {
      appointment: newAppointment,
      token,
      user: {
        id: userProfile._id.toString(),
        email: userProfile.email,
        firstName: userProfile.firstName,
        lastName: userProfile.lastName,
        role: userProfile.role,
        phone: userProfile.phone
      },
      isNewUser: body.userId ? false : true
    };
    return NextResponse.json(responsePayload);
  } catch (err: any) {
    console.error('API create appointment error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}
