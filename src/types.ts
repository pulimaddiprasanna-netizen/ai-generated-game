export interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  cover: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface GameState {
  snake: Position[];
  food: Position;
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  score: number;
  highScore: number;
  isGameOver: boolean;
  status: 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
}
