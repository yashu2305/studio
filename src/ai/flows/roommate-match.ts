'use server';

/**
 * @fileOverview A roommate matching AI agent.
 *
 * - getRoommateMatches - A function that handles the roommate matching process.
 * - RoommateMatchInput - The input type for the getRoommateMatches function.
 * - RoommateMatchOutput - The return type for the getRoommateMatches function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RoommateMatchInputSchema = z.object({
  questionnaire: z
    .object({
      cleanliness: z
        .string()
        .describe(
          'How important is cleanliness to you? (e.g., Very important, Somewhat important, Not important)'
        ),
      noiseLevel: z
        .string()
        .describe(
          'What is your preferred noise level? (e.g., Quiet, Moderate, Social)'
        ),
      studyHabits: z
        .string()
        .describe(
          'What are your study habits? (e.g., Regular study schedule, Study as needed, Prefer to study in groups)'
        ),
      interests: z
        .string()
        .describe(
          'List your interests and hobbies. (e.g., Hiking, Reading, Gaming)'
        ),
      sleepSchedule: z
        .string()
        .describe(
          'What is your typical sleep schedule? (e.g., Early bird, Night owl, Flexible)'
        ),
      college: z
        .string()
        .describe('The college the user is attending. (e.g., VNIT, Raisoni)'),
    })
    .describe('Answers to the personality questionnaire.'),
});
export type RoommateMatchInput = z.infer<typeof RoommateMatchInputSchema>;

const RoommateProfileSchema = z.object({
  name: z.string().describe('The name of the potential roommate.'),
  college: z.string().optional().describe("The potential roommate's college."),
  cleanlinessCompatibility: z
    .string()
    .describe(
      'How compatible the roommate is in terms of cleanliness. (e.g., High, Medium, Low)'
    ),
  noiseLevelCompatibility: z
    .string()
    .describe(
      'How compatible the roommate is in terms of noise level. (e.g., High, Medium, Low)'
    ),
  studyHabitsCompatibility: z
    .string()
    .describe(
      'How compatible the roommate is in terms of study habits. (e.g., High, Medium, Low)'
    ),
  interestsCompatibility: z
    .string()
    .describe(
      'How compatible the roommate is in terms of interests. (e.g., High, Medium, Low)'
    ),
  sleepScheduleCompatibility: z
    .string()
    .describe(
      'How compatible the roommate is in terms of sleep schedule. (e.g., High, Medium, Low)'
    ),
  additionalNotes: z
    .string()
    .describe('Any additional notes about the potential roommate.'),
});

const RoommateMatchOutputSchema = z.object({
  matches: z.array(RoommateProfileSchema).describe('Potential roommate matches.'),
});
export type RoommateMatchOutput = z.infer<typeof RoommateMatchOutputSchema>;

export async function getRoommateMatches(input: RoommateMatchInput): Promise<RoommateMatchOutput> {
  return roommateMatchFlow(input);
}

const prompt = ai.definePrompt({
  name: 'roommateMatchPrompt',
  input: {schema: RoommateMatchInputSchema},
  output: {schema: RoommateMatchOutputSchema},
  prompt: `You are an AI roommate matching service.

  Based on the following questionnaire answers, suggest potential roommates. Prioritize matches from the same college.
  Create 3 fictional student profiles. For students from "Jhulelal Institute of Technology, Lonara", create names like "Priya Sharma" or "Rohan Patel".

  Questionnaire Answers:
  Cleanliness: {{{questionnaire.cleanliness}}}
  Noise Level: {{{questionnaire.noiseLevel}}}
  Study Habits: {{{questionnaire.studyHabits}}}
  Interests: {{{questionnaire.interests}}}
  Sleep Schedule: {{{questionnaire.sleepSchedule}}}
  College: {{{questionnaire.college}}}

  Return roommate matches in the following JSON format:
  {{outputSchema}}`,
});

const roommateMatchFlow = ai.defineFlow(
  {
    name: 'roommateMatchFlow',
    inputSchema: RoommateMatchInputSchema,
    outputSchema: RoommateMatchOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
