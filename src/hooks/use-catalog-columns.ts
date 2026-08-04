'use client';

import { useEffect, useState } from 'react';

export function useCatalogColumns() {
  const [columns, setColumns] = useState(2);

  useEffect(() => {
    const mqLg = window.matchMedia('(min-width: 1024px)');
    const mqXl = window.matchMedia('(min-width: 1280px)');

    const update = () => {
      if (mqXl.matches) {
        setColumns(4);
        return;
      }

      if (mqLg.matches) {
        setColumns(3);
        return;
      }

      setColumns(2);
    };

    update();
    mqLg.addEventListener('change', update);
    mqXl.addEventListener('change', update);

    return () => {
      mqLg.removeEventListener('change', update);
      mqXl.removeEventListener('change', update);
    };
  }, []);

  return columns;
}
