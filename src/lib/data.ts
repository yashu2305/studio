
import type { Hostel, Mess, RelocationService } from './types';
import placeholders from '@/app/lib/placeholder-images.json';

const genericAmenities = ['Free Wi-Fi', '24/7 Power Backup', 'RO Water', 'Laundry', 'CCTV Security', 'Parking'];
const genericRules = ['No Smoking', 'No Alcohol', 'Curfew: 10:00 PM', 'Quiet Hours: 11 PM - 6 AM'];

const DEMO_OWNER_ID = "demo-owner-id";
const DEMO_IMAGE_URL = placeholders.hostel.src;

const areas = [
    { name: 'Dharampeth', priceBase: 9000 },
    { name: 'Pratap Nagar', priceBase: 8000 },
    { name: 'Sitabuldi', priceBase: 11000 },
    { name: 'Sadar', priceBase: 10000 },
    { name: 'Civil Lines', priceBase: 15000 },
    { name: 'Manish Nagar', priceBase: 8500 },
    { name: 'Hingna', priceBase: 7000 }
];

const namePrefixes = ['Elite', 'Scholar', 'Comfort', 'Modern', 'Secure', 'Urban', 'Central', 'Green', 'Majestic', 'Serene'];
const nameSuffixes = ['Stay', 'Accommodations', 'Studio', 'Hub', 'Suites', 'Living'];

/**
 * Generates deterministic hostel data to avoid hydration mismatches.
 * Values are calculated using the index instead of Math.random().
 */
const generateHostels = (count: number): Hostel[] => {
    const list: Hostel[] = [];
    const genders: ('Male' | 'Female' | 'Co-ed')[] = ['Male', 'Female', 'Co-ed'];
    const types = ['Shared Room', 'Single Room', 'Apartment'];

    for (let i = 1; i <= count; i++) {
        const area = areas[i % areas.length];
        const prefix = namePrefixes[i % namePrefixes.length];
        const suffix = nameSuffixes[i % nameSuffixes.length];
        const gender = genders[i % genders.length];
        const type = types[i % types.length];
        
        const propertyName = `${prefix} ${area.name} ${suffix} ${i}`;

        list.push({
            id: `local-hostel-${i}`,
            name: propertyName,
            city: 'Nagpur',
            area: area.name,
            // Deterministic price based on index
            price: area.priceBase + ((i * 123) % 20) * 100,
            // Deterministic rating between 3.5 and 5.0
            rating: Number((3.5 + ((i * 7) % 16) / 10).toFixed(1)),
            gender: gender,
            imageUrl: DEMO_IMAGE_URL,
            photos: [], 
            isFavorited: i % 5 === 0,
            // Deterministic safety score
            safetyScore: Number((7.0 + ((i * 3) % 31) / 10).toFixed(1)),
            type: type,
            description: `Quality student living in ${area.name}. Optimized for students looking for affordability and safety.`,
            address: `${(i * 17) % 500}, Main Road, ${area.name}`,
            amenities: genericAmenities.slice(0, 3 + (i % 4)),
            rules: genericRules,
            ownerUid: DEMO_OWNER_ID,
            totalCapacity: 10 + (i % 15),
            studentRooms: 5 + (i % 8)
        });
    }
    return list;
};

const generateMesses = (count: number): Mess[] => {
    const list: Mess[] = [];
    const messNames = ['Annapurna', 'Sai Krupa', 'Ganesh', 'Maratha', 'Punjabi', 'South Indian', 'Urban', 'Student', 'Homemade'];
    const types: ('Veg' | 'Non-Veg' | 'Both')[] = ['Veg', 'Non-Veg', 'Both'];

    for (let i = 1; i <= count; i++) {
        const name = messNames[i % messNames.length];
        const area = areas[i % areas.length];
        list.push({
            id: `local-mess-${i}`,
            name: `${name} Tiffins ${area.name}`,
            type: types[i % types.length],
            rating: Number((3.8 + ((i * 9) % 13) / 10).toFixed(1)),
            distance: Number(((i * 3) % 25 / 10).toFixed(1)),
            imageUrl: placeholders.mess.src,
            isFavorited: i % 4 === 0,
            price: 2500 + ((i * 150) % 1500),
            ownerUid: `owner-mess-${i}`
        });
    }
    return list;
};

const generateServices = (count: number): RelocationService[] => {
    const list: RelocationService[] = [];
    const categories: RelocationService['category'][] = ['Laundry', 'Packers & Movers', 'Cleaning', 'Maintenance', 'Furniture'];
    const names = ['Rapid', 'Carefree', 'Elite', 'Smart', 'Urban', 'Student', 'Safe', 'Pro', 'Express', 'Quality'];

    for (let i = 1; i <= count; i++) {
        const cat = categories[i % categories.length];
        const name = names[i % names.length];
        const area = areas[i % areas.length];
        list.push({
            id: `local-service-${i}`,
            name: `${name} ${cat} ${i}`,
            category: cat,
            rating: Number((4.0 + ((i * 5) % 11) / 10).toFixed(1)),
            price: 500 + ((i * 200) % 4500),
            imageUrl: placeholders.service.src,
            area: area.name,
            ownerUid: `owner-service-${i}`
        });
    }
    return list;
};

export const hostels: Hostel[] = generateHostels(50);
export const messes: Mess[] = generateMesses(30);
export const services: RelocationService[] = generateServices(20);
