'use client';

import { Volume2, VolumeX, Maximize2, ChevronDown, ChevronUp, X } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface PlayerActionsProps {
  isMuted: boolean;
  isMinimized: boolean;
  onVolumeClick: () => void;
  onMaximize: () => void;
  onMinimize: () => void;
  onClose: () => void;
}

export function PlayerActions({
  isMuted,
  isMinimized,
  onVolumeClick,
  onMaximize,
  onMinimize,
  onClose,
}: PlayerActionsProps) {
  const VolumeIcon = isMuted ? VolumeX : Volume2;

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={onVolumeClick}
        className="text-primary-foreground hover:text-foreground p-2 min-w-[40px] min-h-[40px]"
      >
        <VolumeIcon className="!h-6 !w-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onMaximize}
        className="text-primary-foreground hover:text-foreground p-2 min-w-[40px] min-h-[40px]"
      >
        <Maximize2 className="!h-6 !w-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onMinimize}
        className="text-primary-foreground hover:text-foreground p-2 min-w-[40px] min-h-[40px]"
      >
        {isMinimized ? (
          <ChevronUp className="!h-6 !w-6" />
        ) : (
          <ChevronDown className="!h-6 !w-6" />
        )}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onClose}
        className="text-primary-foreground hover:text-foreground p-2 min-w-[40px] min-h-[40px]"
      >
        <X className="!h-6 !w-6" />
      </Button>
    </div>
  );
} 