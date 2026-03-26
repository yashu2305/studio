
import mongoose, { Schema, Document, models } from 'mongoose';

export interface IOwnerEarnings extends Document {
  ownerId: string;
  bookingId: mongoose.Types.ObjectId;
  amount: number;
  status: 'pending' | 'paid';
  createdAt: Date;
}

const OwnerEarningsSchema: Schema = new Schema({
  ownerId: { type: String, required: true },
  bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'paid'], default: 'pending' },
}, {
  timestamps: true,
});

export default models.OwnerEarnings || mongoose.model<IOwnerEarnings>('OwnerEarnings', OwnerEarningsSchema);
