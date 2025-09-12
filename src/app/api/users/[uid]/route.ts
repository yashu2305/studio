
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/lib/models/User';

export async function GET(request: Request, { params }: { params: { uid: string } }) {
  try {
    await dbConnect();
    const { uid } = params;

    if (!uid) {
      return NextResponse.json({ message: 'User UID is required' }, { status: 400 });
    }

    const user = await User.findOne({ firebaseUid: uid });

    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(user, { status: 200 });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
