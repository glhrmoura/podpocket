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
import { upsertPlaybackEntry } from '@/utils/playbackHistory';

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

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

interface PlayerProviderProps {
  children: React.ReactNode;
  episodes: Episode[];
}

export function PlayerProvider({ children, episodes }: PlayerProviderProps) {
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRateState] = useState(1.0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasUserInteracted = useRef(false);
  const intervalRef = useRef<NodeJS.Timeout>();
  const lastHistorySaveRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = 'metadata';
      console.log('Audio element initialized');
    }

    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      if (audio) {
        const newTime = audio.currentTime;
        setCurrentTime(newTime);
        if (currentEpisode) {
          localStorage.setItem('playerState', JSON.stringify({
            episodeId: currentEpisode.id,
            currentTime: newTime,
            isPlaying
          }));
        }
      }
    };

    const handleDurationChange = () => {
      if (audio) {
        const newDuration = audio.duration;
        setDuration(newDuration);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      localStorage.removeItem('playerState');
      if (currentEpisode) {
        trackEpisodeComplete(currentEpisode.title);
      }
    };

    const handleError = (e: ErrorEvent) => {
      console.error('Audio error:', e);
      setIsPlaying(false);
    };

    const handleCanPlay = () => {
      if (isPlaying) {
        audio.play().catch((error) => {
          console.error('Error playing audio after canplay:', error);
          setIsPlaying(false);
        });
      }
    };

    const handleLoadStart = () => {
      console.log('Audio loading started');
    };

    const handleUserInteraction = () => {
      if (!hasUserInteracted.current) {
        hasUserInteracted.current = true;
        console.log('User interaction detected');
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('loadstart', handleLoadStart);
    window.addEventListener('click', handleUserInteraction);
    window.addEventListener('touchstart', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);

    const savedState = localStorage.getItem('playerState');
    if (savedState) {
      try {
        const { episodeId, currentTime: savedTime, isPlaying: wasPlaying } = JSON.parse(savedState);
        if (episodeId) {
          const episode = episodes.find(ep => ep.id === episodeId);
          if (episode) {
            setCurrentEpisode(episode);
            setCurrentTime(savedTime);

            audio.src = episode.audioUrl;
            audio.currentTime = savedTime;
          }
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
      audio.removeEventListener('loadstart', handleLoadStart);
      window.removeEventListener('click', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);

      if (currentEpisode && audio) {
        localStorage.setItem('playerState', JSON.stringify({
          episodeId: currentEpisode.id,
          currentTime: audio.currentTime,
          isPlaying
        }));
      }
    };
  }, [episodes]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      intervalRef.current = setInterval(() => {
        if (audioRef.current) {
          const newTime = audioRef.current.currentTime;
          setCurrentTime(newTime);
          if (currentEpisode) {
            localStorage.setItem('playerState', JSON.stringify({
              episodeId: currentEpisode.id,
              currentTime: newTime,
              isPlaying
            }));
            const now = Date.now();
            if (now - lastHistorySaveRef.current >= 5000) {
              lastHistorySaveRef.current = now;
              upsertPlaybackEntry(
                { ...currentEpisode, duration: audioRef.current?.duration || currentEpisode.duration },
                newTime
              );
            }
          }
        }
      }, 100);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, currentEpisode]);

  const play = (episode: Episode, startTime?: number) => {
    if (!audioRef.current) {
      console.error('Audio element not initialized');
      return;
    }

    const audio = audioRef.current;
    const resumeTime = startTime ?? 0;
    console.log('Playing episode:', episode.title);
    console.log('Audio URL:', episode.audioUrl);

    if (currentEpisode?.id === episode.id) {
      if (startTime !== undefined) {
        audio.currentTime = startTime;
        setCurrentTime(startTime);
      }
      localStorage.setItem('playerState', JSON.stringify({
        episodeId: episode.id,
        currentTime: audio.currentTime,
        isPlaying: true
      }));
      audio.play()
        .then(() => {
          console.log('Resumed playback');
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

    localStorage.setItem('playerState', JSON.stringify({
      episodeId: episode.id,
      currentTime: resumeTime,
      isPlaying: true
    }));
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
        console.log('Playback started successfully');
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
