import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface PageHeadingProps {
  title: string;
  description?: string;
  eyebrow?: string;
  className?: string;
  children?: ReactNode;
}

export function PageHeading({
  title,
  description,
  eyebrow,
  className,
  children,
}: PageHeadingProps) {
  return (
    <div className={cn('page-heading', className)}>
      {eyebrow ? (
        <p className="mb-3 text-sm font-medium text-primary">{eyebrow}</p>
      ) : null}
      <h1 className="page-heading-title">{title}</h1>
      {description ? (
        <p className="page-heading-description">{description}</p>
      ) : null}
      {children}
    </div>
  );
}
