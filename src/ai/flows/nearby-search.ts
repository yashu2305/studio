'use server';
/**
 * @fileOverview An AI agent for searching for nearby places like hostels and messes.
 *
 * - searchNearby - A function that handles the search process.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { SearchNearbyInputSchema, SearchNearbyOutputSchema, SearchNearbyInput, SearchNearbyOutput, PlaceSchema } from './nearby-search.models';


const searchPlaces = ai.defineTool(
    {
      name: 'searchPlaces',
      description: 'Search for places like hostels or messes near a specific location.',
      inputSchema: z.object({
        query: z.string().describe("The search query, e.g., 'hostels near Dharampeth, Nagpur' or 'messes near VNIT'"),
        placeType: z.enum(['hostel', 'mess']).describe("The type of place to search for."),
      }),
      outputSchema: z.object({
          results: z.array(z.object({
              name: z.string(),
              address: z.string(),
              rating: z.number().min(1).max(5),
              price: z.number().optional(),
              amenities: z.array(z.string()),
          }))
      }),
    },
    async (input) => {
      // In a real application, this would call a real API like Google Places.
      // For now, we'll return some realistic mock data based on the query.
      console.log(`[Tool] Searching for ${input.placeType} with query: ${input.query}`);
      if (input.placeType === 'hostel') {
        return {
          results: [
            { name: 'Shanti Niketan Hostel', address: 'Dharampeth, Nagpur', rating: 4.5, price: 8500, amenities: ["Wifi", "Washing Machine", "Dedicated Workspace", "Lift"] },
            { name: 'Vidarbha PG', address: 'Sitabuldi, Nagpur', rating: 4.8, price: 12000, amenities: ["Wifi", "AC", "Exterior security cameras", "Lift"] },
            { name: 'Sadar Scholars Den', address: 'Sadar, Nagpur', rating: 3.9, price: 9500, amenities: ["Wifi", "Parking", "Kitchen", "Washing Machine"] },
          ],
        };
      } else {
         return {
          results: [
            { name: 'Nagpur Tiffins', address: 'Near VNIT, Nagpur', rating: 4.8, price: 3500, amenities: ["Hygienic Kitchen", "Daily Menu", "Pure Veg"] },
            { name: 'Saoji Express', address: 'Pratap Nagar, Nagpur', rating: 4.2, price: 4200, amenities: ["Authentic Spices", "Non-Veg", "Tiffin Service"] },
            { name: 'Ghar Ka Khana', address: 'Bajaj Nagar, Nagpur', rating: 4.5, price: 3800, amenities: ["Homely food", "Veg and Non-Veg", "Subscription available"] },
          ],
        };
      }
    }
);

const nearbySearchFlow = ai.defineFlow(
  {
    name: 'nearbySearchFlow',
    inputSchema: SearchNearbyInputSchema,
    outputSchema: SearchNearbyOutputSchema,
  },
  async (input) => {
    // Determine the place type from the query. Default to 'hostel'.
    const placeType = input.query.toLowerCase().includes('mess') ? 'mess' : 'hostel';

    const toolOutput = await searchPlaces({
        query: input.query,
        placeType: placeType
    });

    if (toolOutput && toolOutput.results) {
        const places = toolOutput.results.map(r => ({ ...r, type: placeType }));
        return { places };
    }

    // Fallback if the tool call fails for some reason.
    return { places: [] };
  }
);


export async function searchNearby(input: SearchNearbyInput): Promise<SearchNearbyOutput> {
    return await nearbySearchFlow(input);
}
