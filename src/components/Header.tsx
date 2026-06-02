'use client';

import Link from 'next/link';
import { Search, Headphones, Github, Mail } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
}

export function Header({ searchQuery = '', setSearchQuery }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div
        className="container mx-auto px-4 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ paddingTop: 'calc(1rem + env(safe-area-inset-top))' }}
      >
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center">
            <svg className="h-6 w-6 text-primary mr-2" width="370" height="370" viewBox="0 0 370 370" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M185.125 203.729V351.396" stroke="#29E0A9" strokeWidth="36.9167" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M67.7301 302.666C44.4764 279.441 28.634 249.841 22.2073 217.61C15.7805 185.38 19.0583 151.967 31.6258 121.599C44.1933 91.232 65.4859 65.2747 92.8095 47.0115C120.133 28.7483 152.26 19 185.125 19C217.99 19 250.117 28.7483 277.441 47.0115C304.764 65.2747 326.057 91.232 338.624 121.599C351.192 151.967 354.47 185.38 348.043 217.61C341.616 249.841 325.774 279.441 302.52 302.666" stroke="#29E0A9" strokeWidth="36.9167" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M250.468 250.614C263.351 237.697 272.118 221.252 275.66 203.356C279.203 185.459 277.361 166.914 270.369 150.064C263.377 133.213 251.548 118.813 236.375 108.682C221.203 98.5515 203.369 93.1445 185.125 93.1445C166.881 93.1445 149.047 98.5515 133.875 108.682C118.703 118.813 106.873 133.213 99.881 150.064C92.8889 166.914 91.0476 185.459 94.5897 203.356C98.1319 221.252 106.899 237.697 119.783 250.614" stroke="#29E0A9" strokeWidth="36.9167" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-xl font-bold text-primary">
              PodPocket
            </span>
          </Link>
        </div>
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
          <div className="h-6 w-px bg-border" />
          <Link
            href="https://github.com/glhrmoura"
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <Github className="h-5 w-5" />
            <span className="sr-only">GitHub</span>
          </Link>
          <Link
            href="mailto:mouraggui@gmail.com"
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <Mail className="h-5 w-5" />
            <span className="sr-only">Email</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
