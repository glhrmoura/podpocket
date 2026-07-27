'use client';

import { useState, useEffect } from 'react';

import {
  Volume2,
  VolumeX,
} from 'lucide-react';

import { usePlayer } from '@/contexts/PlayerContext';

import { PlayerInfo } from '@/components/player/PlayerInfo';
import { PlayerActions } from '@/components/player/PlayerActions';
import { PlayerProgress } from '@/components/player/PlayerProgress';
import { PlayerControls } from '@/components/player/PlayerControls';
import { PlayerMaximized } from '@/components/PlayerMaximized';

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

  useEffect(() => {
    if (!currentEpisode) {
      setIsMaximized(false);
      setIsMinimized(false);
    }
  }, [currentEpisode]);

  useEffect(() => {
    const shouldLockScroll = isMaximized && !!currentEpisode;

    if (!shouldLockScroll) return;

    const html = document.documentElement;
    const { body } = document;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, [isMaximized, currentEpisode]);

  if (!currentEpisode) return null;

  if (isMaximized) {
    return <PlayerMaximized onMinimize={() => setIsMaximized(false)} />;
  }

  return (
    <div className="app-player fixed bottom-0 pointer-events-auto left-0 right-0 bg-card/95 backdrop-blur-xl border-t border-border/50 rounded-t-3xl px-4 py-3 z-[100] shadow-lg transition-all duration-300 safe-area-bottom" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}>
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
                skipSeconds={15}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
