'use client';

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

import { Episode } from '@/types/episode';
import {
  trackPlay,
  trackPause,
  trackSeek,
  trackPlaybackSpeed,
  trackEpisodeComplete
} from '@/services/firebase';
import { getPlaybackHistory, upsertPlaybackEntry } from '@/utils/playbackHistory';

interface PlayerContextType {
  currentEpisode: Episode | null;
  isPlaying: boolean;
  duration: number;
  currentTime: number;
  isMuted: boolean;
  play: (episode: Episode, startTime?: number) => void;
  pause: () => void;
  toggle: () => void;
  seek: (time: number) => void;
  mute: () => void;
  unmute: () => void;
  skipForward: () => void;
  skipBackward: () => void;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
  close: () => void;
}

interface SavedPlayerState {
  episode?: Episode;
  episodeId?: string;
  currentTime: number;
  isPlaying: boolean;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

interface PlayerProviderProps {
  children: React.ReactNode;
}

function savePlayerState(
  episode: Episode | null,
  currentTime: number,
  isPlaying: boolean
) {
  if (!episode) return;

  localStorage.setItem(
    'playerState',
    JSON.stringify({
      episode,
      episodeId: episode.id,
      currentTime,
      isPlaying,
    } satisfies SavedPlayerState)
  );
}

function resolveSavedEpisode(saved: SavedPlayerState): Episode | null {
  if (saved.episode?.audioUrl) {
    return saved.episode;
  }

  if (!saved.episodeId) {
    return null;
  }

  const entry = getPlaybackHistory().find(
    (item) => item.episodeId === saved.episodeId
  );

  if (!entry) {
    return null;
  }

  return {
    id: entry.episodeId,
    title: entry.title,
    description: entry.description,
    imageUrl: entry.imageUrl,
    audioUrl: entry.audioUrl,
    duration: entry.duration,
    publishedAt: entry.publishedAt,
  };
}

export function PlayerProvider({ children }: PlayerProviderProps) {
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRateState] = useState(1.0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasUserInteracted = useRef(false);
  const currentEpisodeRef = useRef<Episode | null>(null);
  const isPlayingRef = useRef(false);
  const lastStateSaveRef = useRef(0);
  const lastHistorySaveRef = useRef(0);

  useEffect(() => {
    currentEpisodeRef.current = currentEpisode;
  }, [currentEpisode]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = 'metadata';
    }

    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      if (!audio) return;

      const newTime = audio.currentTime;
      setCurrentTime(newTime);

      const episode = currentEpisodeRef.current;
      if (!episode) return;

      const now = Date.now();

      if (now - lastStateSaveRef.current >= 1000) {
        lastStateSaveRef.current = now;
        savePlayerState(episode, newTime, isPlayingRef.current);
      }

      if (now - lastHistorySaveRef.current >= 5000) {
        lastHistorySaveRef.current = now;
        upsertPlaybackEntry(
          { ...episode, duration: audio.duration || episode.duration },
          newTime
        );
      }
    };

    const handleDurationChange = () => {
      if (audio) {
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      localStorage.removeItem('playerState');
      if (currentEpisodeRef.current) {
        trackEpisodeComplete(currentEpisodeRef.current.title);
      }
    };

    const handleError = (e: ErrorEvent) => {
      console.error('Audio error:', e);
      setIsPlaying(false);
    };

    const handleCanPlay = () => {
      if (isPlayingRef.current) {
        audio.play().catch((error) => {
          console.error('Error playing audio after canplay:', error);
          setIsPlaying(false);
        });
      }
    };

    const handleUserInteraction = () => {
      if (hasUserInteracted.current) return;
      hasUserInteracted.current = true;
      window.removeEventListener('click', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('canplay', handleCanPlay);
    window.addEventListener('click', handleUserInteraction);
    window.addEventListener('touchstart', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);

    const savedState = localStorage.getItem('playerState');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState) as SavedPlayerState;
        const episode = resolveSavedEpisode(parsed);

        if (episode) {
          setCurrentEpisode(episode);
          setCurrentTime(parsed.currentTime || 0);
          audio.src = episode.audioUrl;
          audio.currentTime = parsed.currentTime || 0;
        }
      } catch (error) {
        console.error('Error loading saved player state:', error);
      }
    }

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('canplay', handleCanPlay);
      window.removeEventListener('click', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);

