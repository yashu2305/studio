
import type { Hostel, Mess, User } from './types';

export const hostels: Hostel[] = [
  {
    id: 1,
    name: 'Shanti Niketan Hostel',
    city: 'Nagpur',
    area: 'Dharampeth',
    price: 8500,
    rating: 4,
    gender: 'Female',
    imageUrl: 'https://picsum.photos/seed/hostel1/400/250',
    isFavorited: true,
    safetyScore: 8.5,
    type: 'Shared Room',
    mess: true,
  },
  {
    id: 2,
    name: 'Vidarbha PG',
    city: 'Nagpur',
    area: 'Sitabuldi',
    price: 12000,
    rating: 5,
    gender: 'Male',
    imageUrl: 'https://picsum.photos/seed/hostel2/400/250',
    isFavorited: false,
    safetyScore: 9.2,
    type: 'Single Room',
    mess: false,
  },
  {
    id: 3,
    name: 'Orange City Living',
    city: 'Nagpur',
    area: 'Civil Lines',
    price: 15000,
    rating: 4,
    gender: 'Co-ed',
    imageUrl: 'https://picsum.photos/seed/hostel3/400/250',
    isFavorited: false,
    safetyScore: 7.8,
    type: 'Apartment',
    mess: true,
  },
  {
    id: 4,
    name: 'Sadar Scholars Den',
    city: 'Nagpur',
    area: 'Sadar',
    price: 9500,
    rating: 3,
    gender: 'Male',
    imageUrl: 'https://picsum.photos/seed/hostel4/400/250',
    isFavorited: true,
    safetyScore: 8.1,
    type: 'Shared Room',
    mess: true,
  },
  {
    id: 5,
    name: 'JIT Nagpur Student Living',
    city: 'Nagpur',
    area: 'Lonara',
    price: 9000,
    rating: 4,
    gender: 'Co-ed',
    imageUrl: 'https://picsum.photos/seed/hostel5/400/250',
    isFavorited: false,
    safetyScore: 8.8,
    type: 'Shared Room',
    mess: false,
  },
  {
    id: 6,
    name: 'Lonara Lake View Hostel',
    city: 'Nagpur',
    area: 'Lonara',
    price: 11000,
    rating: 5,
    gender: 'Female',
    imageUrl: 'https://picsum.photos/seed/hostel6/400/250',
    isFavorited: true,
    safetyScore: 9.5,
    type: 'Single Room',
    mess: true,
  },
  {
    id: 7,
    name: 'Tech Park PG',
    city: 'Nagpur',
    area: 'Lonara',
    price: 8000,
    rating: 3,
    gender: 'Male',
    imageUrl: 'https://picsum.photos/seed/hostel7/400/250',
    isFavorited: false,
    safetyScore: 7.5,
    type: 'Shared Room',
    mess: false,
  },
];

export const messes: Mess[] = [
    {
        id: 1,
        name: "Nagpur Tiffins",
        type: 'Veg',
        rating: 5,
        distance: 0.5,
        imageUrl: 'https://picsum.photos/seed/mess1/400/250',
        isFavorited: true,
        price: 3500,
    },
    {
        id: 2,
        name: 'Saoji Express',
        type: 'Non-Veg',
        rating: 4,
        distance: 1.2,
        imageUrl: 'https://picsum.photos/seed/mess2/400/250',
        isFavorited: false,
        price: 4200,
    },
    {
        id: 3,
        name: 'Poha & Jalebi Corner',
        type: 'Both',
        rating: 4,
        distance: 0.8,
        imageUrl: 'https://picsum.photos/seed/mess3/400/250',
        isFavorited: false,
        price: 3800,
    },
    {
        id: 4,
        name: 'Varhadi Kitchen',
        type: 'Veg',
        rating: 5,
        distance: 2.1,
        imageUrl: 'https://picsum.photos/seed/mess4/400/250',
        isFavorited: true,
        price: 3000,
    }
];

// Mock user data for demonstration
const users: User[] = [
    { email: 'student@example.com', role: 'student' },
    { email: 'owner@example.com', role: 'owner' },
    { email: 'admin@example.com', role: 'admin' },
];

export const mockDb = {
    users: users
};

// Function to add a new user to the mock DB
export const addUserToDb = (user: User) => {
    // Prevent duplicates
    if (!mockDb.users.find(u => u.email === user.email)) {
        mockDb.users.push(user);
    }
};

    