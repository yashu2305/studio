'use server';

/**
 * @fileOverview A robust roommate matching AI agent with programmatic fallback.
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
}).passthrough(); // Allow extra fields to prevent validation crashes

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

/**
 * Fallback algorithm if the AI is overloaded or fails.
 * Calculates basic compatibility based on string matching and college.
 */
function calculateFallbackMatches(input: RoommateMatchInput): RoommateMatchOutput {
    const matches = input.candidates.map(candidate => {
        let score = 50; // Base score
        
        // College Match (Highest priority)
        const collegeMatch = candidate.college?.toLowerCase() === input.userPreferences.college.toLowerCase();
        if (collegeMatch) score += 30;

        // Lifestyle Match (Basic string checking)
        const categories = ['cleanliness', 'noiseLevel', 'studyHabits', 'sleepSchedule'] as const;
        categories.forEach(cat => {
            if (candidate.preferences[cat] === input.userPreferences[cat]) score += 5;
        });

        const cappedScore = Math.min(98, score); // Max 98 for fallback matches

        return {
            uid: candidate.uid,
            name: candidate.name,
            college: candidate.college,
            cleanlinessCompatibility: candidate.preferences.cleanliness === input.userPreferences.cleanliness ? "High" : "Medium",
            noiseLevelCompatibility: candidate.preferences.noiseLevel === input.userPreferences.noiseLevel ? "High" : "Medium",
            studyHabitsCompatibility: candidate.preferences.studyHabits === input.userPreferences.studyHabits ? "High" : "Medium",
            interestsCompatibility: "Medium",
            sleepScheduleCompatibility: candidate.preferences.sleepSchedule === input.userPreferences.sleepSchedule ? "High" : "Medium",
            overallScore: cappedScore,
            additionalNotes: collegeMatch 
                ? `Strong match! Both of you attend ${candidate.college} and have similar lifestyle values.`
                : `Great match based on lifestyle alignment and shared interests.`
        };
    });

    return { 
        matches: matches.sort((a, b) => b.overallScore - a.overallScore).slice(0, 3) 
    };
}

export async function getRoommateMatches(input: RoommateMatchInput): Promise<RoommateMatchOutput> {
  return roommateMatchFlow(input);
}

const prompt = ai.definePrompt({
  name: 'roommateMatchPrompt',
  input: {schema: RoommateMatchInputSchema},
  output: {schema: RoommateMatchOutputSchema},
  prompt: `You are a high-performance AI roommate matching engine. 
  
  Target User Profile:
  - College: {{{userPreferences.college}}}
  - Cleanliness: {{{userPreferences.cleanliness}}}
  - Noise: {{{userPreferences.noiseLevel}}}
  - Study: {{{userPreferences.studyHabits}}}
  - Sleep: {{{userPreferences.sleepSchedule}}}

  Available Candidates:
  {{#each candidates}}
  - Candidate: {{{name}}} (UID: {{{uid}}})
    College: {{{college}}}
    Lifestyle: [Clean: {{{preferences.cleanliness}}}, Noise: {{{preferences.noiseLevel}}}, Study: {{{preferences.studyHabits}}}, Sleep: {{{preferences.sleepSchedule}}}]
  {{/each}}

  Instructions:
  1. Return up to 3 best matches.
  2. Prioritize candidates from {{{userPreferences.college}}}.
  3. Calculate compatibility (High/Medium/Low) and an overallScore (0-100).
  4. provide a creative 'additionalNote' for why they match.

  Return strictly valid JSON.`,
});

const roommateMatchFlow = ai.defineFlow(
  {
    name: 'roommateMatchFlow',
    inputSchema: RoommateMatchInputSchema,
    outputSchema: RoommateMatchOutputSchema,
  },
  async input => {
    if (!input.candidates || input.candidates.length === 0) {
        return { matches: [] };
    }
    
    try {
        const {output} = await prompt(input);
        if (output && output.matches && output.matches.length > 0) {
            return output;
        }
        // If AI returns empty or invalid, use fallback
        return calculateFallbackMatches(input);
    } catch (error) {
        console.warn("AI Engine Overloaded - Using Heuristic Matcher Fallback", error);
        // Guaranteed return even if AI fails completely
        return calculateFallbackMatches(input);
    }
  }
);
