'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export function initializeFirebase() {
  let app: FirebaseApp;
  
  if (!getApps().length) {
    try {
      if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_FIREBASE_CONFIG) {
         app = initializeApp();
      } else {
         app = initializeApp(firebaseConfig);
      }
    } catch (e) {
      console.warn('Firebase initialization warning:', e);
      app = initializeApp(firebaseConfig);
    }
  } else {
    app = getApp();
  }

  return {
    firebaseApp: app,
    auth: getAuth(app),
    firestore: getFirestore(app),
    // Explicitly pass the bucket name to avoid "no default bucket" errors
    storage: getStorage(app, firebaseConfig.storageBucket)
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
