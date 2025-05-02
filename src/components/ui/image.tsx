'use client';

import { useState, memo } from 'react';

import Image from 'next/image';
import { Headphones } from 'lucide-react';

import { cn } from '@/lib/utils';

interface ImageProps extends React.ComponentProps<typeof Image> {
  fallbackClassName?: string;
  fallbackSize?: number;
}

export const ImageWithFallback = memo(function ImageWithFallback({ 
  src, 
  alt, 
  className,
  fallbackClassName,
  fallbackSize = 24,
  ...props 
}: ImageProps) {
  const [imageError, setImageError] = useState(false);

  if (imageError) {
    return (
      <div className={cn(
        'w-full h-full bg-muted flex items-center justify-center rounded-md',
        fallbackClassName
      )}>
        <Headphones className={cn(
          'text-muted-foreground',
          `h-${fallbackSize} w-${fallbackSize}`
        )} />
      </div>
    );
  }

  if (!props.fill && !props.width && !props.height) {
    props.width = 100;
    props.height = 100;
  }

  return (
    <Image
      src={src}
      alt={alt}
      className={className}
      onError={() => setImageError(true)}
      {...props}
    />
  );
});