
# Student Nest - Premium Student Relocation

Student Nest is a modern relocation platform designed to help students find hostels, tiffin services, and compatible roommates in new cities like Nagpur.

## 🚀 Step-by-Step Deployment Guide (Vercel)

Follow these exact steps to take your project from Firebase Studio to production on Vercel.

### 1. Prepare your Repository
1.  Create a new repository on [GitHub](https://github.com).
2.  Initialize git in your local project folder (if not already done).
3.  Push your code to the GitHub repository:
    ```bash
    git remote add origin <your-repo-url>
    git branch -M main
    git add .
    git commit -m "Initial commit"
    git push -u origin main
    ```

### 2. Connect to Vercel
1.  Log in to [Vercel](https://vercel.com).
2.  Click **"Add New"** > **"Project"**.
3.  Import the repository you just created.

### 3. Configure Environment Variables (CRITICAL)
Before clicking "Deploy", expand the **Environment Variables** section and add the following keys. You can find these values in your project configuration or local `.env` file:

#### Firebase Configuration
*   `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: Found in `src/firebase/config.ts`.
*   `NEXT_PUBLIC_FIREBASE_APP_ID`: Found in `src/firebase/config.ts`.
*   `NEXT_PUBLIC_FIREBASE_API_KEY`: Found in `src/firebase/config.ts`.
*   `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`: Found in `src/firebase/config.ts`.
*   `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`: Found in `src/firebase/config.ts`.

#### Generative AI (Genkit)
*   `GOOGLE_GENAI_API_KEY`: Your API key from Google AI Studio (needed for Roommate Matching).

#### Payments (Razorpay)
*   `NEXT_PUBLIC_RAZORPAY_KEY_ID`: Your public Razorpay Test/Live key.
*   `RAZORPAY_KEY_SECRET`: Your secret Razorpay key.

#### Database (MongoDB)
*   `MONGODB_URI`: Your MongoDB connection string (e.g., from MongoDB Atlas).

### 4. Build and Deploy
1.  Keep the default build settings (Framework Preset: Next.js).
2.  Click **"Deploy"**.
3.  Once finished, Vercel will provide a production URL (e.g., `student-nest.vercel.app`).

### 5. Final Step: Authorize Production Domain
For Authentication (like Google Sign-in) to work, you **must** authorize your new domain:
1.  Go to the [Firebase Console](https://console.firebase.google.com).
2.  Select your project.
3.  Navigate to **Build** > **Authentication** > **Settings** > **Authorized Domains**.
4.  Click **"Add Domain"** and paste your Vercel URL (e.g., `student-nest.vercel.app`).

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
