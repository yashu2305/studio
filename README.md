
# Student Nest - Premium Student Relocation

Student Nest is a modern relocation platform designed to help students find hostels, tiffin services, and compatible roommates in new cities like Nagpur.

## 🚀 Deployment Guide (Vercel)

To deploy this project on Vercel, follow these steps:

### 1. Environment Variables
Add the following keys in your Vercel Project Settings (**Settings > Environment Variables**):

#### Firebase Configuration
*   `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
*   `NEXT_PUBLIC_FIREBASE_APP_ID`
*   `NEXT_PUBLIC_FIREBASE_API_KEY`
*   `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
*   `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`

#### Generative AI (Genkit)
*   `GOOGLE_GENAI_API_KEY`: Your Google AI Studio API key for roommate matching and smart suggestions.

#### Payments (Razorpay)
*   `RAZORPAY_KEY_ID`: Your public Razorpay key.
*   `RAZORPAY_KEY_SECRET`: Your secret Razorpay key (Keep this server-side only).

#### Database (MongoDB)
*   `MONGODB_URI`: Connection string for storing bookings and financial records.

### 2. Build Commands
Vercel will automatically detect the Next.js project. Use the default settings:
*   **Framework Preset:** Next.js
*   **Build Command:** `next build`
*   **Output Directory:** `.next`

---

## 🛠 Local Development

1.  **Clone the repository**.
2.  **Install dependencies**: `npm install`
3.  **Run the development server**: `npm run dev`
4.  **Run Genkit (AI Debugging)**: `npm run genkit:dev`

## 📦 Tech Stack
*   **Frontend**: Next.js 15 (App Router), React, Tailwind CSS, ShadCN UI.
*   **Backend**: Firebase (Auth, Firestore), Next.js Server Actions.
*   **AI**: Genkit with Gemini 2.0 Flash.
*   **Database**: MongoDB (Mongoose) for transactional data.
*   **Payments**: Razorpay Integration.

## 📄 License
This project is for educational and prototyping purposes within Firebase Studio.
