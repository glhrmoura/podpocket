'use client';

import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ArrowUpDown, LayoutGrid } from 'lucide-react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import { normalizeText } from '@/utils/text';
import { useMeta } from '@/contexts/PageMetaContext';

import { Header } from '@/components/Header';
import { PodcastCard } from '@/components/PodcastCard';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ITEMS_PER_PAGE = 24;

type SortOption = 'default' | 'name-asc' | 'name-desc' | 'category-asc';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'default', label: 'Padrão' },
  { value: 'name-asc', label: 'Nome (A-Z)' },
  { value: 'name-desc', label: 'Nome (Z-A)' },
  { value: 'category-asc', label: 'Categoria (A-Z)' },
];

interface ContentProps {
  podcasts: PodcastCatalogItem[];
}

function compareText(a: string, b: string) {
  return a.localeCompare(b, 'pt-BR', { sensitivity: 'base' });
}

export function Content({ podcasts }: ContentProps) {
  const { setMeta } = useMeta();
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [page, setPage] = useState(1);

  useLayoutEffect(() => {
    setMeta({
      title: 'Podcasts',
      icon: 'podcast',
      parent: null,
    });
  }, [setMeta]);

  const categories = useMemo(() => {
    const values = new Set(
      podcasts.map((podcast) => podcast.category).filter(Boolean)
    );
    return Array.from(values).sort((a, b) =>
      compareText(getCategoryLabel(a), getCategoryLabel(b))
    );
  }, [podcasts]);

  const filteredPodcasts = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery);

    let result = podcasts.filter((podcast) => {
      if (category !== 'all' && podcast.category !== category) {
        return false;
      }

      if (!normalizedQuery) return true;

      const normalizedName = normalizeText(podcast.name);
      const normalizedAuthor = normalizeText(podcast.author);
      const normalizedDescription = normalizeText(podcast.description);
      const normalizedCategory = normalizeText(
        getCategoryLabel(podcast.category) || podcast.category
      );

      return (
        normalizedName.includes(normalizedQuery) ||
        normalizedAuthor.includes(normalizedQuery) ||
        normalizedDescription.includes(normalizedQuery) ||
        normalizedCategory.includes(normalizedQuery)
      );
    });

    if (sortBy === 'name-asc') {
      result = [...result].sort((a, b) => compareText(a.name, b.name));
    } else if (sortBy === 'name-desc') {
      result = [...result].sort((a, b) => compareText(b.name, a.name));
    } else if (sortBy === 'category-asc') {
      result = [...result].sort((a, b) => {
        const byCategory = compareText(
          getCategoryLabel(a.category),
          getCategoryLabel(b.category)
        );
        return byCategory !== 0 ? byCategory : compareText(a.name, b.name);
      });
    }

    return result;
  }, [podcasts, searchQuery, category, sortBy]);

  const visiblePodcasts = useMemo(() => {
    return filteredPodcasts.slice(0, page * ITEMS_PER_PAGE);
  }, [filteredPodcasts, page]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.innerHeight + window.scrollY;
      const documentHeight = document.documentElement.scrollHeight;

      if (documentHeight - scrollPosition < 200) {
        if (visiblePodcasts.length < filteredPodcasts.length) {
          setPage((prev) => prev + 1);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [visiblePodcasts.length, filteredPodcasts.length]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, category, sortBy]);

  return (
    <div className="page-shell">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchPlaceholder="Buscar podcasts..."
      />
      <main className="page-main">
        <div className="page-heading">
          <p className="text-sm font-medium text-primary mb-3">
            {filteredPodcasts.length} podcast
            {filteredPodcasts.length === 1 ? '' : 's'}
          </p>
          <h1 className="page-heading-title">Escolha um podcast</h1>
          <p className="page-heading-description">
            Explore feeds e continue ouvindo no PodPocket
          </p>
        </div>

        <div className="mb-8 ml-auto grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger aria-label="Categoria" className="relative pl-11">
              <LayoutGrid className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {categories.map((value) => (
                <SelectItem key={value} value={value}>
                  {getCategoryLabel(value)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={sortBy}
            onValueChange={(value) => setSortBy(value as SortOption)}
          >
            <SelectTrigger aria-label="Ordenar" className="relative pl-11">
              <ArrowUpDown className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <SelectValue placeholder="Padrão" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filteredPodcasts.length === 0 ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Nenhum podcast encontrado</h2>
            <p className="page-empty-description">
              Tente uma busca ou filtro diferente.
            </p>
          </div>
        ) : (
          <div className="catalog-grid">
            {visiblePodcasts.map((podcast, index) => (
              <PodcastCard
                key={podcast.id}
                podcast={podcast}
                priority={index < 8}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
