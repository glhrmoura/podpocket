'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { menuItems } from '@/components/AppSidebar/utils/menu-items';
import { whenPageSettled } from '@/utils/idle';

export function IdlePrefetch() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    void whenPageSettled().then(() => {
      if (cancelled) return;
      for (const { href } of menuItems) router.prefetch(href);
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return null;
}