      if (currentEpisodeRef.current && audio) {
        savePlayerState(
          currentEpisodeRef.current,
          audio.currentTime,
          isPlayingRef.current
        );
      }
    };
  }, []);

  const play = (episode: Episode, startTime?: number) => {
    if (!audioRef.current) {
      console.error('Audio element not initialized');
      return;
    }

    const audio = audioRef.current;
    const resumeTime = startTime ?? 0;

    if (currentEpisode?.id === episode.id) {
      if (startTime !== undefined) {
        audio.currentTime = startTime;
        setCurrentTime(startTime);
      }
      savePlayerState(episode, audio.currentTime, true);
      audio.play()
        .then(() => {
          setIsPlaying(true);
          trackPlay(episode.title);
          upsertPlaybackEntry(episode, audio.currentTime);
        })
        .catch((error) => {
          console.error('Error resuming playback:', error);
          setIsPlaying(false);
        });
      return;
    }

    savePlayerState(episode, resumeTime, true);
    upsertPlaybackEntry(episode, resumeTime);

    setCurrentEpisode(episode);
    setCurrentTime(resumeTime);
    audio.src = episode.audioUrl;
    audio.currentTime = resumeTime;
    audio.load();
    audio.playbackRate = playbackRate;
    audio.muted = isMuted;

    audio.play()
      .then(() => {
        setIsPlaying(true);
        trackPlay(episode.title);
      })
      .catch((error) => {
        console.error('Error playing audio:', error);
        setIsPlaying(false);
      });
  };

  const pause = () => {
    if (!audioRef.current || !currentEpisode) return;
    const audio = audioRef.current;
    audio.pause();
    setIsPlaying(false);
    trackPause(currentEpisode.title);
    upsertPlaybackEntry(
      { ...currentEpisode, duration: audio.duration || currentEpisode.duration },
      audio.currentTime
    );
    savePlayerState(currentEpisode, audio.currentTime, false);
  };

  const toggle = () => {
    if (!currentEpisode) return;
    if (isPlaying) {
      pause();
    } else {
      play(currentEpisode);
    }
  };

  const seek = (time: number) => {
    if (!audioRef.current || !currentEpisode) return;
    const audio = audioRef.current;
    audio.currentTime = time;
    setCurrentTime(time);
    trackSeek(currentEpisode.title, time);
    upsertPlaybackEntry(
      { ...currentEpisode, duration: audio.duration || currentEpisode.duration },
      time
    );
    savePlayerState(currentEpisode, time, isPlaying);
  };

  const mute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = true;
    setIsMuted(true);
  };

  const unmute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = false;
    setIsMuted(false);
  };

  const skipForward = () => {
    if (!audioRef.current || !currentEpisode) return;
    const audio = audioRef.current;
    const newTime = Math.min(audio.currentTime + 10, audio.duration);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
    trackSeek(currentEpisode.title, newTime);
  };

  const skipBackward = () => {
    if (!audioRef.current || !currentEpisode) return;
    const audio = audioRef.current;
    const newTime = Math.max(audio.currentTime - 10, 0);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
    trackSeek(currentEpisode.title, newTime);
  };

  const setPlaybackRate = (rate: number) => {
    if (!audioRef.current || !currentEpisode) return;
    const audio = audioRef.current;
    audio.playbackRate = rate;
    setPlaybackRateState(rate);
    trackPlaybackSpeed(currentEpisode.title, rate);
  };

  const close = () => {
    if (!audioRef.current || !currentEpisode) return;
    const audio = audioRef.current;
    audio.pause();
    setIsPlaying(false);
    setCurrentEpisode(null);
    setCurrentTime(0);
    localStorage.removeItem('playerState');
  };

  const value = {
    currentEpisode,
    isPlaying,
    duration,
    currentTime,
    isMuted,
    play,
    pause,
    toggle,
    seek,
    mute,
    unmute,
    skipForward,
    skipBackward,
    playbackRate,
    setPlaybackRate,
    close
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
