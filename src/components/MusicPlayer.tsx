import { useState, useRef, useEffect, ChangeEvent } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track } from '../types';

const DUMMY_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Neon Pulse',
    artist: 'AI Synthwave',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://picsum.photos/seed/neon1/400/400'
  },
  {
    id: '2',
    title: 'Cyber Orbit',
    artist: 'AI Runner',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://picsum.photos/seed/neon2/400/400'
  },
  {
    id: '3',
    title: 'Synth Dreams',
    artist: 'AI Chill',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://picsum.photos/seed/neon3/400/400'
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    handleNext();
  };

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setProgress(0);
  };

  const handleProgressChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(e.target.value);
    if (audioRef.current) {
      const duration = audioRef.current.duration;
      audioRef.current.currentTime = (newProgress / 100) * duration;
      setProgress(newProgress);
    }
  };

  return (
    <div className="w-full flex flex-col gap-10 terminal-border p-6 bg-zinc-900/10">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Track Info */}
      <div className="space-y-0 relative">
        <p className="text-[10px] uppercase tracking-[0.4em] text-glitch-magenta font-mono mb-2">BITSTREAM_ACTIVE</p>
        <motion.h2 
          key={currentTrack.title}
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="text-4xl font-pixel leading-none uppercase glitch-text"
        >
          {currentTrack.title}
        </motion.h2>
        <p className="text-xs text-glitch-cyan font-mono uppercase tracking-tighter mt-1 opacity-80">
          SOURCE: {currentTrack.artist} // 128_BPM
        </p>
      </div>

      {/* Visualizer / Artwork */}
      <div className="w-full aspect-video bg-black border border-zinc-800 relative group overflow-hidden">
        <div className="absolute inset-0 bg-transparent opacity-20 z-10 noise" />
        <AnimatePresence mode="wait">
          <motion.img
            key={currentTrack.cover}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 0.6, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            src={currentTrack.cover}
            alt={currentTrack.title}
            className="w-full h-full object-cover grayscale brightness-200 contrast-150"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>
        
        {/* Animated Grid / Waveform */}
        <div className="absolute inset-0 flex items-center justify-center gap-1 p-8 px-12">
          {isPlaying ? Array.from({ length: 40 }).map((_, i) => (
            <motion.div
              key={i}
              animate={{ 
                height: [
                  `${Math.random() * 80 + 10}%`, 
                  `${Math.random() * 80 + 10}%`, 
                  `${Math.random() * 80 + 10}%`
                ] 
              }}
              transition={{ duration: 0.15, repeat: Infinity }}
              className="flex-1 bg-glitch-cyan opacity-40 max-w-[2px]"
            />
          )) : (
            <div className="w-full h-px bg-glitch-magenta opacity-30" />
          )}
        </div>
      </div>

      {/* Player Controls */}
      <div className="space-y-6">
        <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
           <span>{Math.floor((progress / 100) * 100)}% BUFFERED</span>
           <span className="text-glitch-cyan animate-pulse">SYNCHRONIZED</span>
        </div>
        
        <div className="h-1 bg-zinc-900 w-full relative cursor-pointer group">
          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={progress}
            onChange={handleProgressChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <motion.div 
            initial={false}
            animate={{ width: `${progress}%` }}
            className="h-full bg-glitch-magenta shadow-[0_0_10px_#ff00ff]" 
          />
        </div>

        <div className="flex justify-between items-center px-4">
          <button 
            onClick={handlePrev}
            className="p-3 text-zinc-600 hover:text-glitch-cyan hover:scale-110 active:scale-95 transition-all"
          >
            <SkipBack className="w-8 h-8 font-thin" />
          </button>
          
          <button
            onClick={handleTogglePlay}
            className="w-20 h-20 bg-white text-black flex items-center justify-center hover:bg-glitch-magenta hover:text-white transition-all shadow-[4px_4px_0_#ff00ff]"
          >
            {isPlaying ? (
              <Pause className="w-10 h-10 fill-current" />
            ) : (
              <Play className="w-10 h-10 fill-current ml-2" />
            )}
          </button>

          <button 
            onClick={handleNext}
            className="p-3 text-zinc-600 hover:text-glitch-cyan hover:scale-110 active:scale-95 transition-all"
          >
            <SkipForward className="w-8 h-8" />
          </button>
        </div>
      </div>
    </div>
  );
}
