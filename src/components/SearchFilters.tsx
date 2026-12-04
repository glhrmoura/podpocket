'use client';

import { useEffect, useState } from 'react';
import { ArrowUpDown, ChevronDown, Tags, type LucideIcon } from 'lucide-react';

import { getCategoryLabel, getCategoryOptions } from '@/utils/category';
import {
  getSearchSortLabel,
  SEARCH_SORT_OPTIONS,
  type SearchSort,
} from '@/utils/search';
import { whenPageSettled } from '@/utils/idle';
import type { SearchFilterMenu } from '@/components/SearchFilterMenu';

import { Button } from '@/components/ui/button';

const ALL_CATEGORIES = '__all__';

type FilterMenuComponent = typeof SearchFilterMenu;

const loadFilterMenu = (): Promise<FilterMenuComponent> =>
  import('@/components/SearchFilterMenu').then(
    (module) => module.SearchFilterMenu
  );

interface SearchFiltersProps {
  category: string;
  sort: SearchSort;
  onCategoryChange: (category: string) => void;
  onSortChange: (sort: SearchSort) => void;
}

const categoryOptions = getCategoryOptions();

export function SearchFilters({
  category,
  sort,
  onCategoryChange,
  onSortChange,
}: SearchFiltersProps) {
  const categoryLabel = category
    ? getCategoryLabel(category) || category
    : 'Todas as categorias';

  return (
    <div className="flex w-full items-center justify-end gap-3 sm:w-auto">
      <FilterSelect
        label="Categoria"
        icon={Tags}
        valueLabel={categoryLabel}
        value={category || ALL_CATEGORIES}
        onValueChange={(value) =>
          onCategoryChange(value === ALL_CATEGORIES ? '' : value)
        }
        options={[
          { value: ALL_CATEGORIES, label: 'Todas as categorias' },
          ...categoryOptions,
        ]}
      />
      <FilterSelect
        label="Ordenação"
        icon={ArrowUpDown}
        valueLabel={getSearchSortLabel(sort)}
        value={sort}
        onValueChange={(value) => onSortChange(value as SearchSort)}
        options={[...SEARCH_SORT_OPTIONS]}
      />
    </div>
  );
}

interface FilterSelectProps {
  label: string;
  icon: LucideIcon;
  value: string;
  valueLabel: string;
  options: readonly { value: string; label: string }[];
  onValueChange: (value: string) => void;
}

function FilterSelect({
  label,
  icon: Icon,
  value,
  valueLabel,
  options,
  onValueChange,
}: FilterSelectProps) {
  const [Menu, setMenu] = useState<FilterMenuComponent | null>(null);
  const [openOnMount, setOpenOnMount] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void whenPageSettled()
      .then(loadFilterMenu)
      .then((component) => {
        if (!cancelled) setMenu(() => component);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const openMenu = () => {
    void loadFilterMenu().then((component) => {
      setOpenOnMount(true);
      setMenu(() => component);
    });
  };

  const trigger = (
    <Button
      type="button"
      variant="ghost"
      aria-label={`${label}: ${valueLabel}`}
      aria-haspopup="menu"
      onClick={Menu ? undefined : openMenu}
      className="h-10 w-full justify-between rounded-xl border border-border bg-muted/60 px-4 font-normal text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{valueLabel}</span>
      </span>
      <ChevronDown className="ml-3 h-4 w-4 shrink-0 opacity-60" />
    </Button>
  );

  return (
    <div className="min-w-0 flex-1 sm:w-56 sm:flex-none">
      {Menu ? (
        <Menu
          value={value}
          options={options}
          defaultOpen={openOnMount}
          onValueChange={onValueChange}
        >
          {trigger}
        </Menu>
      ) : (
        trigger
      )}
    </div>
  );
}
