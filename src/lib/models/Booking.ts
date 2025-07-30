import mongoose, { Schema, Document, models, Types } from 'mongoose';

export interface IBooking extends Document {
  user: Types.ObjectId;
  hostel?: Types.ObjectId;
  mess?: Types.ObjectId;
  startDate: Date;
  endDate: Date;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
  totalAmount: number;
}

const BookingSchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  hostel: { type: Schema.Types.ObjectId, ref: 'Hostel' },
  mess: { type: Schema.Types.ObjectId, ref: 'Mess' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'], default: 'Pending' },
  totalAmount: { type: Number, required: true },
}, {
  timestamps: true,
  // Ensure that at least one of hostel or mess is provided
  validate: {
      validator: function(this: IBooking) {
          return this.hostel || this.mess;
      },
      message: 'Booking must be for either a hostel or a mess.'
  }
});

export default models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);
