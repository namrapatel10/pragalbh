'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SettingsPage from '../settings/page';

export default function CompaniesPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/settings');
  }, [router]);

  return <SettingsPage />;
}
