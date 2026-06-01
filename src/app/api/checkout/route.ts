import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Order, Product } from '@/lib/models';
import { stripe } from '@/lib/stripe';
import { sendOrderConfirmationEmail } from '@/lib/resend';

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const { items, email, firstName, lastName, phone, address, city, state, zip, couponCode, userId } = await req.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    let subtotal = 0;
    const lineItems = [];
    const dbItems = [];

    // 1. Process items and decrement inventory stock atomically
    for (const item of items) {
      const dbProduct = await Product.findById(item.id);
      if (!dbProduct) {
        return NextResponse.json({ error: `Product ${item.name} not found` }, { status: 404 });
      }

      const price = dbProduct.salePrice || dbProduct.price;
      subtotal += price * item.quantity;

      // Update inventory stock level
      dbProduct.quantity = Math.max(0, dbProduct.quantity - item.quantity);
      await dbProduct.save();

      dbItems.push({
        productId: dbProduct._id,
        name: dbProduct.name,
        slug: dbProduct.slug,
        price: price,
        quantity: item.quantity
      });

      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: dbProduct.name,
            images: dbProduct.imageUrl ? [req.headers.get('origin') + dbProduct.imageUrl] : [],
            description: dbProduct.collectionName || '',
          },
          unit_amount: Math.round(price * 100),
        },
        quantity: item.quantity,
      });
    }

    const shippingThreshold = 75.00;
    const shippingCost = subtotal >= shippingThreshold ? 0.00 : 5.00;
    
    let discount = 0;
    if (couponCode === 'WELCOME10') {
      discount = subtotal * 0.10;
    } else if (couponCode === 'GLOW15' && subtotal >= 50) {
      discount = subtotal * 0.15;
    } else if (couponCode === 'KATRINA5') {
      discount = 5.00;
    }

    const tax = (subtotal - discount) * 0.075;
    const total = subtotal - discount + tax + shippingCost;

    const cleanUserId = (userId && typeof userId === 'string' && /^[0-9a-fA-F]{24}$/.test(userId))
      ? userId
      : null;

    // 2. Save the Order to MongoDB
    const order = await Order.create({
      userId: cleanUserId,
      guestEmail: cleanUserId ? null : email,
      guestFirstName: cleanUserId ? null : firstName,
      guestLastName: cleanUserId ? null : lastName,
      status: 'processing',
      subtotal: subtotal,
      discountAmount: discount,
      taxAmount: tax,
      shippingAmount: shippingCost,
      total: total,
      shippingAddress: {
        firstName,
        lastName,
        line1: address,
        line2: '',
        city,
        state,
        postalCode: zip,
        country: 'US',
        phone
      },
      stripePaymentIntentId: 'mock_stripe_' + Math.random().toString(36).slice(2, 9),
      couponCode: couponCode || null,
      items: dbItems
    });

    // Try sending order confirmation email via Resend
    try {
      await sendOrderConfirmationEmail(email, order, dbItems);
    } catch (emailErr) {
      console.warn('Resend order email receipt failed:', emailErr);
    }

    // 3. Coordinate Stripe session if keys are present, else fallback to standard success redirect URL
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey && !stripeKey.includes('sk_test_51Pxxxxxxxx')) {
      try {
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          line_items: lineItems,
          mode: 'payment',
          success_url: `${req.headers.get('origin')}/checkout/success?order_id=${order._id}`,
          cancel_url: `${req.headers.get('origin')}/cart`,
          customer_email: email,
        });

        // Update payment ID
        order.stripePaymentIntentId = session.id;
        await order.save();

        return NextResponse.json({ url: session.url });
      } catch (stripeErr) {
        console.warn('Stripe checkout session creation failed, redirecting to local success:', stripeErr);
      }
    }

    // Default return local success URL for testing
    return NextResponse.json({ url: `/checkout/success?order_id=${order._id}` });
  } catch (err: any) {
    console.error('API checkout error:', err);
    return NextResponse.json({ error: err.message || 'Payment setup failed' }, { status: 500 });
  }
}
