import mongoose, { Schema, Document, models } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  authProviderId?: string; // e.g., Google's user ID
  role: 'student' | 'owner' | 'admin';
  favorites: {
    hostels: Schema.Types.ObjectId[];
    messes: Schema.Types.ObjectId[];
  };
}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  authProviderId: { type: String },
  role: { type: String, enum: ['student', 'owner', 'admin'], required: true, default: 'student' },
  favorites: {
    hostels: [{ type: Schema.Types.ObjectId, ref: 'Hostel' }],
    messes: [{ type: Schema.Types.ObjectId, ref: 'Mess' }],
  },
}, {
  timestamps: true,
});

export default models.User || mongoose.model<IUser>('User', UserSchema);
