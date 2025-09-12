
import mongoose, { Schema, Document, models } from 'mongoose';

export interface IUser extends Document {
  firebaseUid: string;
  name: string;
  email: string;
  role: 'student' | 'owner' | 'admin';
}

const UserSchema: Schema = new Schema({
  firebaseUid: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: String, required: true, enum: ['student', 'owner', 'admin'] },
}, {
  timestamps: true,
});

export default models.User || mongoose.model<IUser>('User', UserSchema);
