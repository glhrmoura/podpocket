import { normalizeText } from '@/utils/text';

const CATEGORY_LABELS: Record<string, string> = {
  Arts: 'Artes',
  'Audio book': 'Audiolivro',
  Business: 'Negócios',
  Comedy: 'Comédia',
  Education: 'Educação',
  Fiction: 'Ficção',
  Government: 'Governo',
  'Health & Fitness': 'Saúde e Fitness',
  History: 'História',
  'Kids & Family': 'Infantil e Família',
  Leisure: 'Lazer',
  Music: 'Música',
  News: 'Notícias',
  'Religion & Spirituality': 'Religião e Espiritualidade',
  Science: 'Ciência',
  'Society & Culture': 'Sociedade e Cultura',
  Sports: 'Esportes',
  'TV & Film': 'TV e Cinema',
  Technology: 'Tecnologia',
  'True Crime': 'True Crime',
};

export function getCategoryLabel(category: string): string {
  if (!category) return '';
  return CATEGORY_LABELS[category] || category;
}

export function getCategoryOptions() {
  return Object.entries(CATEGORY_LABELS)
    .map(([value, label]) => ({ value, label }))
    .map((option) => ({ option, key: normalizeText(option.label) }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .map(({ option }) => option);
}
