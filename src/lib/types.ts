export interface Hostel {
  id?: string | number;
  name: string;
  city: string;
  area: string;
  price: number;
  rating: number;
  gender: 'Male' | 'Female' | 'Co-ed' | 'Any';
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
  totalCapacity?: number;
  individualBeds?: number;
  studentRooms?: number;
  paymentQrUrl?: string; 
}

export interface Mess {
  id: number | string;
  name: string;
  type: 'Veg' | 'Non-Veg' | 'Both';
  rating: number;
  distance: number;
  imageUrl: string;
  isFavorited: boolean;
  price: number;
  ownerUid: string;
}

export interface RelocationService {
  id: number | string;
  name: string;
  category: 'Laundry' | 'Packers & Movers' | 'Cleaning' | 'Maintenance' | 'Furniture';
  rating: number;
  price: number;
  imageUrl: string;
  area: string;
  ownerUid: string;
}

export interface RoommatePreferences {
  cleanliness: string;
  noiseLevel: string;
  studyHabits: string;
  interests: string;
  sleepSchedule: string;
}

export interface Booking {
  id?: string;
  studentId: string;
  studentName: string;
  ownerId: string;
  hostelId?: string | number;
  hostelName?: string;
  messId?: string | number;
  messName?: string;
  serviceId?: string | number;
  serviceName?: string;
  type: 'hostel' | 'mess' | 'service';
  status: 'pending' | 'confirmed' | 'rejected';
  price: number;
  moveInDate: string;
  duration: string;
  message?: string;
  preferences?: RoommatePreferences;
  createdAt: string;
}
