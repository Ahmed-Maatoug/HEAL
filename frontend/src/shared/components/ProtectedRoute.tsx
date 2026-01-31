'use client';

import { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useGetCurrentUserQuery } from '@/api/authApi';
import LoadingSpinner from './LoadingSpinner';

interface ProtectedRouteProps {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const { data: user, isLoading, error } = useGetCurrentUserQuery();

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !user) {
    router.push('/login');
    return null;
  }

  return <>{children}</>;
}
