'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';

export type PageIconName =
  | 'home'
  | 'podcast'
  | 'history'
  | 'library'
  | 'watchLater'
  | 'settings';

export interface PageParent {
  label: string;
  href: string;
}

export interface PageMeta {
  title: string | null;
  icon: PageIconName | null;
  parent: PageParent | null;
}

interface PageMetaContextType extends PageMeta {
  setMeta: (meta: Partial<PageMeta>) => void;
  setTitle: (title: string | null) => void;
  resetMeta: () => void;
}

const initialMeta: PageMeta = {
  title: 'Podcasts',
  icon: 'podcast',
  parent: null,
};

const PageMetaContext = createContext<PageMetaContextType | undefined>(undefined);

export function PageMetaProvider({ children }: { children: React.ReactNode }) {
  const [meta, setMetaState] = useState<PageMeta>(initialMeta);

  const setMeta = useCallback((value: Partial<PageMeta>) => {
    setMetaState((prev) => ({
      ...prev,
      ...value,
    }));
  }, []);

  const setTitle = useCallback((title: string | null) => {
    setMetaState((prev) => ({
      ...prev,
      title,
    }));
  }, []);

  const resetMeta = useCallback(() => {
    setMetaState(initialMeta);
  }, []);

  return (
    <PageMetaContext.Provider
      value={{
        ...meta,
        setMeta,
        setTitle,
        resetMeta,
      }}
    >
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
