'use client';

import { cn } from '@/lib/utils';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface SearchFilterMenuProps {
  value: string;
  options: readonly { value: string; label: string }[];
  defaultOpen?: boolean;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
}

export function SearchFilterMenu({
  value,
  options,
  defaultOpen = false,
  onValueChange,
  children,
}: SearchFilterMenuProps) {
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-h-72 min-w-[14rem] w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto p-2"
      >
        {options.map((option) => {
          const isSelected = option.value === value;

          return (
            <DropdownMenuItem
              key={option.value}
              onSelect={() => onValueChange(option.value)}
              className={cn(
                'cursor-pointer rounded-lg px-3.5 py-3',
                isSelected &&
                  'bg-primary text-primary-foreground focus:bg-primary focus:text-primary-foreground'
              )}
            >
              {option.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
