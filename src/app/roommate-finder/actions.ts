"use server";

import { getRoommateMatches, RoommateMatchInput } from "@/ai/flows/roommate-match";

export async function findRoommateMatches(input: RoommateMatchInput) {
    // This server action now bridges the client UI with the matching flow
    const matches = await getRoommateMatches(input);
    return matches;
}
