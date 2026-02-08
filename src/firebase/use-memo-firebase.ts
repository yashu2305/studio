
'use client';

import { useMemo, useRef } from 'react';

/**
 * A specialized version of useMemo for Firebase objects (Query, DocumentReference).
 * Firebase SDK objects often don't have stable identity even if they represent 
 * the same logical query. This hook helps stabilize them to avoid infinite loops 
 * in hooks like useCollection or useDoc.
 * 
 * @param factory A function that returns the Firebase object.
 * @param deps Dependency array.
 */
export function useMemoFirebase<T>(factory: () => T, deps: any[]): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(factory, deps);
}
