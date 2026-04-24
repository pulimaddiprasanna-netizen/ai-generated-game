import { motion } from 'motion/react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Volume2, Gamepad2, Layers } from 'lucide-react';

export default function App() {
  return (
    <div className="w-full h-screen bg-void text-white font-mono flex flex-col overflow-hidden relative">
      <div className="noise-overlay" />
      <header className="p-8 border-b border-zinc-900 flex justify-between items-end bg-void z-20">
        <div className="flex flex-col">
          <p className="text-[9px] uppercase tracking-[0.8em] text-glitch-magenta mb-2 font-bold animate-pulse">VOID_TERMINAL // VERSION_0.9.4</p>
          <h1 className="text-7xl md:text-8xl font-pixel uppercase tracking-tighter leading-none italic glitch-text">
            RHYTHM_CORE
          </h1>
        </div>
        <div className="text-right hidden md:block">
          <p className="text-[10px] uppercase tracking-[0.4em] opacity-40 mb-2">SIGNAL_STRENGTH: 100%</p>
          <p className="text-4xl font-pixel text-glitch-cyan leading-tight">STABLE</p>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-12 gap-0 items-center overflow-hidden">
        {/* Left Side: Diagnostics */}
        <div className="col-span-12 lg:col-span-3 h-full border-r border-zinc-900 hidden lg:flex flex-col p-10 bg-zinc-900/10">
          <section className="mb-12">
             <p className="text-[10px] uppercase tracking-widest text-glitch-yellow font-bold mb-8">DIAGNOSTICS_LOG</p>
             <div className="space-y-4 font-mono text-[9px] opacity-70">
                <p className="border-l border-zinc-800 pl-2">[0.002s] BOOT_SEQUENCE: OK</p>
                <p className="border-l border-zinc-800 pl-2">[0.045s] AUDIO_DRIVER_INIT: SUCCESS</p>
                <p className="border-l border-zinc-800 pl-2 text-glitch-magenta">[0.120s] WARNING: BUFFER_OVERFLOW_SIMULATED</p>
                <p className="border-l border-zinc-800 pl-2">[1.204s] NESTED_GRID_READY</p>
                <div className="mt-8 flex gap-2">
                   <div className="flex-1 h-1 bg-glitch-cyan/20 overflow-hidden">
                      <motion.div 
                        animate={{ x: ['-100%', '100%'] }} 
                        transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                        className="w-full h-full bg-glitch-cyan" 
                      />
                   </div>
                   <div className="flex-1 h-1 bg-glitch-magenta/20 overflow-hidden">
                      <motion.div 
                        animate={{ x: ['100%', '-100%'] }} 
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                        className="w-full h-full bg-glitch-magenta" 
                      />
                   </div>
                </div>
             </div>
          </section>

          <section className="mt-auto">
             <div className="w-full h-32 border border-zinc-800 relative bg-black/50 overflow-hidden">
                <div className="noise" />
                <div className="absolute inset-0 flex flex-col justify-center items-center opacity-30">
                   <p className="text-[8px] tracking-[1em] mb-1">ENCRYPTION</p>
                   <p className="text-xl font-pixel uppercase tracking-widest text-glitch-yellow">ACTIVE</p>
                </div>
             </div>
          </section>
        </div>

        {/* Center: The Game */}
        <div className="col-span-12 lg:col-span-6 h-full flex items-center justify-center relative p-8">
          <SnakeGame />
        </div>

        {/* Right Side: Music & Archives */}
        <div className="col-span-12 lg:col-span-3 h-full border-l border-zinc-900 flex flex-col p-10 bg-zinc-900/10">
          <MusicPlayer />
          
          <div className="mt-auto pt-8 border-t border-zinc-900">
             <p className="text-zinc-600 font-mono text-[9px] uppercase tracking-[0.6em] mb-2 text-right">DISTRICT_09 // SECTOR_IV</p>
             <p className="text-zinc-800 font-mono text-[8px] uppercase tracking-[0.2em] text-right">NON-DISCLOSURE_ENABLED</p>
          </div>
        </div>
      </main>
    </div>
  );
}
