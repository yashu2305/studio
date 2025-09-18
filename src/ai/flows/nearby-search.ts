'use server';
/**
 * @fileOverview An AI agent for searching for nearby places like hostels and messes.
 *
 * - searchNearby - A function that handles the search process.
 * - SearchNearbyInput - The input type for the searchNearby function.
 * - SearchNearbyOutput - The return type for the searchNearby function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SearchNearbyInputSchema = z.object({
  query: z.string().describe('The user\'s search query (e.g., "hostels in Nagpur", "messes near VNIT").'),
});
export type SearchNearbyInput = z.infer<typeof SearchNearbyInputSchema>;

const PlaceSchema = z.object({
    name: z.string().describe("The name of the place."),
    address: z.string().describe("The full address of the place."),
    rating: z.number().min(1).max(5).describe("The rating of the place, from 1 to 5."),
    price: z.number().optional().describe("The monthly price in the local currency."),
    type: z.enum(['hostel', 'mess']).describe("The type of the place."),
});

export const SearchNearbyOutputSchema = z.object({
  places: z.array(PlaceSchema).describe('A list of places found matching the query.'),
});
export type SearchNearbyOutput = z.infer<typeof SearchNearbyOutputSchema>;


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
            { name: 'Shanti Niketan Hostel', address: 'Dharampeth, Nagpur', rating: 4.5, price: 8500 },
            { name: 'Vidarbha PG', address: 'Sitabuldi, Nagpur', rating: 4.8, price: 12000 },
            { name: 'Sadar Scholars Den', address: 'Sadar, Nagpur', rating: 3.9, price: 9500 },
          ],
        };
      } else {
         return {
          results: [
            { name: 'Nagpur Tiffins', address: 'Near VNIT, Nagpur', rating: 4.8, price: 3500 },
            { name: 'Saoji Express', address: 'Pratap Nagar, Nagpur', rating: 4.2, price: 4200 },
            { name: 'Ghar Ka Khana', address: 'Bajaj Nagar, Nagpur', rating: 4.5, price: 3800 },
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
    const llmResponse = await ai.generate({
      prompt: `Find places based on the user's query: "${input.query}"`,
      model: 'googleai/gemini-2.0-flash',
      tools: [searchPlaces],
      output: {
        schema: SearchNearbyOutputSchema
      }
    });

    const toolCalls = llmResponse.toolCalls();

    if(toolCalls.length > 0) {
        const toolOutput = await toolCalls[0].run();
        // Assuming the tool call was successful and we have output
        if (toolOutput) {
            const placeType = toolCalls[0].input.placeType;
            const places = toolOutput.results.map(r => ({ ...r, type: placeType }));
            return { places };
        }
    }
    
    // Fallback if the tool isn't called or fails
    return { places: [] };
  }
);


export async function searchNearby(input: SearchNearbyInput): Promise<SearchNearbyOutput> {
    return await nearbySearchFlow(input);
}
