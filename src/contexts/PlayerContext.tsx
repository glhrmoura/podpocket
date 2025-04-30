'use client';

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

import { Episode } from '@/types/episode';

interface PlayerContextType {
  currentEpisode: Episode | null;
  isPlaying: boolean;
  duration: number;
  currentTime: number;
  isMuted: boolean;
  play: (episode: Episode) => void;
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
            setIsPlaying(wasPlaying);
            
            audio.src = episode.audioUrl;
            audio.currentTime = savedTime;
            if (wasPlaying) {
              audio.play().catch((error) => {
                console.error('Error playing audio from saved state:', error);
                setIsPlaying(false);
              });
            }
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

  const play = (episode: Episode) => {
    if (!audioRef.current) {
      console.error('Audio element not initialized');
      return;
    }

    const audio = audioRef.current;
    console.log('Playing episode:', episode.title);
    console.log('Audio URL:', episode.audioUrl);

    localStorage.setItem('playerState', JSON.stringify({
      episodeId: episode.id,
      currentTime: 0,
      isPlaying: true
    }));

    if (currentEpisode?.id === episode.id) {
      audio.play()
        .then(() => {
          console.log('Resumed playback');
          setIsPlaying(true);
        })
        .catch((error) => {
          console.error('Error resuming playback:', error);
          setIsPlaying(false);
        });
      return;
    }

    setCurrentEpisode(episode);
    setCurrentTime(0);
    audio.src = episode.audioUrl;
    audio.currentTime = 0;
    audio.load();
    audio.playbackRate = playbackRate;
    audio.muted = isMuted;

    audio.play()
      .then(() => {
        console.log('Playback started successfully');
        setIsPlaying(true);
      })
      .catch((error) => {
        console.error('Error playing audio:', error);
        setIsPlaying(false);
      });
  };

  const pause = () => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    audio.pause();
    setIsPlaying(false);
  };

  const toggle = () => {
    if (!audioRef.current) return;
    const audio = audioRef.current;

    if (isPlaying) {
      pause();
    } else {
      audio.play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((error) => {
          console.error('Error playing audio:', error);
          setIsPlaying(false);
        });
    }
  };

  const seek = (time: number) => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    audio.currentTime = time;
    setCurrentTime(time);
    if (currentEpisode) {
      localStorage.setItem('playerState', JSON.stringify({
        episodeId: currentEpisode.id,
        currentTime: time,
        isPlaying
      }));
    }
  };

  const mute = () => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    audio.muted = true;
    setIsMuted(true);
  };

  const unmute = () => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    audio.muted = false;
    setIsMuted(false);
  };

  const skipForward = () => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    const newTime = Math.min(audio.currentTime + 15, audio.duration);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const skipBackward = () => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    const newTime = Math.max(audio.currentTime - 15, 0);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const setPlaybackRate = (rate: number) => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    audio.playbackRate = rate;
    setPlaybackRateState(rate);
  };

  const close = () => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    audio.pause();
    audio.src = '';
    setIsPlaying(false);
    setCurrentEpisode(null);
    setCurrentTime(0);
    localStorage.removeItem('playerState');
  };

  return (
    <PlayerContext.Provider value={{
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
      close,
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
