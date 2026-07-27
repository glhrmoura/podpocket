'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Player } from '@/components/Player';

export function PlayerPortal() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <Player />,
    document.body
  );
} 