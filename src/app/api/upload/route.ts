
import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary with the specific credentials provided by the user
cloudinary.config({
  cloud_name: 'dj5mmoap6',
  api_key: '448852868396184',
  api_secret: 'rNtFyyCyKd4sUDXIVWmxS_E3Hoo',
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string || 'nestease_general';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Convert file to base64 for server-side processing
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64File = `data:${file.type};base64,${buffer.toString('base64')}`;

    // Upload to Cloudinary with secure parameters
    const result = await cloudinary.uploader.upload(base64File, {
      folder: folder,
      resource_type: 'auto',
    });

    return NextResponse.json({ 
      secure_url: result.secure_url,
      public_id: result.public_id 
    });
  } catch (error: any) {
    console.error('Cloudinary Server Error:', error);
    return NextResponse.json({ error: error.message || 'Upload failed' }, { status: 500 });
  }
}
