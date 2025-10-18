import mongoose, { Schema, Document, models, Types } from 'mongoose';

export interface IHostel extends Document {
  name: string;
  owner: Types.ObjectId;
  city: string;
  area: string;
  address: string;
  price: number;
  gender: 'Male' | 'Female' | 'Co-ed';
  photos: string[];
  amenities: string[];
  rules: string[];
  status: 'Active' | 'Under Review' | 'Blocked';
}

const HostelSchema: Schema = new Schema({
  name: { type: String, required: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  city: { type: String, required: true },
  area: { type: String, required: true },
  address: { type: String, required: true },
  price: { type: Number, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Co-ed'], required: true },
  photos: [{ type: String }],
  amenities: [{ type: String }],
  rules: [{ type: String }],
  status: { type: String, enum: ['Active', 'Under Review', 'Blocked'], default: 'Under Review' },
}, {
  timestamps: true,
});

export default models.Hostel || mongoose.model<IHostel>('Hostel', HostelSchema);
