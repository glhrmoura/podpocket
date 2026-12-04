'use client';

import { useLayoutEffect } from 'react';
import { ChevronDown } from 'lucide-react';

import { useMeta } from '@/contexts/page-meta-context';
import { useSkipSeconds } from '@/hooks/use-player-settings';
import { SKIP_SECONDS_OPTIONS } from '@/utils/player-settings';
import { cn } from '@/lib/utils';

import { Header } from '@/components/Header';
import { PageHeading } from '@/components/PageHeading';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function SettingsContent() {
  const { setMeta } = useMeta();
  const { skipSeconds, setSkipSeconds } = useSkipSeconds();

  useLayoutEffect(() => {
    setMeta({
      title: 'Configurações',
      icon: 'settings',
      parent: null,
    });
  }, [setMeta]);

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main-sub">
        <PageHeading
          title="Configurações"
          description="Personalize a experiência do PodPocket"
        />

        <section className="max-w-xl rounded-3xl border border-border bg-card p-5 sm:p-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-base font-semibold tracking-tight">
                Avançar / Retroceder
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Defina quantos segundos o player deve pular.
              </p>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`${skipSeconds} segundos ao pular`}
                  className="h-12 w-full justify-between rounded-full border border-border bg-background px-5 font-normal text-foreground hover:bg-muted hover:text-foreground"
                >
                  <span className="truncate">{skipSeconds} segundos</span>
                  <ChevronDown className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                side="bottom"
                collisionPadding={16}
                className="z-[110] w-[var(--radix-dropdown-menu-trigger-width)] p-2"
              >
                {SKIP_SECONDS_OPTIONS.map((option) => {
                  const selected = skipSeconds === option;

                  return (
                    <DropdownMenuItem
                      key={option}
                      onSelect={() => setSkipSeconds(option)}
                      className={cn(
                        'cursor-pointer rounded-xl px-3.5 py-3',
                        selected &&
                          'bg-primary text-primary-foreground focus:bg-primary focus:text-primary-foreground'
                      )}
                    >
                      {option} segundos
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </section>
      </main>
    </div>
  );
}
