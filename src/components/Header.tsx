'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Search } from 'lucide-react';

import { useMeta } from '@/contexts/PageMetaContext';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle';
import { MobileSidebar } from '@/components/AppSidebar';

interface HeaderProps {
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
  searchPlaceholder?: string;
}

export function Header({
  searchQuery = '',
  setSearchQuery,
  searchPlaceholder = 'Buscar episódios...',
}: HeaderProps) {
  const router = useRouter();
  const { title } = useMeta();
  const isSubpage = Boolean(title);
  const hasSearch = Boolean(setSearchQuery);

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  const searchField = (
    <div className="relative w-full md:w-80">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder={searchPlaceholder}
        className="pl-10 h-10 rounded-2xl border-border/60 bg-muted/40 focus-visible:bg-background transition-colors"
        value={searchQuery}
        onChange={(e) => setSearchQuery?.(e.target.value)}
      />
    </div>
  );

  return (
    <header className="app-header">
      <div
        className="container mx-auto px-4 pb-4"
        style={{ paddingTop: 'calc(1rem + env(safe-area-inset-top))' }}
      >
        {isSubpage && (
          <div className="md:hidden flex flex-col gap-4 w-full">
            <div className="grid grid-cols-[2.5rem_1fr_auto] items-center w-full gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                aria-label="Voltar"
                className="shrink-0"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-lg font-semibold text-center truncate px-2">{title}</h1>
              <div className="flex items-center gap-1 shrink-0">
                <ThemeToggle />
                <MobileSidebar />
              </div>
            </div>
            {hasSearch && searchField}
          </div>
        )}
        <div
          className={cn(
            'flex flex-col md:flex-row md:items-center justify-between gap-4 w-full',
            isSubpage && 'hidden md:flex'
          )}
        >
          <div className="flex items-center justify-between gap-4 w-full md:w-auto">
            <div className="md:hidden">
              <span className="text-xl font-bold text-primary">PodPocket</span>
            </div>
            <div className="flex items-center gap-1 md:hidden">
              <ThemeToggle />
              <MobileSidebar />
            </div>
          </div>
          <div
            className={cn(
              'items-center gap-4 w-full md:w-auto md:ml-auto',
              hasSearch ? 'flex' : 'hidden md:flex'
            )}
          >
            {hasSearch && searchField}
            <div className="hidden md:flex items-center gap-1">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
