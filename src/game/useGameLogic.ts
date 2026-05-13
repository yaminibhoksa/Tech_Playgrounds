import { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, Position, Direction, LevelConfig, MonsterType, PowerUpType } from './types';
import { BOARD_WIDTH, BOARD_HEIGHT, LEVELS } from './constants';
import { playSound, playBgm, stopBgm } from './audio';

function getRandomPosition(exclude: Position[] = []): Position {
  let pos: Position;
  let attempts = 0;
  do {
    pos = {
      x: Math.floor(Math.random() * (BOARD_WIDTH - 2)) + 1,
      y: Math.floor(Math.random() * (BOARD_HEIGHT - 2)) + 1,
    };
    attempts++;
  } while (exclude.some((p) => p.x === pos.x && p.y === pos.y) && attempts < 100);
  return pos;
}

export function useGameLogic() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [levelIndex, setLevelIndex] = useState(0);
  const level = LEVELS[levelIndex];

  const [snake, setSnake] = useState<Position[]>([{ x: 15, y: 10 }]);
  const [direction, setDirection] = useState<Direction>(Direction.RIGHT);
  const nextDirection = useRef<Direction>(Direction.RIGHT);
  
  const [fruit, setFruit] = useState<Position>({ x: 20, y: 10 });
  const [monsters, setMonsters] = useState<{ pos: Position; type: MonsterType }[]>([]);
  const [powerUp, setPowerUp] = useState<{ pos: Position; type: PowerUpType; activeUntil: number } | null>(null);
  
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [fruitsEatenInLevel, setFruitsEatenInLevel] = useState(0);
  
  // Power up effects
  const [activeEffects, setActiveEffects] = useState<{
    shield: boolean;
    freeze: boolean;
    double: boolean;
    magnet: boolean;
  }>({ shield: false, freeze: false, double: false, magnet: false });

  const gameLoopRef = useRef<number>();
  const lastMoveTimeRef = useRef<number>(0);
  const lastMonsterMoveTimeRef = useRef<number>(0);

  const startGame = useCallback((startLevel = 0) => {
    setLevelIndex(startLevel);
    setScore(0);
    setLives(3);
    resetLevel(startLevel);
    setGameState(GameState.PLAYING);
    playSound('start');
  }, []);

  const resetLevel = useCallback((lIdx: number) => {
    setSnake([{ x: 15, y: 10 }]);
    setDirection(Direction.RIGHT);
    nextDirection.current = Direction.RIGHT;
    setFruit(getRandomPosition([{ x: 15, y: 10 }]));
    setMonsters([]);
    setPowerUp(null);
    setFruitsEatenInLevel(0);
    setActiveEffects({ shield: false, freeze: false, double: false, magnet: false });
  }, []);

  const handleInput = useCallback((dir: Direction) => {
    if (gameState !== GameState.PLAYING) return;
    
    const current = nextDirection.current;
    if (dir === Direction.UP && current !== Direction.DOWN) nextDirection.current = Direction.UP;
    if (dir === Direction.DOWN && current !== Direction.UP) nextDirection.current = Direction.DOWN;
    if (dir === Direction.LEFT && current !== Direction.RIGHT) nextDirection.current = Direction.LEFT;
    if (dir === Direction.RIGHT && current !== Direction.LEFT) nextDirection.current = Direction.RIGHT;
  }, [gameState]);

  const loseLife = useCallback(() => {
    playSound('hit');
    if (lives > 1) {
      setLives(l => l - 1);
      // Brief pause or reset snake pos
      setSnake([{ x: 15, y: 10 }]);
      setDirection(Direction.RIGHT);
      nextDirection.current = Direction.RIGHT;
      setActiveEffects(eff => ({ ...eff, shield: true })); // temp shield
      setTimeout(() => {
        setActiveEffects(eff => ({ ...eff, shield: false }));
      }, 3000);
    } else {
      setGameState(GameState.GAME_OVER);
      playSound('gameover');
    }
  }, [lives]);

  const advanceLevel = useCallback(() => {
    playSound('levelComplete');
    if (levelIndex < LEVELS.length - 1) {
      setGameState(GameState.LEVEL_COMPLETE);
    } else {
      setGameState(GameState.VICTORY);
      playSound('victory');
    }
  }, [levelIndex]);

  const nextLevel = useCallback(() => {
    resetLevel(levelIndex + 1);
    setLevelIndex(idx => idx + 1);
    setGameState(GameState.PLAYING);
  }, [levelIndex, resetLevel]);

  // Handle BGM
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      playBgm();
    } else {
      stopBgm();
    }
  }, [gameState]);

  // Main Game Loop using requestAnimationFrame for smooth UI, but updating logic on intervals
  useEffect(() => {
    if (gameState !== GameState.PLAYING) {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
      return;
    }

    const loop = (time: number) => {
      // Calculate speed with powerups and level progression
      let currentSpeed = LEVELS[levelIndex].baseSpeed - (fruitsEatenInLevel * 2);
      if (currentSpeed < 50) currentSpeed = 50; // Max speed
      
      const timeSinceLastMove = time - lastMoveTimeRef.current;
      const timeSinceLastMonsterMove = time - lastMonsterMoveTimeRef.current;

      if (timeSinceLastMove > currentSpeed) {
        lastMoveTimeRef.current = time;
        moveSnake();
      }

      if (timeSinceLastMonsterMove > currentSpeed * 2) { // Monsters move slower normally
        lastMonsterMoveTimeRef.current = time;
        if (!activeEffects.freeze) {
          moveMonsters();
        }
      }

      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);

    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [gameState, levelIndex, fruitsEatenInLevel, activeEffects]);

  // We need to keep refs to state for the loop to access current values without recreating the loop
  const snakeRef = useRef(snake);
  const fruitRef = useRef(fruit);
  const monstersRef = useRef(monsters);
  const activeEffectsRef = useRef(activeEffects);
  
  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { fruitRef.current = fruit; }, [fruit]);
  useEffect(() => { monstersRef.current = monsters; }, [monsters]);
  useEffect(() => { activeEffectsRef.current = activeEffects; }, [activeEffects]);

  const moveSnake = useCallback(() => {
    setSnake(prevSnake => {
      const head = { ...prevSnake[0] };
      const dir = nextDirection.current;
      setDirection(dir);

      if (dir === Direction.UP) head.y -= 1;
      if (dir === Direction.DOWN) head.y += 1;
      if (dir === Direction.LEFT) head.x -= 1;
      if (dir === Direction.RIGHT) head.x += 1;

      // Handle wrapping or walls
      if (LEVELS[levelIndex].hasWalls) {
        if (head.x < 0 || head.x >= BOARD_WIDTH || head.y < 0 || head.y >= BOARD_HEIGHT) {
           loseLife();
           return prevSnake;
        }
      } else {
        if (head.x < 0) head.x = BOARD_WIDTH - 1;
        if (head.x >= BOARD_WIDTH) head.x = 0;
        if (head.y < 0) head.y = BOARD_HEIGHT - 1;
        if (head.y >= BOARD_HEIGHT) head.y = 0;
      }

      // Self collision
      if (!activeEffectsRef.current.shield && prevSnake.some(seg => seg.x === head.x && seg.y === head.y)) {
        loseLife();
        return prevSnake;
      }

      // Monster collision
      const hitMonster = monstersRef.current.find(m => m.pos.x === head.x && m.pos.y === head.y);
      if (hitMonster) {
        if (!activeEffectsRef.current.shield) {
          loseLife();
          return prevSnake; // don't move head into monster
        }
      }

      // Check powerup collision
      if (powerUp && head.x === powerUp.pos.x && head.y === powerUp.pos.y) {
        playSound('eat'); // reuse eat sound
        setActiveEffects(eff => ({ ...eff, [powerUp.type.toLowerCase()]: true }));
        setScore(s => s + 50);
        setTimeout(() => {
          setActiveEffects(eff => ({ ...eff, [powerUp.type.toLowerCase()]: false }));
        }, 5000); // 5 sec duration
        setPowerUp(null);
      }

      const newSnake = [head, ...prevSnake];

      // Eat fruit
      if (head.x === fruitRef.current.x && head.y === fruitRef.current.y) {
        playSound('eat');
        const points = activeEffectsRef.current.double ? 2 : 1;
        setScore(s => s + (10 * points));
        
        const newEaten = fruitsEatenInLevel + 1;
        setFruitsEatenInLevel(newEaten);
        
        if (newEaten >= LEVELS[levelIndex].fruitTarget) {
          advanceLevel();
          return newSnake; // snake grows and advances
        }
        
        setFruit(getRandomPosition(newSnake));
        
        // Spawn monster?
        if (newEaten >= LEVELS[levelIndex].monsterSpawnScore && monstersRef.current.length < 3) {
           spawnMonster(newSnake);
        }

        // Random chance to spawn powerup
        if (!powerUp && Math.random() < 0.2) {
          const powerUpTypes = [PowerUpType.SHIELD, PowerUpType.FREEZE, PowerUpType.DOUBLE];
          const type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
          setPowerUp({ pos: getRandomPosition(newSnake), type, activeUntil: 0 });
        }
        
      } else {
        newSnake.pop(); // remove tail
      }

      return newSnake;
    });
  }, [levelIndex, fruitsEatenInLevel, loseLife, advanceLevel, powerUp]);

  const spawnMonster = useCallback((currentSnake: Position[]) => {
    const levelTypes = LEVELS[levelIndex].allowedMonsters;
    const type = levelTypes[Math.floor(Math.random() * levelTypes.length)];
    const pos = getRandomPosition(currentSnake);
    setMonsters(m => [...m, { pos, type }]);
    playSound('monsterSpawn');
  }, [levelIndex]);

  const moveMonsters = useCallback(() => {
    setMonsters(prev => prev.map(monster => {
      const { pos, type } = monster;
      const sh = snakeRef.current[0];
      const f = fruitRef.current;
      
      let target = { ...pos };
      
      // Simple AI
      if (type === MonsterType.HUNTER) {
        // Move towards snake head
        if (pos.x < sh.x) target.x++;
        else if (pos.x > sh.x) target.x--;
        else if (pos.y < sh.y) target.y++;
        else if (pos.y > sh.y) target.y--;
      } else if (type === MonsterType.BLOCKER) {
        // Move towards fruit to block, but if very close to fruit, turn and chase the snake
        // to create an opening so it doesn't camp exactly on the fruit.
        const distToFruit = Math.abs(pos.x - f.x) + Math.abs(pos.y - f.y);
        if (distToFruit <= 2) {
          if (pos.x < sh.x) target.x++;
          else if (pos.x > sh.x) target.x--;
          else if (pos.y < sh.y) target.y++;
          else if (pos.y > sh.y) target.y--;
        } else {
          if (pos.x < f.x) target.x++;
          else if (pos.x > f.x) target.x--;
          else if (pos.y < f.y) target.y++;
          else if (pos.y > f.y) target.y--;
        }
      } else if (type === MonsterType.GHOST) {
        // Random teleport or pass walls
        if (Math.random() < 0.1) {
          target = getRandomPosition();
        } else {
           if (pos.x < sh.x) target.x++;
           else if (pos.x > sh.x) target.x--;
        }
      }

      // Check boundaries if not ghost
      if (type !== MonsterType.GHOST && LEVELS[levelIndex].hasWalls) {
        if (target.x < 0) target.x = 0;
        if (target.x >= BOARD_WIDTH) target.x = BOARD_WIDTH - 1;
        if (target.y < 0) target.y = 0;
        if (target.y >= BOARD_HEIGHT) target.y = BOARD_HEIGHT - 1;
      }
      
      // Check collision with snake Head (handled in moveSnake mainly, but if monster moves into snake head)
      if (target.x === sh.x && target.y === sh.y && !activeEffectsRef.current.shield) {
        loseLife();
      }

      return { ...monster, pos: target };
    }));
  }, [levelIndex, loseLife]);

  return {
    gameState,
    level,
    snake,
    fruit,
    monsters,
    powerUp,
    score,
    lives,
    fruitsEatenInLevel,
    activeEffects,
    startGame,
    handleInput,
    nextLevel,
    setGameState,
  };
}
