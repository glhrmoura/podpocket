'use client';

import { useEffect, useRef, useState } from 'react';

import { usePlayer } from '@/contexts/PlayerContext';

import { PlayerInfo } from '@/components/player/PlayerInfo';
import { PlayerActions } from '@/components/player/PlayerActions';
import { PlayerProgress } from '@/components/player/PlayerProgress';
import { PlayerControls } from '@/components/player/PlayerControls';
import { PlayerMaximized } from '@/components/PlayerMaximized';

function clearPlayerOffset() {
  const root = document.documentElement;
  root.dataset.playerOpen = 'false';
  root.style.removeProperty('--player-offset');
}

function syncPlayerOffset(height: number) {
  const root = document.documentElement;
  root.dataset.playerOpen = 'true';
  root.style.setProperty('--player-offset', `${height}px`);
}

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
    close,
  } = usePlayer();

  const playerRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (!currentEpisode || isMaximized) {
      clearPlayerOffset();
      return;
    }

    const element = playerRef.current;
    if (!element) {
      clearPlayerOffset();
      return;
    }

    const updateOffset = () => {
      syncPlayerOffset(element.offsetHeight);
    };

    updateOffset();

    const observer = new ResizeObserver(updateOffset);
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [currentEpisode, isMaximized, isMinimized]);

  useEffect(() => {
    if (!currentEpisode) {
      clearPlayerOffset();
    }
  }, [currentEpisode]);

  if (!currentEpisode) return null;

  if (isMaximized) {
    return <PlayerMaximized onMinimize={() => setIsMaximized(false)} />;
  }

  return (
    <div
      ref={playerRef}
      className="app-player fixed bottom-0 pointer-events-auto left-0 right-0 z-[100] rounded-t-3xl border-t border-border/50 bg-card/95 px-4 py-3 shadow-lg backdrop-blur-xl transition-all duration-300 safe-area-bottom"
      style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
    >
      <div className="container mx-auto !p-0">
        <div className="flex flex-col gap-4">
          <div className="flex min-w-0 w-full flex-1 items-center justify-between space-x-3">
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
