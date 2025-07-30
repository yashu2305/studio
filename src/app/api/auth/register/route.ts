
import dbConnect from "@/lib/db";
import User, { IUser } from "@/lib/models/User";
import { NextResponse } from "next/server";
import bcryptjs from "bcryptjs";

export async function POST(request: Request) {
    await dbConnect();

    try {
        const { name, email, password, role } = await request.json();

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return NextResponse.json({ error: "User already exists" }, { status: 400 });
        }

        const salt = await bcryptjs.genSalt(10);
        const passwordHash = await bcryptjs.hash(password, salt);

        const newUser = new User({
            name,
            email,
            passwordHash,
            role,
        });

        const savedUser = await newUser.save();

        return NextResponse.json({
            message: "User created successfully",
            success: true,
            user: {
                id: savedUser._id,
                name: savedUser.name,
                email: savedUser.email,
                role: savedUser.role,
            },
        }, { status: 201 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
