'use client';

import { Volume2, VolumeX, Maximize2, ChevronDown, ChevronUp, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { playerIconButtonClass } from '@/components/player/utils/icon-button-class';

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
        className={playerIconButtonClass}
      >
        <VolumeIcon className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onMaximize}
        className={playerIconButtonClass}
      >
        <Maximize2 className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onMinimize}
        className={playerIconButtonClass}
      >
        {isMinimized ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onClose}
        className={playerIconButtonClass}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
