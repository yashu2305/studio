'use server';

/**
 * @fileOverview A roommate matching AI agent that matches real users.
 *
 * - getRoommateMatches - A function that handles the roommate matching process.
 * - RoommateMatchInput - The input type for the getRoommateMatches function.
 * - RoommateMatchOutput - The return type for the getRoommateMatches function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PreferenceSchema = z.object({
  cleanliness: z.string(),
  noiseLevel: z.string(),
  studyHabits: z.string(),
  interests: z.string(),
  sleepSchedule: z.string(),
});

const CandidateProfileSchema = z.object({
  uid: z.string(),
  name: z.string(),
  college: z.string().optional(),
  preferences: PreferenceSchema,
});

const RoommateMatchInputSchema = z.object({
  userPreferences: PreferenceSchema.extend({
    college: z.string(),
  }),
  candidates: z.array(CandidateProfileSchema).describe('Actual users available for matching.'),
});
export type RoommateMatchInput = z.infer<typeof RoommateMatchInputSchema>;

const MatchResultSchema = z.object({
  uid: z.string().describe('The unique ID of the matched user.'),
  name: z.string(),
  college: z.string().optional(),
  cleanlinessCompatibility: z.string().describe('High, Medium, or Low'),
  noiseLevelCompatibility: z.string().describe('High, Medium, or Low'),
  studyHabitsCompatibility: z.string().describe('High, Medium, or Low'),
  interestsCompatibility: z.string().describe('High, Medium, or Low'),
  sleepScheduleCompatibility: z.string().describe('High, Medium, or Low'),
  overallScore: z.number().describe('A score from 0-100.'),
  additionalNotes: z.string().describe('Why this user is a good match.'),
});

const RoommateMatchOutputSchema = z.object({
  matches: z.array(MatchResultSchema).describe('Ranked matches from the provided candidates.'),
});
export type RoommateMatchOutput = z.infer<typeof RoommateMatchOutputSchema>;

export async function getRoommateMatches(input: RoommateMatchInput): Promise<RoommateMatchOutput> {
  return roommateMatchFlow(input);
}

const prompt = ai.definePrompt({
  name: 'roommateMatchPrompt',
  input: {schema: RoommateMatchInputSchema},
  output: {schema: RoommateMatchOutputSchema},
  prompt: `You are a high-performance AI roommate matching engine. 
  
  Your mission: Analyze the 'userPreferences' of a target student and compare them against a list of 'candidates' who are real students in Nagpur.
  
  Target User Profile:
  - College: {{{userPreferences.college}}}
  - Cleanliness: {{{userPreferences.cleanliness}}}
  - Preferred Noise: {{{userPreferences.noiseLevel}}}
  - Study Habits: {{{userPreferences.studyHabits}}}
  - Interests: {{{userPreferences.interests}}}
  - Sleep Schedule: {{{userPreferences.sleepSchedule}}}

  Available Candidates:
  {{#each candidates}}
  - Candidate: {{{name}}} (UID: {{{uid}}})
    College: {{{college}}}
    Lifestyle: [Clean: {{{preferences.cleanliness}}}, Noise: {{{preferences.noiseLevel}}}, Study: {{{preferences.studyHabits}}}, Sleep: {{{preferences.sleepSchedule}}}]
    Interests: {{{preferences.interests}}}
  {{/each}}

  Instructions:
  1. Carefully evaluate all candidates. You MUST return matches if candidates are provided.
  2. Prioritize candidates from the SAME COLLEGE ({{{userPreferences.college}}}).
  3. Calculate compatibility levels (High/Medium/Low) for every category.
  4. Provide a 'Match Score' (overallScore) from 0-100 based on total alignment.
  5. Write a creative 'additionalNote' explaining why they match (e.g., "Both share an interest in {{{userPreferences.interests}}} and have strict study schedules").
  6. Return up to 3 best matches. If only 3 candidates are provided, return all 3 ranked.

  Return results strictly in valid JSON format:
  {{outputSchema}}`,
});

const roommateMatchFlow = ai.defineFlow(
  {
    name: 'roommateMatchFlow',
    inputSchema: RoommateMatchInputSchema,
    outputSchema: RoommateMatchOutputSchema,
  },
  async input => {
    // Basic validation to prevent unnecessary LLM calls
    if (!input.candidates || input.candidates.length === 0) {
        return { matches: [] };
    }
    
    try {
        const {output} = await prompt(input);
        return output || { matches: [] };
    } catch (error) {
        console.error("Genkit Flow Error:", error);
        // Fallback to avoid breaking the UI
        return { matches: [] };
    }
  }
);
