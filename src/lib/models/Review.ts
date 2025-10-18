import mongoose, { Schema, Document, models, Types } from 'mongoose';

export interface IReview extends Document {
  user: Types.ObjectId;
  hostel?: Types.ObjectId;
  mess?: Types.ObjectId;
  rating: number;
  comment?: string;
}

const ReviewSchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  hostel: { type: Schema.Types.ObjectId, ref: 'Hostel' },
  mess: { type: Schema.Types.ObjectId, ref: 'Mess' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String },
}, {
  timestamps: true,
  validate: {
    validator: function(this: IReview) {
        return (this.hostel && !this.mess) || (!this.hostel && this.mess);
    },
    message: 'Review must be for either a hostel or a mess, but not both.'
  }
});

export default models.Review || mongoose.model<IReview>('Review', ReviewSchema);
