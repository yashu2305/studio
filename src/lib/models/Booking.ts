
import mongoose, { Schema, Document, models } from 'mongoose';

export interface IBooking extends Document {
  studentId: string;
  hostelId: string;
  ownerId: string;
  hostelName: string;
  totalAmount: number;
  commissionAmount: number;
  ownerAmount: number;
  paymentId: string;
  orderId: string;
  status: 'pending' | 'confirmed' | 'failed';
  createdAt: Date;
}

const BookingSchema: Schema = new Schema({
  studentId: { type: String, required: true },
  hostelId: { type: String, required: true },
  ownerId: { type: String, required: true },
  hostelName: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  commissionAmount: { type: Number, required: true },
  ownerAmount: { type: Number, required: true },
  paymentId: { type: String, required: true },
  orderId: { type: String, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'failed'], default: 'pending' },
}, {
  timestamps: true,
});

export default models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);
