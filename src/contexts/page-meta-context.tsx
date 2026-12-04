'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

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

type SetMeta = (meta: Partial<PageMeta>) => void;

const PageMetaContext = createContext<PageMetaContextType | undefined>(undefined);
const SetPageMetaContext = createContext<SetMeta | undefined>(undefined);

export function PageMetaProvider({ children }: { children: React.ReactNode }) {
  const [meta, setMetaState] = useState<PageMeta>(initialMeta);

  const setMeta = useCallback((value: Partial<PageMeta>) => {
    setMetaState((prev) => {
      const next = { ...prev, ...value };
      const unchanged =
        next.title === prev.title &&
        next.icon === prev.icon &&
        next.parent?.href === prev.parent?.href &&
        next.parent?.label === prev.parent?.label;

      return unchanged ? prev : next;
    });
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

  const value = useMemo(
    () => ({ ...meta, setMeta, setTitle, resetMeta }),
    [meta, setMeta, setTitle, resetMeta]
  );

  return (
    <SetPageMetaContext.Provider value={setMeta}>
      <PageMetaContext.Provider value={value}>{children}</PageMetaContext.Provider>
    </SetPageMetaContext.Provider>
  );
}

export function useMeta() {
  const context = useContext(PageMetaContext);
  if (context === undefined) {
    throw new Error('useMeta must be used within a PageMetaProvider');
  }
  return context;
}

export function useSetMeta() {
  const setMeta = useContext(SetPageMetaContext);
  if (setMeta === undefined) {
    throw new Error('useSetMeta must be used within a PageMetaProvider');
  }
  return setMeta;
}
