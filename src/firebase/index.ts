
'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  if (!getApps().length) {
    let firebaseApp;
    try {
      // In development or if env vars are missing, initializeApp() without args might fail or return an incomplete app.
      // We always fall back to the config object if we're not explicitly in a production hosting environment.
      if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_FIREBASE_CONFIG) {
         firebaseApp = initializeApp();
      } else {
         firebaseApp = initializeApp(firebaseConfig);
      }
    } catch (e) {
      console.warn('Automatic initialization failed. Falling back to explicit config.', e);
      firebaseApp = initializeApp(firebaseConfig);
    }

    return getSdks(firebaseApp);
  }

  return getSdks(getApp());
}

export function getSdks(firebaseApp: FirebaseApp) {
  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: getFirestore(firebaseApp),
    storage: getStorage(firebaseApp)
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
