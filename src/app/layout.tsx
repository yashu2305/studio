'use client';

import './globals.css';
import { AppLayout } from '@/components/app-layout';
import { Toaster } from "@/components/ui/toaster"
import { FirebaseClientProvider, initializeFirebase } from '@/firebase';
import { useMemo } from 'react';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Initialize Firebase once on the client side
  const firebaseServices = useMemo(() => initializeFirebase(), []);

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <title>Nest Easy</title>
        <meta name="description" content="Your premium student relocation partner." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider
          firebaseApp={firebaseServices.firebaseApp}
          firestore={firebaseServices.firestore}
          auth={firebaseServices.auth}
        >
          <AppLayout>
            {children}
          </AppLayout>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
