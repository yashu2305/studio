import mongoose, { Schema, Document, models, Types } from 'mongoose';

interface IDailyMenu {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  breakfast?: string;
  lunch: string;
  dinner: string;
}

export interface IMess extends Document {
  name: string;
  owner: Types.ObjectId;
  type: 'Veg' | 'Non-Veg' | 'Both';
  price: number;
  weeklyMenu: IDailyMenu[];
  status: 'Active' | 'Under Review' | 'Blocked';
}

const DailyMenuSchema: Schema = new Schema({
    day: { type: String, required: true, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
    breakfast: { type: String },
    lunch: { type: String, required: true },
    dinner: { type: String, required: true },
}, { _id: false });

const MessSchema: Schema = new Schema({
  name: { type: String, required: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true, enum: ['Veg', 'Non-Veg', 'Both'] },
  price: { type: Number, required: true },
  weeklyMenu: [DailyMenuSchema],
  status: { type: String, enum: ['Active', 'Under Review', 'Blocked'], default: 'Under Review' },
}, {
  timestamps: true,
});

export default models.Mess || mongoose.model<IMess>('Mess', MessSchema);
