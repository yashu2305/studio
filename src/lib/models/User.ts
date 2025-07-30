import mongoose, { Schema, Document, models } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string; // In a real app, never store plain text passwords
  role: 'student' | 'owner' | 'admin';
}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, required: true, enum: ['student', 'owner', 'admin'], default: 'student' },
}, {
  timestamps: true,
});

export default models.User || mongoose.model<IUser>('User', UserSchema);
