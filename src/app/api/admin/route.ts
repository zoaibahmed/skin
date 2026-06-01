import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Order, Product, Appointment, Review, ContactMessage, Settings, Service } from '@/lib/models';

export async function GET() {
  try {
    await connectToDatabase();

    // 1. Fetch collections
    const orders = await Order.find({}).sort({ createdAt: -1 });
    const products = await Product.find({}).sort({ name: 1 });
    const appointments = await Appointment.find({}).populate('userId').populate('serviceId').sort({ appointmentDate: -1 });
    const reviews = await Review.find({}).sort({ createdAt: -1 });
    const messages = await ContactMessage.find({}).sort({ createdAt: -1 });
    const services = await Service.find({}).sort({ category: 1, name: 1 });
    
    // 2. Aggregate stats
    const totalSales = orders.reduce((acc, o) => acc + Number(o.total), 0);

    return NextResponse.json({
      orders,
      products,
      appointments,
      reviews,
      messages,
      services,
      stats: {
        totalSales,
        ordersCount: orders.length,
        bookingsCount: appointments.length,
        reviewsCount: reviews.length
      }
    });
  } catch (err: any) {
    console.error('API admin GET error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const { action, id, status, isApproved } = await req.json();

    if (id && !/^[0-9a-fA-F]{24}$/.test(id)) {
      return NextResponse.json({ error: 'Invalid ID format' }, { status: 400 });
    }

    if (action === 'update-order-status') {
      const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
      return NextResponse.json(order);
    }

    if (action === 'approve-review') {
      const review = await Review.findByIdAndUpdate(id, { isApproved: true }, { new: true });
      return NextResponse.json(review);
    }

    if (action === 'reject-review') {
      await Review.findByIdAndDelete(id);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    console.error('API admin POST error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}
