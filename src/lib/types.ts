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
}
