import { LevelConfig, MonsterType } from './types';

export const GRID_SIZE = 20;
export const BOARD_WIDTH = 30; // 30 columns
export const BOARD_HEIGHT = 20; // 20 rows

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Forest Zone',
    theme: {
      bg: '#0f380f',
      wall: '#306230',
      snakeHead: '#9bbc0f',
      snakeBody: '#8bac0f',
      fruit: '#ff4444',
      text: '#9bbc0f',
    },
    fruitTarget: 10,
    baseSpeed: 150,
    monsterSpawnScore: 3,
    allowedMonsters: [MonsterType.BLOCKER],
    hasWalls: true,
  },
  {
    id: 2,
    name: 'Cave Zone',
    theme: {
      bg: '#1a1a2e',
      wall: '#16213e',
      snakeHead: '#4ecca3',
      snakeBody: '#3b9a7b',
      fruit: '#e94560',
      text: '#4ecca3',
    },
    fruitTarget: 15,
    baseSpeed: 130,
    monsterSpawnScore: 4,
    allowedMonsters: [MonsterType.BLOCKER, MonsterType.HUNTER],
    hasWalls: true,
  },
  {
    id: 3,
    name: 'Lava Zone',
    theme: {
      bg: '#3b0000',
      wall: '#6b0000',
      snakeHead: '#ffae00',
      snakeBody: '#cc8b00',
      fruit: '#00e5ff',
      text: '#ffae00',
    },
    fruitTarget: 20,
    baseSpeed: 110,
    monsterSpawnScore: 5,
    allowedMonsters: [MonsterType.HUNTER, MonsterType.GHOST],
    hasWalls: false,
  },
  {
    id: 4,
    name: 'Cyber Zone',
    theme: {
      bg: '#050a1f',
      wall: '#ff007c',
      snakeHead: '#00f0ff',
      snakeBody: '#008b94',
      fruit: '#ffea00',
      text: '#00f0ff',
    },
    fruitTarget: 25,
    baseSpeed: 90,
    monsterSpawnScore: 8,
    allowedMonsters: [MonsterType.BLOCKER, MonsterType.HUNTER, MonsterType.GHOST],
    hasWalls: true,
  },
  {
    id: 5,
    name: 'Final Arena',
    theme: {
      bg: '#111',
      wall: '#fff',
      snakeHead: '#fff',
      snakeBody: '#aaa',
      fruit: '#ff003c',
      text: '#fff',
    },
    fruitTarget: 30,
    baseSpeed: 80,
    monsterSpawnScore: 5,
    allowedMonsters: [MonsterType.BLOCKER, MonsterType.HUNTER, MonsterType.GHOST],
    hasWalls: true,
  },
];
