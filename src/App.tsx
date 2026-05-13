import React, { useEffect, useRef, useState } from 'react';
import { useGameLogic } from './game/useGameLogic';
import { GameBoard } from './game/GameBoard';
import { Direction, GameState } from './game/types';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Play, Trophy, Shield } from 'lucide-react';

export default function App() {
  const {
    gameState, level, snake, fruit, monsters, powerUp,
    score, lives, activeEffects, fruitsEatenInLevel,
    startGame, handleInput, nextLevel, setGameState
  } = useGameLogic();

  // Swipe detection ref
  const touchStartRef = useRef<{ x: number, y: number } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrows
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
      }
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          handleInput(Direction.UP);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          handleInput(Direction.DOWN);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          handleInput(Direction.LEFT);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          handleInput(Direction.RIGHT);
          break;
        case 'p':
        case 'P':
          if (gameState === GameState.PLAYING) setGameState(GameState.PAUSED);
          else if (gameState === GameState.PAUSED) setGameState(GameState.PLAYING);
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput, gameState, setGameState]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || gameState !== GameState.PLAYING) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (Math.abs(dx) > 30) {
        handleInput(dx > 0 ? Direction.RIGHT : Direction.LEFT);
        touchStartRef.current = null;
      }
    } else {
      if (Math.abs(dy) > 30) {
        handleInput(dy > 0 ? Direction.DOWN : Direction.UP);
        touchStartRef.current = null;
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  return (
    <div className="w-full h-[100dvh] bg-[#0A0C0A] text-[#C7F0D8] font-tech flex flex-col overflow-hidden border-4 border-[#1A1F1A] select-none"
         onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
      
      <header className="h-16 border-b-2 border-[#1A1F1A] bg-[#0F120F] flex items-center justify-between px-2 md:px-6 shrink-0">
        <div className="flex items-center gap-2 md:gap-4">
          <div className="w-6 h-6 md:w-8 md:h-8 bg-[#C7F0D8] flex items-center justify-center">
            <div className="w-3 h-3 md:w-4 md:h-4 bg-[#0A0C0A]"></div>
          </div>
          <div>
            <h1 className="text-sm md:text-xl font-bold tracking-tighter uppercase text-[#C7F0D8] leading-none">Snake Hunter: Retro Survival</h1>
            <p className="text-[8px] md:text-[10px] opacity-60 uppercase">v2.0.48 // Experimental Build</p>
          </div>
        </div>
        <div className="flex gap-4 md:gap-8">
          <div className="text-right">
            <p className="text-[8px] md:text-[10px] uppercase opacity-50">Current Score</p>
            <p className="text-sm md:text-xl font-bold text-[#4ADE80] font-retro">{score.toString().padStart(6, '0')}</p>
          </div>
          <div className="text-right border-l border-[#1A1F1A] pl-4 md:pl-8">
            <p className="text-[8px] md:text-[10px] uppercase opacity-50">Lives</p>
            <p className="text-sm md:text-xl font-bold text-[#FFD700] font-retro">{lives}</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        
        <aside className="w-64 border-r-2 border-[#1A1F1A] bg-[#0F120F] p-4 flex flex-col gap-6 hidden md:flex shrink-0 overflow-y-auto overflow-x-hidden">
          <div>
            <h2 className="text-xs font-bold mb-3 border-b border-[#1A1F1A] pb-1 uppercase opacity-80">Story: Zone Progress</h2>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${level?.id > 1 ? 'bg-[#4ADE80]' : level?.id === 1 ? 'bg-[#4ADE80] animate-pulse shadow-[0_0_8px_#4ADE80]' : 'bg-gray-500 opacity-30'}`}></div>
                <span className={`text-[11px] uppercase ${level?.id === 1 ? 'font-bold text-[#C7F0D8]' : ''}`}>Forest Zone</span>
                {level?.id > 1 && <span className="ml-auto text-[10px] opacity-40 uppercase">Complete</span>}
                {level?.id === 1 && <span className="ml-auto text-[10px] text-[#4ADE80]">Active</span>}
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${level?.id > 2 ? 'bg-[#4ADE80]' : level?.id === 2 ? 'bg-[#4ADE80] animate-pulse shadow-[0_0_8px_#4ADE80]' : 'bg-gray-500 opacity-30'}`}></div>
                <span className={`text-[11px] uppercase ${level?.id === 2 ? 'font-bold text-[#C7F0D8]' : level?.id < 2 ? 'opacity-30' : ''}`}>Cave Zone</span>
                {level?.id > 2 && <span className="ml-auto text-[10px] opacity-40 uppercase">Complete</span>}
                {level?.id === 2 && <span className="ml-auto text-[10px] text-[#4ADE80]">Active</span>}
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${level?.id > 3 ? 'bg-[#4ADE80]' : level?.id === 3 ? 'bg-[#4ADE80] animate-pulse shadow-[0_0_8px_#4ADE80]' : 'bg-gray-500 opacity-30'}`}></div>
                <span className={`text-[11px] uppercase ${level?.id === 3 ? 'font-bold text-[#C7F0D8]' : level?.id < 3 ? 'opacity-30' : ''}`}>Lava Zone</span>
                {level?.id > 3 && <span className="ml-auto text-[10px] opacity-40 uppercase">Complete</span>}
                {level?.id === 3 && <span className="ml-auto text-[10px] text-[#4ADE80]">Active</span>}
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${level?.id > 4 ? 'bg-[#4ADE80]' : level?.id === 4 ? 'bg-[#4ADE80] animate-pulse shadow-[0_0_8px_#4ADE80]' : 'bg-gray-500 opacity-30'}`}></div>
                <span className={`text-[11px] uppercase ${level?.id === 4 ? 'font-bold text-[#C7F0D8]' : level?.id < 4 ? 'opacity-30' : ''}`}>Cyber Zone</span>
                {level?.id > 4 && <span className="ml-auto text-[10px] opacity-40 uppercase">Complete</span>}
                {level?.id === 4 && <span className="ml-auto text-[10px] text-[#4ADE80]">Active</span>}
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${level?.id === 5 ? 'bg-[#F87171] animate-pulse shadow-[0_0_8px_#F87171]' : 'bg-gray-500 opacity-30'}`}></div>
                <span className={`text-[11px] uppercase ${level?.id === 5 ? 'font-bold text-[#F87171]' : 'opacity-30'}`}>Final Arena</span>
                {level?.id === 5 && <span className="ml-auto text-[10px] text-[#F87171]">Warning</span>}
              </div>
            </div>
          </div>

          <div className="flex-1">
            <h2 className="text-xs font-bold mb-3 border-b border-[#1A1F1A] pb-1 uppercase opacity-80">Entity Log</h2>
            <div className="text-[10px] space-y-2 font-mono leading-tight">
              <p className="text-[#4ADE80]">&gt; Snake size: {snake.length} units</p>
              <p className="text-[#4ADE80]">&gt; Speed: {Math.max(1.0, 1 + fruitsEatenInLevel * 0.05).toFixed(1)}x</p>
              {monsters.map((m, i) => (
                 <React.Fragment key={i}>
                   <p className="text-[#FB923C]">&gt; Alert: Monster detected</p>
                   <p className="text-[#FB923C]">&gt; Type: {m.type}</p>
                 </React.Fragment>
              ))}
              {monsters.length > 0 && <p className="text-[#F87171]">&gt; Danger: Active</p>}
              <p className="opacity-40 italic mt-2">// Recalibrating sensor path...</p>
            </div>
          </div>

          <div className="p-3 bg-[#1A1F1A] rounded border border-[#2A2F2A]">
            <h3 className="text-[10px] uppercase mb-2">Active Power-ups</h3>
            <div className="grid grid-cols-4 gap-2">
              <div className={`h-8 border ${activeEffects.shield ? 'border-[#3b82f6] bg-[#3b82f6]/10' : 'border-[#1A1F1A] opacity-20'} flex items-center justify-center`} title="Shield">
                 <Shield size={14} className={activeEffects.shield ? "text-[#3b82f6] animate-pulse" : "text-white"} />
              </div>
              <div className={`h-8 border ${activeEffects.freeze ? 'border-[#06b6d4] bg-[#06b6d4]/10' : 'border-[#1A1F1A] opacity-20'} flex items-center justify-center`} title="Freeze">
                 <div className={`w-2 h-2 ${activeEffects.freeze ? 'bg-[#06b6d4] animate-pulse' : 'bg-white'}`}></div>
              </div>
              <div className={`h-8 border ${activeEffects.double ? 'border-[#eab308] bg-[#eab308]/10' : 'border-[#1A1F1A] opacity-20'} flex items-center justify-center text-[8px] font-bold`} title="Double">
                 {activeEffects.double ? <span className="text-[#eab308] animate-pulse">2x</span> : <span className="text-white">2x</span>}
              </div>
              <div className={`h-8 border ${activeEffects.magnet ? 'border-[#a855f7] bg-[#a855f7]/10' : 'border-[#1A1F1A] opacity-20'} flex items-center justify-center`} title="Magnet">
                 <div className={`w-2 h-2 ${activeEffects.magnet ? 'bg-[#a855f7] animate-pulse' : 'bg-white'}`}></div>
              </div>
            </div>
          </div>
        </aside>

        <section className="flex-1 relative bg-[#050605] p-2 md:p-6 flex flex-col min-w-0">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
            <div className="flex gap-4">
              <div className="px-3 py-1 bg-[#1A1F1A] border border-[#2A2F2A] rounded">
                <span className="text-[10px] uppercase opacity-60 mr-2">Zone:</span>
                <span className="text-[10px] uppercase font-bold text-[#C7F0D8]">{level?.name || '...'}</span>
              </div>
              <div className="px-3 py-1 bg-[#1A1F1A] border border-[#2A2F2A] rounded">
                <span className="text-[10px] uppercase opacity-60 mr-2">Progression:</span>
                <span className="text-[10px] uppercase font-bold text-[#4ADE80]">{fruitsEatenInLevel} / {level?.fruitTarget || 0}</span>
              </div>
            </div>
            {level?.id === 5 && (
              <div className="text-[10px] uppercase bg-red-900/40 text-red-400 px-3 py-1 border border-red-500/50 animate-pulse">
                BOSS ARENA ACTIVE
              </div>
            )}
          </div>

          <div className="flex-1 border-4 border-[#1A1F1A] bg-[#0A0C0A] relative overflow-hidden flex items-center justify-center">
            
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#C7F0D8 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              {(gameState === GameState.PLAYING || gameState === GameState.PAUSED) && (
                 <GameBoard snake={snake} fruit={fruit} monsters={monsters} powerUp={powerUp} level={level} activeEffects={activeEffects} />
              )}
            </div>

            {/* OVERLAYS */}
            {gameState === GameState.MENU && (
              <div className="absolute inset-x-4 inset-y-4 md:inset-x-12 md:inset-y-12 bg-black/90 flex flex-col items-center justify-center border-2 border-[#4ADE80] rounded z-20 backdrop-blur-sm">
                 <h1 className="text-3xl md:text-5xl text-[#4ADE80] mb-8 text-center leading-snug font-retro">SNAKE HUNTER<br/><span className="text-sm md:text-xl text-[#C7F0D8] font-tech text-opacity-80">Retro Survival</span></h1>
                 <button onClick={() => startGame(0)} className="px-8 py-4 bg-[#4ADE80]/20 text-[#4ADE80] border border-[#4ADE80] rounded hover:bg-[#4ADE80]/40 transition-colors mb-4 animate-[pulse_2s_ease-in-out_infinite] uppercase font-bold tracking-widest text-sm">
                   Initialize Connection
                 </button>
                 <p className="text-[10px] md:text-xs text-[#C7F0D8] opacity-60 mt-8 text-center px-4 leading-relaxed max-w-sm">
                   Establish link to navigate the digital grid.<br/><br/>
                   [ARROW KEYS] or [SWIPE] to move.<br/>
                   Collect energy nodes. Evade corrupted sectors and entities.
                 </p>
              </div>
            )}

            {gameState === GameState.GAME_OVER && (
              <div className="absolute inset-x-4 inset-y-4 md:inset-x-12 md:inset-y-12 bg-[#0A0000]/90 flex flex-col items-center justify-center border-2 border-[#F87171] rounded z-20 backdrop-blur-sm">
                 <h1 className="text-4xl md:text-6xl text-[#F87171] mb-2 uppercase font-retro tracking-wider animate-pulse">Critical Failure</h1>
                 <p className="text-[#C7F0D8] opacity-60 uppercase text-xs tracking-widest mb-8">Connection Lost</p>
                 <div className="text-xl text-white mb-8 font-retro">Score: <span className="text-[#FFD700]">{score}</span></div>
                 <button onClick={() => startGame(0)} className="px-8 py-4 bg-[#F87171]/20 text-[#F87171] border border-[#F87171] rounded hover:bg-[#F87171]/40 uppercase font-bold tracking-widest text-sm transition-colors">
                   Reboot System
                 </button>
              </div>
            )}

            {gameState === GameState.LEVEL_COMPLETE && (
              <div className="absolute inset-x-4 inset-y-4 md:inset-x-12 md:inset-y-12 bg-[#000A15]/90 flex flex-col items-center justify-center border-2 border-[#60A5FA] rounded z-20 backdrop-blur-sm">
                 <h1 className="text-3xl md:text-5xl text-[#60A5FA] mb-2 uppercase font-retro tracking-wider">Zone Cleared!</h1>
                 <p className="text-[#C7F0D8] opacity-60 uppercase text-xs tracking-widest mb-8">Sector Secured</p>
                 <div className="text-sm md:text-base text-white mb-8 text-center max-w-md leading-relaxed opacity-80">
                   You survived the {level.name}. Now descending deeper into the digital realm...
                 </div>
                 <button onClick={nextLevel} className="px-8 py-4 bg-[#60A5FA]/20 text-[#60A5FA] border border-[#60A5FA] rounded hover:bg-[#60A5FA]/40 uppercase flex items-center gap-3 font-bold tracking-widest text-sm transition-colors">
                   <Play size={16} /> Enter Next Zone
                 </button>
              </div>
            )}

            {gameState === GameState.VICTORY && (
              <div className="absolute inset-x-4 inset-y-4 md:inset-x-12 md:inset-y-12 bg-[#1A1A05]/90 flex flex-col items-center justify-center border-2 border-[#FFD700] rounded z-20 backdrop-blur-sm">
                 <h1 className="text-3xl md:text-5xl text-[#FFD700] mb-2 uppercase flex items-center gap-4 font-retro tracking-wider"><Trophy size={40} className="hidden md:block"/> SYSTEM CONQUERED!</h1>
                 <p className="text-[#C7F0D8] opacity-60 uppercase text-xs tracking-widest mb-8">Legendary Status Achieved</p>
                 <p className="text-sm text-[#4ADE80] text-center px-8 mb-8 max-w-md">
                   You have bypassed all security zones and become the Legendary Neon Serpent!
                 </p>
                 <div className="text-xl text-white mb-8 font-retro">Final Score: <span className="text-[#FFD700]">{score}</span></div>
                 <button onClick={() => startGame(0)} className="px-8 py-4 bg-[#FFD700]/20 text-[#FFD700] border border-[#FFD700] rounded hover:bg-[#FFD700]/40 uppercase font-bold tracking-widest text-sm transition-colors">
                   Play Again
                 </button>
              </div>
            )}

            {gameState === GameState.PAUSED && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
                <h1 className="text-4xl text-[#C7F0D8] mb-8 uppercase font-retro tracking-widest">PAUSED</h1>
                <button onClick={() => setGameState(GameState.PLAYING)} className="px-8 py-4 bg-transparent border border-[#C7F0D8] text-[#C7F0D8] rounded hover:bg-[#C7F0D8]/10 uppercase font-bold tracking-widest">
                  Resume
                </button>
              </div>
            )}

          </div>
          
          {/* Mobile controls overlay helper */}
          <div className="mt-4 grid grid-cols-3 gap-2 md:hidden">
            <div />
            <button onClick={(e) => { e.preventDefault(); handleInput(Direction.UP); }} className="p-4 bg-[#1A1F1A] border border-[#2A2F2A] rounded flex justify-center text-[#C7F0D8] active:bg-[#2A2F2A]"><ArrowUp size={20} /></button>
            <div />
            <button onClick={(e) => { e.preventDefault(); handleInput(Direction.LEFT); }} className="p-4 bg-[#1A1F1A] border border-[#2A2F2A] rounded flex justify-center text-[#C7F0D8] active:bg-[#2A2F2A]"><ArrowLeft size={20} /></button>
            <button onClick={(e) => { e.preventDefault(); handleInput(Direction.DOWN); }} className="p-4 bg-[#1A1F1A] border border-[#2A2F2A] rounded flex justify-center text-[#C7F0D8] active:bg-[#2A2F2A]"><ArrowDown size={20} /></button>
            <button onClick={(e) => { e.preventDefault(); handleInput(Direction.RIGHT); }} className="p-4 bg-[#1A1F1A] border border-[#2A2F2A] rounded flex justify-center text-[#C7F0D8] active:bg-[#2A2F2A]"><ArrowRight size={20} /></button>
          </div>

        </section>

        <aside className="w-64 border-l-2 border-[#1A1F1A] bg-[#0F120F] p-4 flex flex-col gap-6 hidden lg:flex shrink-0 overflow-y-auto">
          <div>
            <h2 className="text-xs font-bold mb-3 border-b border-[#1A1F1A] pb-1 uppercase opacity-80">Hunter Leaderboard</h2>
            <div className="space-y-3 font-tech">
              <div className="flex justify-between items-center text-[11px]">
                <span className="opacity-50 font-bold">01.</span>
                <span className="flex-1 ml-2">VIPER_99</span>
                <span className="text-[#FFD700]">45,900</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="opacity-50">02.</span>
                <span className="flex-1 ml-2">KOBRA_KAI</span>
                <span>32,150</span>
              </div>
              <div className="flex justify-between items-center text-[11px] bg-[#4ADE80]/10 border border-[#4ADE80]/30 px-1 py-0.5 mt-2">
                <span className="text-[#4ADE80] font-bold italic">--.</span>
                <span className="flex-1 ml-2 text-[#4ADE80] font-bold italic">YOU</span>
                <span className="text-[#4ADE80] font-bold">{score.toString().padStart(6, '0')}</span>
              </div>
            </div>
          </div>

          <div className="mt-auto flex-1 flex flex-col justify-end gap-6">
            <div>
              <h2 className="text-xs font-bold mb-3 border-b border-[#1A1F1A] pb-1 uppercase opacity-80">Intel: Monster Types</h2>
              <div className="space-y-2 font-tech">
                <div className="p-2 bg-[#0A0C0A] border border-[#1A1F1A] rounded">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-[#ff8800] flex-shrink-0"></div>
                    <div className="text-[9px]">
                      <p className="font-bold uppercase text-[#ff8800]">Blocker</p>
                      <p className="opacity-60 leading-tight">Intercepts energy path.</p>
                    </div>
                  </div>
                </div>
                <div className="p-2 bg-[#0A0C0A] border border-[#1A1F1A] rounded">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-[#ff0000] flex-shrink-0"></div>
                    <div className="text-[9px]">
                      <p className="font-bold uppercase text-[#ff0000]">Hunter</p>
                      <p className="opacity-60 leading-tight">Actively pursues host.</p>
                    </div>
                  </div>
                </div>
                <div className="p-2 bg-[#0A0C0A] border border-[#1A1F1A] rounded">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-[#aaaaff] flex-shrink-0"></div>
                    <div className="text-[9px]">
                      <p className="font-bold uppercase text-[#aaaaff]">Phantasm</p>
                      <p className="opacity-60 leading-tight">Teleports, ignores walls.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-24 border border-[#1A1F1A] bg-black p-2 overflow-hidden flex flex-col">
              <p className="text-[9px] uppercase opacity-40 mb-1">Motion Tracker</p>
              <div className="flex-1 flex items-end gap-[2px] px-1">
                 {/* Visual effect to mimic motion tracking */}
                 {Array.from({length: 12}).map((_, i) => (
                   <div key={i} className={`w-full ${Math.random() > 0.8 ? 'bg-red-500' : 'bg-[#4ADE80]'} transition-all duration-300`} 
                        style={{ height: `${Math.random() * 80 + 20}%`, opacity: Math.random() * 0.5 + 0.3 }}></div>
                 ))}
              </div>
            </div>
          </div>
        </aside>

      </main>

      <footer className="h-12 border-t-2 border-[#1A1F1A] bg-[#0F120F] flex items-center px-4 md:px-6 justify-between shrink-0">
        <div className="hidden md:flex gap-6 items-center text-[10px] uppercase tracking-wider">
          <div className="flex gap-2 items-center">
            <span className="bg-[#2A2F2A] px-2 py-0.5 rounded text-[#C7F0D8]">↑↓←→ / WASD</span>
            <span className="opacity-60">Move</span>
          </div>
          <div className="flex gap-2 items-center">
            <span className="bg-[#2A2F2A] px-2 py-0.5 rounded text-[#C7F0D8]">P</span>
            <span className="opacity-60">Pause</span>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-4 text-[8px] md:text-[10px] opacity-40 uppercase">
          <span>Local Connection: Stable</span>
          <span className="w-2 h-2 bg-[#4ADE80] rounded-full animate-pulse"></span>
          <span className="hidden sm:inline">System Active</span>
        </div>
      </footer>

    </div>
  );
}
