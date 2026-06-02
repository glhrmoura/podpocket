'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';

interface PageMetaContextType {
  title: string | null;
  setTitle: (title: string | null) => void;
  resetMeta: () => void;
}

const PageMetaContext = createContext<PageMetaContextType | undefined>(undefined);

export function PageMetaProvider({ children }: { children: React.ReactNode }) {
  const [title, setTitleState] = useState<string | null>(null);

  const setTitle = useCallback((value: string | null) => {
    setTitleState(value);
  }, []);

  const resetMeta = useCallback(() => {
    setTitleState(null);
  }, []);

  return (
    <PageMetaContext.Provider value={{ title, setTitle, resetMeta }}>
      {children}
    </PageMetaContext.Provider>
  );
}

export function useMeta() {
  const context = useContext(PageMetaContext);
  if (context === undefined) {
    throw new Error('useMeta must be used within a PageMetaProvider');
  }
  return context;
}
