'use client';

import Link from 'next/link';
import { Search, Headphones } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
}

export function Header({ searchQuery = '', setSearchQuery }: HeaderProps) {
  return (
    <header className="bg-background border-b sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Link href="/" className="flex items-center">
          <Headphones className="h-6 w-6 text-primary mr-2" />
          <span className="text-xl font-bold text-primary">
            PodPocket
          </span>
        </Link>
        
        <div className="flex items-center gap-4">
          {setSearchQuery && (
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar episódios..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
