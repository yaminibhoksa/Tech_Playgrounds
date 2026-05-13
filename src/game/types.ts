export type Position = { x: number; y: number };

export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
}

export enum MonsterType {
  BLOCKER = 'BLOCKER', // Slow, tries to get between snake and fruit
  HUNTER = 'HUNTER',   // Chases the snake head
  GHOST = 'GHOST',     // Can pass through walls, teleports occasionally
}

export enum PowerUpType {
  SPEED = 'SPEED',
  SHIELD = 'SHIELD',
  FREEZE = 'FREEZE',
  DOUBLE = 'DOUBLE',
  MAGNET = 'MAGNET',
}

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
  LEVEL_COMPLETE = 'LEVEL_COMPLETE',
  VICTORY = 'VICTORY',
}

export interface LevelConfig {
  id: number;
  name: string;
  theme: {
    bg: string;
    wall: string;
    snakeHead: string;
    snakeBody: string;
    fruit: string;
    text: string;
  };
  fruitTarget: number;
  baseSpeed: number;
  monsterSpawnScore: number;
  allowedMonsters: MonsterType[];
  hasWalls: boolean;
}
