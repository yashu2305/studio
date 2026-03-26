
import type { Hostel, Mess, RelocationService } from './types';
import placeholders from '@/app/lib/placeholder-images.json';

/**
 * @fileOverview This file manages the local simulated dataset.
 * Campus names like "JIT" or "Lonara" have been strictly removed 
 * to ensure that user-created listings for these specific locations 
 * are prioritized and not confused with mock data.
 */

const genericAmenities = ['Free Wi-Fi', '24/7 Power Backup', 'RO Water', 'Laundry', 'CCTV Security', 'Parking'];
const genericRules = ['No Smoking', 'No Alcohol', 'Curfew: 10:00 PM', 'Guest Entry restricted to common area', 'Quiet Hours: 11 PM - 6 AM'];

const DEMO_OWNER_ID = "demo-owner-id";
const DEMO_IMAGE_URL = placeholders.hostel.src;

const areas = [
    { name: 'Dharampeth', hub: 'Core Area', priceBase: 9000 },
    { name: 'Pratap Nagar', hub: 'South Hub', priceBase: 8000 },
    { name: 'Sitabuldi', hub: 'Central Junction', priceBase: 11000 },
    { name: 'Sadar', hub: 'Food District', priceBase: 10000 },
    { name: 'Civil Lines', hub: 'Premium Zone', priceBase: 15000 },
    { name: 'Manish Nagar', hub: 'Residential Hub', priceBase: 8500 },
    { name: 'Hingna', hub: 'Industrial Zone', priceBase: 7000 }
];

const namePrefixes = ['Elite', 'Scholar', 'Comfort', 'Modern', 'Secure', 'Urban', 'Central', 'Green', 'Majestic', 'Serene'];
const nameSuffixes = ['Stay', 'Accommodations', 'Studio', 'Hub', 'Suites', 'Living'];

const generate500Hostels = (): Hostel[] => {
    const list: Hostel[] = [];
    const genders: ('Male' | 'Female' | 'Co-ed')[] = ['Male', 'Female', 'Co-ed'];
    const types = ['Shared Room', 'Single Room', 'Apartment'];

    for (let i = 1; i <= 500; i++) {
        const area = areas[i % areas.length];
        const prefix = namePrefixes[i % namePrefixes.length];
        const suffix = nameSuffixes[i % nameSuffixes.length];
        const gender = genders[i % genders.length];
        const type = types[i % types.length];
        
        // Use strictly generic names to avoid colliding with real listings like "JIT Girls Hostel"
        const propertyName = `${prefix} ${area.name} ${suffix} ${i}`;

        list.push({
            id: `local-hostel-${i}`,
            name: propertyName,
            city: 'Nagpur',
            area: area.name,
            price: area.priceBase + (Math.floor(Math.random() * 20) * 100),
            rating: 3.5 + (Math.random() * 1.5),
            gender: gender,
            imageUrl: DEMO_IMAGE_URL,
            photos: [], // Empty photos array forces the UI to fall back to imageUrl correctly
            isFavorited: Math.random() > 0.8,
            safetyScore: 7.0 + (Math.random() * 3.0),
            type: type,
            description: `Quality student living in the heart of ${area.name}. Optimized for students looking for affordability and safety.`,
            address: `${Math.floor(Math.random() * 500)}, Main Road, ${area.name}`,
            amenities: genericAmenities.slice(0, 3 + Math.floor(Math.random() * 3)),
            rules: genericRules,
            ownerUid: DEMO_OWNER_ID,
            totalCapacity: 10 + Math.floor(Math.random() * 20),
            studentRooms: 5 + Math.floor(Math.random() * 10)
        });
    }
    return list;
};

const generate100Messes = (): Mess[] => {
    const list: Mess[] = [];
    const messNames = ['Annapurna', 'Sai Krupa', 'Ganesh', 'Maratha', 'Punjabi', 'South Indian', 'Urban', 'Student', 'Mama', 'Homemade'];
    const types: ('Veg' | 'Non-Veg' | 'Both')[] = ['Veg', 'Non-Veg', 'Both'];

    for (let i = 1; i <= 100; i++) {
        const name = messNames[i % messNames.length];
        const area = areas[i % areas.length];
        list.push({
            id: `local-mess-${i}`,
            name: `${name} Tiffins ${area.name}`,
            type: types[i % types.length],
            rating: 3.8 + (Math.random() * 1.2),
            distance: Number((Math.random() * 3).toFixed(1)),
            imageUrl: placeholders.mess.src,
            isFavorited: Math.random() > 0.9,
            price: 2500 + (Math.floor(Math.random() * 15) * 100),
            ownerUid: `owner-mess-${i}`
        });
    }
    return list;
};

const generate100Services = (): RelocationService[] => {
    const list: RelocationService[] = [];
    const categories: RelocationService['category'][] = ['Laundry', 'Packers & Movers', 'Cleaning', 'Maintenance', 'Furniture'];
    const names = ['Rapid', 'Carefree', 'Elite', 'Smart', 'Urban', 'Student', 'Safe', 'Pro', 'Express', 'Quality'];

    for (let i = 1; i <= 100; i++) {
        const cat = categories[i % categories.length];
        const name = names[i % names.length];
        const area = areas[i % areas.length];
        list.push({
            id: `local-service-${i}`,
            name: `${name} ${cat} ${i}`,
            category: cat,
            rating: 4.0 + (Math.random() * 1.0),
            price: 500 + (Math.floor(Math.random() * 50) * 100),
            imageUrl: placeholders.service.src,
            area: area.name,
            ownerUid: `owner-service-${i}`
        });
    }
    return list;
};

export const hostels: Hostel[] = generate500Hostels();
export const messes: Mess[] = generate100Messes();
export const services: RelocationService[] = generate100Services();
