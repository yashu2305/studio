'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      // In a real development environment, this would trigger a more prominent UI overlay.
      // For now, we throw it so it hits the nearest error boundary or console.
      console.error('Firestore Permission Error:', error.message, error.context);
      // We don't want to crash the app, but we want the error to be visible.
    };

    errorEmitter.on('permission-error', handlePermissionError);
    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, []);

  return null;
}
