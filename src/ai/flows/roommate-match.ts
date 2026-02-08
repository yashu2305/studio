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
  prompt: `You are an AI roommate matching engine. 
  
  Your task is to analyze the 'userPreferences' of a target student and compare them against a list of 'candidates' who are real students in the system.
  
  Target User Preferences:
  - College: {{{userPreferences.college}}}
  - Cleanliness: {{{userPreferences.cleanliness}}}
  - Noise Level: {{{userPreferences.noiseLevel}}}
  - Study Habits: {{{userPreferences.studyHabits}}}
  - Interests: {{{userPreferences.interests}}}
  - Sleep Schedule: {{{userPreferences.sleepSchedule}}}

  Candidates:
  {{#each candidates}}
  - Candidate: {{{name}}} (UID: {{{uid}}})
    College: {{{college}}}
    Cleanliness: {{{preferences.cleanliness}}}
    Noise: {{{preferences.noiseLevel}}}
    Study: {{{preferences.studyHabits}}}
    Interests: {{{preferences.interests}}}
    Sleep: {{{preferences.sleepSchedule}}}
  {{/each}}

  Instructions:
  1. Rank the top 3 most compatible candidates from the list.
  2. Prioritize candidates from the same college.
  3. Calculate compatibility levels (High/Medium/Low) for each lifestyle category.
  4. Provide a helpful 'additionalNote' explaining the match context (e.g., "Both enjoy gaming and have similar late-night study schedules").
  5. If there are fewer than 3 candidates, process all of them.
  6. Return only the candidates provided in the input. Do NOT invent new people.

  Return the matches in the following JSON format:
  {{outputSchema}}`,
});

const roommateMatchFlow = ai.defineFlow(
  {
    name: 'roommateMatchFlow',
    inputSchema: RoommateMatchInputSchema,
    outputSchema: RoommateMatchOutputSchema,
  },
  async input => {
    // If no candidates, return empty matches
    if (!input.candidates || input.candidates.length === 0) {
        return { matches: [] };
    }
    const {output} = await prompt(input);
    return output!;
  }
);
