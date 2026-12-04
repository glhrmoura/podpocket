let collator: Intl.Collator | null = null;

export function compareText(a: string, b: string): number {
  if (!collator) collator = new Intl.Collator('pt-BR', { sensitivity: 'base' });
  return collator.compare(a, b);
}
