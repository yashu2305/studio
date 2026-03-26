import { NextResponse } from 'next/server';

/**
 * REST API placeholder for property metadata sync.
 * Direct media uploads are now handled client-side via Unsigned Cloudinary API
 * to bypass server-side secret requirements.
 */
export async function POST(request: Request) {
  return NextResponse.json({ 
    message: 'Media sync active. Use client-side direct streaming for primary uploads.' 
  });
}
