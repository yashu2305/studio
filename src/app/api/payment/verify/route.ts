
import { NextResponse } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/db';
import Booking from '@/lib/models/Booking';
import OwnerEarnings from '@/lib/models/OwnerEarnings';

export async function POST(req: Request) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingDetails,
    } = await req.json();

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'your_key_secret')
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      await dbConnect();

      // Create Booking in MongoDB
      const booking = await Booking.create({
        studentId: bookingDetails.studentId,
        hostelId: bookingDetails.hostelId,
        ownerId: bookingDetails.ownerId,
        hostelName: bookingDetails.hostelName,
        totalAmount: bookingDetails.totalAmount,
        commissionAmount: bookingDetails.commission,
        ownerAmount: bookingDetails.totalAmount - bookingDetails.commission,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        status: 'confirmed',
      });

      // Record Owner Earnings
      await OwnerEarnings.create({
        ownerId: bookingDetails.ownerId,
        bookingId: booking._id,
        amount: booking.ownerAmount,
        status: 'pending',
      });

      return NextResponse.json({ success: true, bookingId: booking._id });
    } else {
      return NextResponse.json({ success: false, message: 'Invalid signature' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('Verification Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
