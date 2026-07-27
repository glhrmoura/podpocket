import { Github, Mail } from 'lucide-react';

import packageJson from '../../../../package.json';

export function SidebarFooter() {
  return (
    <div
      className="mt-auto border-t border-border/40 px-4 pt-5"
      style={{
        paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
      }}
    >
      <div className="rounded-3xl border border-border/50 bg-muted/30 p-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground/70">
          Desenvolvedor
        </p>
        <p className="mt-2 text-sm font-semibold tracking-tight">
          {packageJson.author.name}
        </p>
        <div className="mt-3 flex flex-col gap-1">
          <a
            href="https://github.com/glhrmoura"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
          >
            <Github className="h-4 w-4 shrink-0" />
            GitHub
          </a>
          <a
            href="mailto:mouraggui@gmail.com"
            className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
          >
            <Mail className="h-4 w-4 shrink-0" />
            <span className="truncate">mouraggui@gmail.com</span>
          </a>
        </div>
      </div>
      <p className="mt-3 px-1 text-[10px] tracking-wide text-muted-foreground/45">
        v{packageJson.version}
      </p>
    </div>
  );
}
