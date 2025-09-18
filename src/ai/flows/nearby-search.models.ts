/**
 * @fileOverview Defines the data structures (schemas and types) for the nearby search feature.
 *
 * - SearchNearbyInput - The input type for the searchNearby function.
 * - SearchNearbyOutput - The return type for the searchNearby function.
 */

import {z} from 'genkit';

export const SearchNearbyInputSchema = z.object({
  query: z.string().describe('The user\'s search query (e.g., "hostels in Nagpur", "messes near VNIT").'),
});
export type SearchNearbyInput = z.infer<typeof SearchNearbyInputSchema>;

export const PlaceSchema = z.object({
    name: z.string().describe("The name of the place."),
    address: z.string().describe("The full address of the place."),
    rating: z.number().min(1).max(5).describe("The rating of the place, from 1 to 5."),
    price: z.number().optional().describe("The monthly price in the local currency."),
    type: z.enum(['hostel', 'mess']).describe("The type of the place."),
    amenities: z.array(z.string()).optional().describe("A list of amenities offered by the place."),
});

export const SearchNearbyOutputSchema = z.object({
  places: z.array(PlaceSchema).describe('A list of places found matching the query.'),
});
export type SearchNearbyOutput = z.infer<typeof SearchNearbyOutputSchema>;
