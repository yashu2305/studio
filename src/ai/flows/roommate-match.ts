'use server';

/**
 * @fileOverview A robust roommate matching AI agent with high-performance college-prioritization fallback.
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
}).passthrough();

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
  candidates: z.array(CandidateProfileSchema).describe('Community members available for matching.'),
});
export type RoommateMatchInput = z.infer<typeof RoommateMatchInputSchema>;

const MatchResultSchema = z.object({
  uid: z.string().describe('The unique ID of the matched user.'),
  name: z.string().describe('The FULL NAME of the student.'),
  college: z.string().optional().describe('The college name.'),
  cleanlinessCompatibility: z.string().describe('High, Medium, or Low'),
  noiseLevelCompatibility: z.string().describe('High, Medium, or Low'),
  studyHabitsCompatibility: z.string().describe('High, Medium, or Low'),
  interestsCompatibility: z.string().describe('High, Medium, or Low'),
  sleepScheduleCompatibility: z.string().describe('High, Medium, or Low'),
  overallScore: z.number().describe('A score from 0-100.'),
  additionalNotes: z.string().describe('Why this student is a good match.'),
});

const RoommateMatchOutputSchema = z.object({
  matches: z.array(MatchResultSchema).describe('Ranked matches from the provided candidates.'),
});
export type RoommateMatchOutput = z.infer<typeof RoommateMatchOutputSchema>;

/**
 * Fallback algorithm if the AI is overloaded.
 * Prioritizes college match first, then lifestyle alignment.
 */
function calculateFallbackMatches(input: RoommateMatchInput): RoommateMatchOutput {
    const matches = input.candidates.map(candidate => {
        let score = 40; // Base score
        
        // 1. College Prioritization
        const userCollege = input.userPreferences.college.toLowerCase();
        const candidateCollege = candidate.college?.toLowerCase() || "";
        const collegeMatch = candidateCollege.includes(userCollege) || userCollege.includes(candidateCollege);
        
        if (collegeMatch) score += 40;

        // 2. Lifestyle Alignment (Basic)
        const categories = ['cleanliness', 'noiseLevel', 'studyHabits', 'sleepSchedule'] as const;
        categories.forEach(cat => {
            if (candidate.preferences[cat] === input.userPreferences[cat]) score += 5;
        });

        // 3. Interest Matching
        if (candidate.preferences.interests.toLowerCase().includes(input.userPreferences.interests.toLowerCase())) score += 5;

        const cappedScore = Math.min(99, score);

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
                ? `Strong alignment! Both attend ${candidate.college} and share similar campus values.`
                : `Compatible lifestyle found through community matching.`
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
  prompt: `You are an AI roommate matching engine for students in Nagpur.
  
  User Profile:
  - College: {{{userPreferences.college}}}
  - Lifestyle: [Clean: {{{userPreferences.cleanliness}}}, Noise: {{{userPreferences.noiseLevel}}}, Study: {{{userPreferences.studyHabits}}}, Sleep: {{{userPreferences.sleepSchedule}}}]
  - Interests: {{{userPreferences.interests}}}

  Available Candidates from Community:
  {{#each candidates}}
  - Student: {{{name}}} (ID: {{{uid}}})
    College: {{{college}}}
    Lifestyle: [Clean: {{{preferences.cleanliness}}}, Noise: {{{preferences.noiseLevel}}}, Study: {{{preferences.studyHabits}}}, Sleep: {{{preferences.sleepSchedule}}}]
    Interests: {{{preferences.interests}}}
  {{/each}}

  CRITICAL INSTRUCTIONS:
  1. Return exactly the matches from the list provided above.
  2. YOU MUST INCLUDE THE EXACT 'name' AND 'uid' FOR EVERY MATCH.
  3. PRIORITIZE candidates from the SAME COLLEGE ({{{userPreferences.college}}}).
  4. Calculate compatibility (High/Medium/Low) for every category based on alignment.
  5. provide a helpful 'additionalNote' explaining why the match is good.
  6. If no candidates are provided, return an empty array of matches.

  Output valid JSON matching the schema precisely.`,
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
            // Ensure names are present
            const validatedMatches = output.matches.filter(m => m.name && m.name.length > 0);
            if (validatedMatches.length > 0) return { matches: validatedMatches };
        }
        return calculateFallbackMatches(input);
    } catch (error) {
        console.warn("AI Matching Engine Delay - Using Heuristic Fallback", error);
        return calculateFallbackMatches(input);
    }
  }
);
