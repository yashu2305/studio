
export interface Hostel {
  id: number;
  name: string;
  city: string;
  area: string;
  price: number;
  rating: number;
  gender: 'Male' | 'Female' | 'Co-ed';
  imageUrl: string;
  isFavorited: boolean;
  safetyScore: number;
  type: string;
  description?: string;
  address?: string;
  amenities?: string[];
  rules?: string[];
  photos?: string[];
  ownerUid: string;
}

export interface Mess {
  id: number;
  name: string;
  type: 'Veg' | 'Non-Veg' | 'Both';
  rating: number;
  distance: number; // in km
  imageUrl: string;
  isFavorited: boolean;
  price: number;
  ownerUid: string;
}

export interface RoommatePreferences {
  cleanliness: string;
  noiseLevel: string;
  studyHabits: string;
  interests: string;
  sleepSchedule: string;
}

export interface Inquiry {
  id?: string;
  senderUid: string;
  senderName: string;
  ownerUid: string;
  hostelId: number;
  hostelName: string;
  message: string;
  createdAt: string;
}

export interface Booking {
  id?: string;
  studentUid: string;
  studentName: string;
  ownerUid: string;
  hostelId: number;
  hostelName: string;
  status: 'pending' | 'confirmed' | 'rejected';
  price: number;
  moveInDate?: string;
  duration?: string;
  preferences?: RoommatePreferences;
  createdAt: string;
}
