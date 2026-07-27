'use client';

import { useRouter } from 'nextjs-toploader/app';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface BackButtonProps {
  className?: string;
  label?: string;
}

export function BackButton({ className, label = 'Voltar' }: BackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={handleBack}
      aria-label={label}
      className={cn(
        'h-10 gap-2 rounded-2xl border border-border/60 bg-muted/40 px-3.5 text-sm font-medium text-muted-foreground shadow-none',
        'hover:bg-muted hover:text-foreground hover:border-border',
        'transition-colors',
        className
      )}
    >
      <ArrowLeft className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </Button>
  );
}
