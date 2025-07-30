"use server";

import { getRoommateMatches, RoommateMatchInput } from "@/ai/flows/roommate-match";

export async function findRoommateMatches(input: RoommateMatchInput) {
    // Here you could add extra validation or logic before calling the AI flow
    const matches = await getRoommateMatches(input);
    return matches;
}
