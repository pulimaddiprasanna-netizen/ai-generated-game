import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCcw, Play, Pause } from 'lucide-react';
import { Position, GameState } from '../types';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;

const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    snake: INITIAL_SNAKE,
    food: { x: 5, y: 5 },
    direction: 'UP',
    score: 0,
    highScore: 0,
    isGameOver: false,
    status: 'IDLE',
  });

  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const directionRef = useRef<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('UP');

  const generateFood = useCallback((snake: Position[]): Position => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setGameState(prev => ({
      ...prev,
      snake: INITIAL_SNAKE,
      food: generateFood(INITIAL_SNAKE),
      direction: 'UP',
      score: 0,
      isGameOver: false,
      status: 'PLAYING',
    }));
    directionRef.current = 'UP';
    setSpeed(INITIAL_SPEED);
  };

  const togglePause = () => {
    setGameState(prev => ({
      ...prev,
      status: prev.status === 'PLAYING' ? 'PAUSED' : prev.status === 'PAUSED' ? 'PLAYING' : prev.status,
    }));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const { status } = gameState;
      if (status !== 'PLAYING') {
        if (e.key === ' ' || e.key === 'Enter') {
          if (status === 'IDLE' || status === 'GAME_OVER') resetGame();
          else if (status === 'PAUSED') togglePause();
        }
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (directionRef.current !== 'DOWN') directionRef.current = 'UP';
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (directionRef.current !== 'UP') directionRef.current = 'DOWN';
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (directionRef.current !== 'RIGHT') directionRef.current = 'LEFT';
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (directionRef.current !== 'LEFT') directionRef.current = 'RIGHT';
          break;
        case 'p':
        case 'P':
          togglePause();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.status]);

  useEffect(() => {
    if (gameState.status !== 'PLAYING') return;

    const moveSnake = () => {
      setGameState(prev => {
        const head = { ...prev.snake[0] };
        const direction = directionRef.current;

        switch (direction) {
          case 'UP': head.y -= 1; break;
          case 'DOWN': head.y += 1; break;
          case 'LEFT': head.x -= 1; break;
          case 'RIGHT': head.x += 1; break;
        }

        // Check Wall Collision
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          return {
            ...prev,
            status: 'GAME_OVER',
            isGameOver: true,
            highScore: Math.max(prev.score, prev.highScore),
          };
        }

        // Check Self Collision
        if (prev.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
          return {
            ...prev,
            status: 'GAME_OVER',
            isGameOver: true,
            highScore: Math.max(prev.score, prev.highScore),
          };
        }

        const newSnake = [head, ...prev.snake];

        // Check Food Collision
        if (head.x === prev.food.x && head.y === prev.food.y) {
          const newScore = prev.score + 10;
          setSpeed(s => Math.max(80, INITIAL_SPEED - (newScore / 10) * SPEED_INCREMENT));
          return {
            ...prev,
            snake: newSnake,
            food: generateFood(newSnake),
            score: newScore,
          };
        }

        newSnake.pop();
        return {
          ...prev,
          snake: newSnake,
          direction,
        };
      });
    };

    const intervalId = setInterval(moveSnake, speed);
    return () => clearInterval(intervalId);
  }, [gameState.status, speed, generateFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (Subtle)
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw Food
    const { food, snake } = gameState;
    ctx.fillStyle = '#ff00ff';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff00ff';
    ctx.beginPath();
    ctx.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize / 2.5,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw Snake
    snake.forEach((segment, i) => {
      const isHead = i === 0;
      ctx.fillStyle = isHead ? '#00ffff' : '#0ea5e9';
      ctx.shadowBlur = isHead ? 20 : 0;
      ctx.shadowColor = '#00ffff';
      
      const x = segment.x * cellSize + 2;
      const y = segment.y * cellSize + 2;
      const size = cellSize - 4;
      
      ctx.beginPath();
      if (isHead) {
        ctx.roundRect(x, y, size, size, 4);
      } else {
        ctx.roundRect(x, y, size, size, 2);
      }
      ctx.fill();
    });
    ctx.shadowBlur = 0;

  }, [gameState.snake, gameState.food]);

  return (
    <div className="flex flex-col items-center gap-12 relative">
      <div className="noise-overlay" />
      
      {/* Game Board Container */}
      <div className="relative group p-0.5 bg-glitch-cyan shadow-[0_0_30px_rgba(0,255,255,0.2)]">
        <div className="absolute inset-0 bg-glitch-magenta opacity-30 translate-x-1 translate-y-px pointer-events-none -z-10" />
        <div className="scanline" />
        
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="bg-void block relative z-10"
        />

        {/* Overlay Screens */}
        <AnimatePresence>
          {gameState.status === 'IDLE' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-void/90 flex flex-col items-center justify-center p-8 text-center"
            >
              <h2 className="text-6xl font-pixel mb-2 glitch-text tracking-tighter uppercase">INTERFACE</h2>
              <p className="text-glitch-yellow font-mono text-[10px] uppercase tracking-[0.4em] mb-12 opacity-80">
                [SYSTEM_IDLE] // AWAITING_INPUT
              </p>
              <button
                onClick={resetGame}
                className="group relative px-12 py-5 bg-white text-black font-pixel text-2xl uppercase hover:bg-glitch-cyan transition-all"
              >
                INITIALIZE
                <div className="absolute -bottom-1 -right-1 w-full h-full border border-glitch-cyan -z-10 group-hover:translate-x-2 group-hover:translate-y-2 transition-transform" />
              </button>
            </motion.div>
          )}

          {gameState.status === 'PAUSED' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-void/70 backdrop-blur-md flex flex-col items-center justify-center"
            >
              <h2 className="text-5xl font-pixel mb-8 glitch-text uppercase italic">SUSPENDED</h2>
              <button
                onClick={togglePause}
                className="px-12 py-5 bg-glitch-cyan text-black font-pixel text-2xl uppercase shadow-[4px_4px_0_rgba(255,0,255,0.5)]"
              >
                RESUME
              </button>
            </motion.div>
          )}

          {gameState.status === 'GAME_OVER' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="absolute inset-0 z-20 bg-void/95 flex flex-col items-center justify-center p-8 text-center"
            >
              <h2 className="text-6xl font-pixel mb-2 text-glitch-magenta glitch-text uppercase italic tracking-tighter">DISCONNECTED</h2>
              <p className="text-glitch-cyan font-mono uppercase tracking-[0.5em] text-[10px] mb-12 opacity-60">Memory Leak Detected</p>
              
              <div className="mb-12 space-y-1">
                <p className="text-zinc-600 text-[10px] uppercase tracking-widest font-mono">Archive Score:</p>
                <p className="text-7xl font-pixel text-white">{gameState.score}</p>
              </div>

              <button
                onClick={resetGame}
                className="group relative px-12 py-5 bg-glitch-magenta text-white font-pixel text-2xl uppercase hover:bg-white hover:text-black transition-all"
              >
                REBOOT_SYSTEM
                <div className="absolute -bottom-2 -right-2 w-full h-full border border-white -z-10 group-hover:translate-x-1 group-hover:translate-y-1 transition-transform" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Game Controller Stats */}
      <div className="flex gap-1">
        <div className="text-left px-8 py-4 bg-zinc-900/30 border-l-2 border-glitch-cyan">
          <p className="text-[10px] font-mono uppercase opacity-30 tracking-tighter mb-1">SCORE</p>
          <p className="text-4xl font-pixel text-glitch-cyan leading-none">{gameState.score.toString().padStart(6, '0')}</p>
        </div>
        <div className="text-left px-8 py-4 bg-zinc-900/30 border-l-2 border-glitch-magenta">
          <p className="text-[10px] font-mono uppercase opacity-30 tracking-tighter mb-1">BEST_RECORD</p>
          <p className="text-4xl font-pixel text-white leading-none">{gameState.highScore.toString().padStart(6, '0')}</p>
        </div>
      </div>

      {/* Controls Hint */}
      <div className="flex gap-10 text-zinc-700 font-mono text-[9px] uppercase tracking-widest">
        <div>[DIR] CTRL+INPUT</div>
        <div>[P] HALT_PROCESS</div>
      </div>
    </div>
  );
}
