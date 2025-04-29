'use client';

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

import { Episode } from '@/types/episode';

interface PlayerContextType {
  currentEpisode: Episode | null;
  isPlaying: boolean;
  duration: number;
  currentTime: number;
  volume: number;
  play: (episode: Episode) => void;
  pause: () => void;
  toggle: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  skipForward: () => void;
  skipBackward: () => void;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [playbackRate, setPlaybackRateState] = useState(1.0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio();
    }

    if (!audioRef.current) return;

    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      if (audio) {
        setCurrentTime(audio.currentTime);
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
    };

    const handleError = (e: ErrorEvent) => {
      console.error('Audio error:', e);
      setIsPlaying(false);
    };

    const handleCanPlay = () => {
      console.log('Audio can play');
    };

    const handleLoadStart = () => {
      console.log('Audio loading started');
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('loadstart', handleLoadStart);

    audio.volume = volume;

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.pause();
      audio.src = '';
    };
  }, []);

  const play = (episode: Episode) => {
    if (!audioRef.current) return;
    const audio = audioRef.current;

    setCurrentEpisode(episode);
    audio.src = episode.audioUrl;
    audio.load();
    audio.playbackRate = playbackRate;
    audio.play()
      .then(() => {
        console.log('Playback started');
        setCurrentEpisode(episode);
        setIsPlaying(true);
      })
      .catch((error) => {
        console.error('Error playing audio:', error);
      });
  };

  const pause = () => {
    if (!audioRef.current) return;

    const audio = audioRef.current;

    audio.pause();
    setIsPlaying(false);
  };

  const toggle = () => {
    if (isPlaying) {
      pause();
    } else if (currentEpisode) {
      play(currentEpisode);
    }
  };

  const seek = (time: number) => {
    if (!audioRef.current) return;

    const audio = audioRef.current;

    audio.currentTime = time;
    setCurrentTime(time);
  };

  const setVolume = (newVolume: number) => {
    if (!audioRef.current) return;

    const audio = audioRef.current;

    audio.volume = newVolume;
    setVolumeState(newVolume);
  };

  const skipForward = () => {
    if (!audioRef.current) return;

    const audio = audioRef.current;

    audio.currentTime = Math.min(audio.currentTime + 15, audio.duration);
  };

  const skipBackward = () => {
    if (!audioRef.current) return;

    const audio = audioRef.current;

    audio.currentTime = Math.max(audio.currentTime - 15, 0);
  };

  const setPlaybackRate = (rate: number) => {
    if (!audioRef.current) return;

    const audio = audioRef.current;

    audio.playbackRate = rate;
    setPlaybackRateState(rate);
  };

  return (
    <PlayerContext.Provider value={{
      currentEpisode,
      isPlaying,
      duration,
      currentTime,
      volume,
      play,
      pause,
      toggle,
      seek,
      setVolume,
      skipForward,
      skipBackward,
      playbackRate,
      setPlaybackRate,
    }}>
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
