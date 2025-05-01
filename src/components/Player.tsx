'use client';

import { useState, useEffect } from 'react';

import {
  Volume2,
  VolumeX,
  FastForward,
  Rewind,
  X,
  Play,
  Pause
} from 'lucide-react';

import { usePlayer } from '@/contexts/PlayerContext';

import { PlayerInfo } from './player/PlayerInfo';
import { PlayerActions } from './player/PlayerActions';
import { PlayerProgress } from './player/PlayerProgress';
import { PlayerControls } from './player/PlayerControls';

import { PlayerMaximized } from './PlayerMaximized';
import { Slider } from './ui/slider';
import { Button } from './ui/button';
import { formatTime } from '@/utils/format';

export function Player() {
  const {
    currentEpisode,
    isPlaying,
    toggle,
    duration: initialDuration,
    currentTime: initialCurrentTime,
    seek,
    skipForward,
    skipBackward,
    isMuted,
    mute,
    unmute,
    close
  } = usePlayer();

  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [duration, setDuration] = useState(initialDuration);
  const [currentTime, setCurrentTime] = useState(initialCurrentTime);

  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = Math.floor(time % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const VolumeIcon = isMuted ? VolumeX : Volume2;

  const handleVolumeClick = () => {
    if (isMuted) {
      unmute();
    } else {
      mute();
    }
  };

  useEffect(() => {
    setCurrentTime(initialCurrentTime);
  }, [initialCurrentTime]);

  useEffect(() => {
    setDuration(initialDuration);
  }, [initialDuration]);

  if (!currentEpisode) return null;

  if (isMaximized) {
    return <PlayerMaximized onMinimize={() => setIsMaximized(false)} />;
  }

  return (
    <div className="fixed bottom-0 pointer-events-auto left-0 right-0 bg-card border-t border-border px-4 py-3 z-[100] shadow-lg transition-all duration-300">
      <div className="container mx-auto !p-0">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between space-x-3 flex-1 min-w-0 w-full">
            <PlayerInfo episode={currentEpisode} />
            <PlayerActions
              isMuted={isMuted}
              isMinimized={isMinimized}
              onVolumeClick={handleVolumeClick}
              onMaximize={() => setIsMaximized(true)}
              onMinimize={() => setIsMinimized(!isMinimized)}
              onClose={close}
            />
          </div>
          {!isMinimized && (
            <>
              <PlayerProgress
                currentTime={currentTime}
                duration={duration}
                onSeek={seek}
              />
              <PlayerControls
                isPlaying={isPlaying}
                onToggle={toggle}
                onSkipForward={skipForward}
                onSkipBackward={skipBackward}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
