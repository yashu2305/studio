
import type { Hostel, Mess } from './types';
import placeholderImages from '@/app/lib/placeholder-images.json';

const genericAmenities = ['Free Wi-Fi', '24/7 Power Backup', 'RO Water', 'Laundry', 'CCTV Security', 'Parking'];
const genericRules = ['No Smoking', 'No Alcohol', 'Curfew: 10:00 PM', 'Guest Entry restricted to common area', 'Quiet Hours: 11 PM - 6 AM'];

const DEMO_OWNER_ID = "demo-owner-id";

// --- BASE SEED DATA ---
const baseHostels: Hostel[] = [
  {
    id: 1,
    name: 'Shanti Niketan Girls Hostel',
    city: 'Nagpur',
    area: 'Dharampeth',
    price: 8500,
    rating: 4.5,
    gender: 'Female',
    imageUrl: placeholderImages.hostel.src,
    isFavorited: true,
    safetyScore: 9.5,
    type: 'Shared Room',
    description: 'Premier girls hostel near VNIT gate. High-end security and peaceful study environment.',
    address: 'Plot 42, WHC Road, Dharampeth',
    amenities: [...genericAmenities, 'Mess Included', 'Library Access'],
    rules: [...genericRules, 'Female guests only'],
    photos: [placeholderImages.hostel.src, placeholderImages.hostelRoom.src],
    ownerUid: DEMO_OWNER_ID
  },
  {
    id: 2,
    name: 'VNIT Elite Boys Residency',
    city: 'Nagpur',
    area: 'Dharampeth',
    price: 13500,
    rating: 4.9,
    gender: 'Male',
    imageUrl: placeholderImages.hostel.src,
    isFavorited: false,
    safetyScore: 9.2,
    type: 'Single Room',
    description: 'Premium boys accommodation right opposite VNIT main gate. Includes AC and housekeeping.',
    address: 'South Ambazari Road, Nagpur',
    amenities: [...genericAmenities, 'Daily Housekeeping', 'AC', 'Gym'],
    rules: genericRules,
    photos: [placeholderImages.hostel.src],
    ownerUid: DEMO_OWNER_ID
  }
];

// --- 500 LISTINGS GENERATOR ---
const areas = [
    { name: 'Dharampeth', hub: 'Near VNIT', priceBase: 9000 },
    { name: 'Lonara', hub: 'Near JIT', priceBase: 6500 },
    { name: 'Pratap Nagar', hub: 'Near YCCE', priceBase: 8000 },
    { name: 'Sitabuldi', hub: 'Crowded Market', priceBase: 11000 },
    { name: 'Sadar', hub: 'Food Hub', priceBase: 10000 },
    { name: 'Civil Lines', hub: 'Premium Area', priceBase: 15000 },
    { name: 'Manish Nagar', hub: 'Residential Cluster', priceBase: 8500 },
    { name: 'Hingna', hub: 'Engineering Hub', priceBase: 7000 }
];

const namePrefixes = ['Peaceful', 'Elite', 'Scholar', 'Comfort', 'Modern', 'Secure', 'Urban', 'Central', 'Green', 'Majestic'];
const nameSuffixes = ['Hostel', 'PG', 'Residency', 'Living', 'Nest', 'Stay', 'Accommodations', 'Studio', 'Hub', 'Suites'];

const generate500Hostels = (): Hostel[] => {
    const list: Hostel[] = [...baseHostels];
    const genders: ('Male' | 'Female' | 'Co-ed')[] = ['Male', 'Female', 'Co-ed'];
    const types = ['Shared Room', 'Single Room', 'Apartment', 'Bunk Bed'];

    for (let i = list.length + 1; i <= 500; i++) {
        const area = areas[i % areas.length];
        const prefix = namePrefixes[i % namePrefixes.length];
        const suffix = nameSuffixes[i % nameSuffixes.length];
        const gender = genders[i % genders.length];
        const type = types[i % types.length];
        
        list.push({
            id: i,
            name: `${prefix} ${area.name} ${suffix} ${i}`,
            city: 'Nagpur',
            area: area.name,
            price: area.priceBase + (Math.floor(Math.random() * 20) * 100),
            rating: 3.5 + (Math.random() * 1.5),
            gender: gender,
            imageUrl: placeholderImages.hostel.src,
            isFavorited: Math.random() > 0.8,
            safetyScore: 7.0 + (Math.random() * 3.0),
            type: type,
            description: `Quality student living in the heart of ${area.name}. Optimized for students attending ${area.hub}.`,
            address: `${Math.floor(Math.random() * 500)}, Main Road, ${area.name}`,
            amenities: genericAmenities.slice(0, 3 + Math.floor(Math.random() * 3)),
            rules: genericRules,
            ownerUid: i % 10 === 0 ? DEMO_OWNER_ID : `owner-${i}`
        });
    }
    return list;
};

export const hostels: Hostel[] = generate500Hostels();

export const messes: Mess[] = [
  {
    id: 1,
    name: "Nagpur Tiffins (Dharampeth)",
    type: 'Veg',
    rating: 4.9,
    distance: 0.5,
    imageUrl: placeholderImages.mess.src,
    isFavorited: true,
    price: 3500,
    ownerUid: DEMO_OWNER_ID
  },
  {
    id: 2,
    name: 'Saoji Express Student Mess',
    type: 'Non-Veg',
    rating: 4.4,
    distance: 1.2,
    imageUrl: placeholderImages.mess.src,
    isFavorited: false,
    price: 4200,
    ownerUid: "owner-mess-2"
  },
  {
    id: 3,
    name: 'VNIT Poha & Thali Hub',
    type: 'Both',
    rating: 4.6,
    distance: 0.2,
    imageUrl: placeholderImages.mess.src,
    isFavorited: false,
    price: 2800,
    ownerUid: "owner-mess-3"
  },
  {
    id: 4,
    name: 'Lonara Village Home Mess',
    type: 'Veg',
    rating: 4.7,
    distance: 0.4,
    imageUrl: placeholderImages.mess.src,
    isFavorited: false,
    price: 3000,
    ownerUid: "owner-mess-4"
  },
  {
    id: 5,
    name: 'Sitabuldi Thali Corner',
    type: 'Both',
    rating: 4.0,
    distance: 0.1,
    imageUrl: placeholderImages.mess.src,
    isFavorited: false,
    price: 3200,
    ownerUid: "owner-mess-5"
  },
  {
    id: 6,
    name: 'Sadar Kebab & Roti Point',
    type: 'Non-Veg',
    rating: 4.5,
    distance: 0.6,
    imageUrl: placeholderImages.mess.src,
    isFavorited: false,
    price: 4000,
    ownerUid: "owner-mess-6"
  },
  {
    id: 7,
    name: 'Pratap Nagar Diet Kitchen',
    type: 'Veg',
    rating: 4.8,
    distance: 0.8,
    imageUrl: placeholderImages.mess.src,
    isFavorited: true,
    price: 4500,
    ownerUid: "owner-mess-7"
  }
];
