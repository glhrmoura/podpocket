import { SidebarBrand } from './SidebarBrand';
import { SidebarFooter } from './SidebarFooter';
import { SidebarNav } from './SidebarNav';

interface SidebarPanelProps {
  closeOnNavigate?: boolean;
  showClosePadding?: boolean;
}

export function SidebarPanel({
  closeOnNavigate = false,
  showClosePadding = false,
}: SidebarPanelProps) {
  return (
    <div className="relative flex h-full flex-col">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden
        style={{
          background:
            'radial-gradient(ellipse 70% 40% at 0% 0%, hsl(var(--primary) / 0.1), transparent 55%)',
        }}
      />
      <div
        className="border-b border-border/40 px-6 pb-5"
        style={{
          paddingTop: 'calc(1.5rem + env(safe-area-inset-top))',
          paddingRight: showClosePadding
            ? 'calc(3.5rem + env(safe-area-inset-right))'
            : undefined,
        }}
      >
        <SidebarBrand closeOnNavigate={closeOnNavigate} />
      </div>
      <SidebarNav closeOnNavigate={closeOnNavigate} />
      <SidebarFooter />
    </div>
  );
}
