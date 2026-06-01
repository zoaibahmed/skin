import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Service } from '@/lib/models';

export async function GET() {
  try {
    await connectToDatabase();
    const list = await Service.find({ isActive: true }).sort({ category: 1, name: 1 });
    return NextResponse.json(list);
  } catch (err: any) {
    console.error('API services error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const newService = await Service.create({
      name: body.name,
      slug: body.slug,
      category: body.category,
      description: body.description,
      durationMinutes: body.durationMinutes,
      price: body.price,
      imageUrl: body.imageUrl,
      benefits: body.benefits,
      isActive: true
    });

    return NextResponse.json(newService);
  } catch (err: any) {
    console.error('API create service error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing service ID' }, { status: 400 });
    }

    const updatedService = await Service.findByIdAndUpdate(id, updateData, { new: true });
    if (!updatedService) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    return NextResponse.json(updatedService);
  } catch (err: any) {
    console.error('API update service error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing service ID' }, { status: 400 });
    }

    const deletedService = await Service.findByIdAndDelete(id);
    if (!deletedService) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Service deleted' });
  } catch (err: any) {
    console.error('API delete service error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

