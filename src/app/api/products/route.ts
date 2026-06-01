import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Product } from '@/lib/models';

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const slug = searchParams.get('slug');

    if (slug) {
      const product = await Product.findOne({ slug, isActive: true });
      if (!product) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }
      return NextResponse.json(product);
    }

    const filter: any = { isActive: true };

    if (category && category !== 'All') {
      if (category === 'ES Naturals Collection') {
        filter.collectionName = 'ES Naturals Collection';
      } else {
        filter.category = new RegExp(`^${category}$`, 'i');
      }
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const list = await Product.find(filter).sort({ name: 1 });
    return NextResponse.json(list);
  } catch (err: any) {
    console.error('API products error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const imageUrls = body.imageUrls || [];
    const mainImageUrl = imageUrls[0] || body.imageUrl || '';

    const newProduct = await Product.create({
      name: body.name,
      slug: body.slug,
      category: body.category,
      description: body.description,
      ingredients: body.ingredients,
      benefits: body.benefits,
      directions: body.directions,
      price: body.price,
      salePrice: body.salePrice,
      sku: body.sku,
      collectionName: body.collectionName,
      imageUrl: mainImageUrl,
      imageUrls: imageUrls,
      quantity: body.quantity,
      lowStockThreshold: body.lowStockThreshold,
      isActive: true
    });

    return NextResponse.json(newProduct);
  } catch (err: any) {
    console.error('API create product error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing product ID' }, { status: 400 });
    }

    if (updateData.imageUrls) {
      updateData.imageUrl = updateData.imageUrls[0] || updateData.imageUrl || '';
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, { new: true });
    if (!updatedProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json(updatedProduct);
  } catch (err: any) {
    console.error('API update product error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing product ID' }, { status: 400 });
    }

    const deletedProduct = await Product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Product deleted' });
  } catch (err: any) {
    console.error('API delete product error:', err);
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

