import React, { useRef, useEffect } from 'react';
import { Position, LevelConfig, MonsterType, PowerUpType } from './types';
import { BOARD_WIDTH, BOARD_HEIGHT, GRID_SIZE } from './constants';

interface GameBoardProps {
  snake: Position[];
  fruit: Position;
  monsters: { pos: Position; type: MonsterType }[];
  powerUp?: { pos: Position; type: PowerUpType; activeUntil: number } | null;
  level: LevelConfig;
  activeEffects: any;
}

export const GameBoard: React.FC<GameBoardProps> = ({ snake, fruit, monsters, powerUp, level, activeEffects }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear board
    ctx.fillStyle = level.theme.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lightly for retro feel
    ctx.strokeStyle = level.theme.wall;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.2;
    for (let x = 0; x <= BOARD_WIDTH; x++) {
      ctx.beginPath();
      ctx.moveTo(x * GRID_SIZE, 0);
      ctx.lineTo(x * GRID_SIZE, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= BOARD_HEIGHT; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * GRID_SIZE);
      ctx.lineTo(canvas.width, y * GRID_SIZE);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    // Draw border if hasWalls
    if (level.hasWalls) {
       ctx.strokeStyle = level.theme.wall;
       ctx.lineWidth = 4;
       ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
    }

    // Draw snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? level.theme.snakeHead : level.theme.snakeBody;
      if (activeEffects.shield && index === 0) {
        ctx.fillStyle = '#ffffff'; // White head if shielded
      }
      if (activeEffects.double && index % 2 === 0) {
        ctx.fillStyle = '#ffdf00'; // Gold glimmer for double
      }
      // Inner slight padding for pixel look
      ctx.fillRect(segment.x * GRID_SIZE + 1, segment.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);

      // Draw eyes on the head
      if (index === 0) {
        let dir = 'RIGHT'; 
        if (snake.length > 1) {
           if (snake[0].y < snake[1].y) dir = 'UP';
           else if (snake[0].y > snake[1].y) dir = 'DOWN';
           else if (snake[0].x < snake[1].x) dir = 'LEFT';
           else if (snake[0].x > snake[1].x) dir = 'RIGHT';
        }

        ctx.fillStyle = 'black';
        let eyeSize = 3;
        let ex1, ey1, ex2, ey2;
        if (dir === 'UP') {
          ex1 = segment.x * GRID_SIZE + 4; ey1 = segment.y * GRID_SIZE + 4;
          ex2 = segment.x * GRID_SIZE + GRID_SIZE - 7; ey2 = segment.y * GRID_SIZE + 4;
        } else if (dir === 'DOWN') {
          ex1 = segment.x * GRID_SIZE + 4; ey1 = segment.y * GRID_SIZE + GRID_SIZE - 7;
          ex2 = segment.x * GRID_SIZE + GRID_SIZE - 7; ey2 = segment.y * GRID_SIZE + GRID_SIZE - 7;
        } else if (dir === 'LEFT') {
          ex1 = segment.x * GRID_SIZE + 4; ey1 = segment.y * GRID_SIZE + 4;
          ex2 = segment.x * GRID_SIZE + 4; ey2 = segment.y * GRID_SIZE + GRID_SIZE - 7;
        } else {
          ex1 = segment.x * GRID_SIZE + GRID_SIZE - 7; ey1 = segment.y * GRID_SIZE + 4;
          ex2 = segment.x * GRID_SIZE + GRID_SIZE - 7; ey2 = segment.y * GRID_SIZE + GRID_SIZE - 7;
        }
        ctx.fillRect(ex1, ey1, eyeSize, eyeSize);
        ctx.fillRect(ex2, ey2, eyeSize, eyeSize);
      }
    });

    // Draw fruit (Apple)
    ctx.fillStyle = level.theme.fruit;
    ctx.beginPath();
    const cx = fruit.x * GRID_SIZE + GRID_SIZE / 2;
    const cy = fruit.y * GRID_SIZE + GRID_SIZE / 2;
    const r = GRID_SIZE / 2 - 2;
    
    // Apple body
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    
    // Apple stem
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(cx - 1, cy - r - 2, 2, 4);
    
    // Apple leaf
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy - r - 1, 3, 1.5, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();

    // Draw PowerUp if exists
    if (powerUp) {
      ctx.shadowBlur = 15;
      
      let pColor = '#fff';
      if (powerUp.type === PowerUpType.SHIELD) pColor = '#3b82f6'; // blue
      if (powerUp.type === PowerUpType.FREEZE) pColor = '#06b6d4'; // cyan
      if (powerUp.type === PowerUpType.DOUBLE) pColor = '#eab308'; // yellow
      
      ctx.shadowColor = pColor;
      ctx.fillStyle = pColor;
      
      ctx.beginPath();
      // Draw diamond shape
      const cx = powerUp.pos.x * GRID_SIZE + GRID_SIZE / 2;
      const cy = powerUp.pos.y * GRID_SIZE + GRID_SIZE / 2;
      const r = GRID_SIZE / 2 - 2;
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();
      
      ctx.shadowBlur = 0;
    }

    // Draw monsters
    monsters.forEach(m => {
      ctx.fillStyle = m.type === MonsterType.HUNTER ? '#ff0000' : m.type === MonsterType.GHOST ? '#aaaaff' : '#ff8800';
      if (m.type === MonsterType.GHOST) ctx.globalAlpha = 0.7;
      if (activeEffects.freeze) ctx.fillStyle = '#4488ff'; // Frozen look
      
      const mx = m.pos.x * GRID_SIZE;
      const my = m.pos.y * GRID_SIZE;
      
      // Draw spiked monster shape
      ctx.beginPath();
      ctx.moveTo(mx + GRID_SIZE/2, my + 2);
      ctx.lineTo(mx + GRID_SIZE - 2, my + GRID_SIZE - 2);
      ctx.lineTo(mx + 2, my + GRID_SIZE - 2);
      ctx.fill();
      
      ctx.globalAlpha = 1.0;
    });

  }, [snake, fruit, monsters, powerUp, level, activeEffects]);

  return (
    <canvas
      ref={canvasRef}
      width={BOARD_WIDTH * GRID_SIZE}
      height={BOARD_HEIGHT * GRID_SIZE}
      className="max-w-full aspect-auto rounded outline-2 outline-gray-800 shadow-[0_0_20px_rgba(0,0,0,0.5)] bg-black"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

