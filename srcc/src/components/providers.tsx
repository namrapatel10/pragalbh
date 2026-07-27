'use client';

import React from 'react';
import { AuthProvider } from '@/lib/auth-context';
import { ProtectedRoute } from '@/components/auth/protected-route';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ProtectedRoute>{children}</ProtectedRoute>
    </AuthProvider>
  );
}
