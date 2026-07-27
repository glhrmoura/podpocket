import Link from 'next/link';

import { SheetClose } from '@/components/ui/sheet';

import { PodPocketMark } from './PodPocketMark';

interface SidebarBrandProps {
  closeOnNavigate?: boolean;
}

export function SidebarBrand({ closeOnNavigate = false }: SidebarBrandProps) {
  const brand = (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
        <PodPocketMark className="h-5 w-5 text-primary" />
      </span>
      <span className="text-xl font-bold tracking-tight text-primary">
        PodPocket
      </span>
    </Link>
  );

  if (closeOnNavigate) {
    return <SheetClose asChild>{brand}</SheetClose>;
  }

  return brand;
}
