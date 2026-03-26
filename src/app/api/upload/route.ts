import { NextResponse } from 'next/server';

/**
 * Cleanup: Cloudinary integration removed.
 * This route now returns a mock success response to maintain frontend compatibility
 * during the storage-free prototype phase.
 */
export async function POST() {
  return NextResponse.json({ 
    secure_url: "https://placehold.co/600x400?text=Upload+Simulated",
    public_id: "simulated_upload" 
  });
}
