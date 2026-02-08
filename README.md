# Student Nest - Relocation Partner

This is a modern Next.js application designed to help students find hostels, mess services, and roommates in new cities.

## Getting Started

1.  **Clone the repository**.
2.  **Install dependencies**: `npm install`
3.  **Set up Environment Variables**: Create a `.env` file and add your `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.
4.  **Run the development server**: `npm run dev`

## Google Maps Troubleshooting

If you see a `ProjectDeniedMapError` or the map doesn't load:

### 1. Enable Required APIs
Ensure the following APIs are **Enabled** in your [Google Cloud Console](https://console.cloud.google.com/apis/library):
- **Maps JavaScript API** (Required for rendering the map)
- **Places API** (Required for searching hostels/messes)

### 2. Check Billing
Google requires a linked billing account for all Maps Platform projects. You can enable it at [https://console.cloud.google.com/project/_/billing/enable](https://console.cloud.google.com/project/_/billing/enable).

### 3. API Key Restrictions
If your API key has restrictions:
- Ensure the current domain (e.g., your Firebase Studio workstation URL) is added to the "Website restrictions".
- Or, temporarily set "API restrictions" to "None" to test if that is the cause.

## Firebase Integration
This project uses Firebase Authentication and Firestore. User profiles are automatically created in the `users` collection upon registration.
