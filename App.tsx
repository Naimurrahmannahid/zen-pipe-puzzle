import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RotateCcw, Play, SkipForward, Volume2, VolumeX, Menu, Trophy, Settings } from 'lucide-react';
import Grid from './components/Grid';
import { generateLevel, calculateFlow } from './services/gameLogic';
import { poki } from './services/pokiService';
import { GridState } from './types';

// Simple Sound Manager
const playSound = (type: 'click' | 'win' | 'bgm') => {
  // Logic placeholder
};

const App: React.FC = () => {
  const [level, setLevel] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [grid, setGrid] = useState<GridState | null>(null);
  const [energized, setEnergized] = useState<Set<string>>(new Set());
  const [isGameOver, setIsGameOver] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showWinOverlay, setShowWinOverlay] = useState(false);
  const [moves, setMoves] = useState(0);

  // Initialize Game
  useEffect(() => {
    poki.init().then(() => {
      poki.gameplayStart();
    });
    startLevel(1);
    
    // Load highscore from localstorage
    const savedLevel = localStorage.getItem('flux_level');
    const savedScore = localStorage.getItem('flux_score');
    if (savedLevel) setLevel(parseInt(savedLevel));
    if (savedScore) setScore(parseInt(savedScore));

    return () => poki.gameplayStop();
  }, []);

  const startLevel = (lvl: number) => {
    setShowWinOverlay(false);
    setIsGameOver(false);
    setMoves(0);
    const newGrid = generateLevel(lvl);
    setGrid(newGrid);
    // Initial flow check
    const flow = calculateFlow(newGrid.cells, newGrid.sourceId);
    setEnergized(flow);
  };

  const handleRotate = useCallback((id: string) => {
    if (isGameOver || !grid) return;
    
    playSound('click');
    setMoves(m => m + 1);

    setGrid(prev => {
      if (!prev) return null;
      const newCells = prev.cells.map(cell => {
        if (cell.id === id) {
          return { ...cell, rotation: (cell.rotation + 1) % 4 };
        }
        return cell;
      });
      return { ...prev, cells: newCells };
    });
  }, [isGameOver, grid]);

  // Check flow when grid changes
  useEffect(() => {
    if (!grid) return;
    
    const flow = calculateFlow(grid.cells, grid.sourceId);
    setEnergized(flow);

    if (flow.has(grid.sinkId) && !isGameOver) {
      // WIN CONDITION
      handleWin();
    }
  }, [grid]);

  const handleWin = async () => {
    setIsGameOver(true);
    playSound('win');
    setShowWinOverlay(true);
    
    const points = Math.max(100 - moves, 10) * level;
    const newScore = score + points;
    setScore(newScore);
    
    localStorage.setItem('flux_level', (level + 1).toString());
    localStorage.setItem('flux_score', newScore.toString());

    // Small delay before commercial break option or next level
    setTimeout(async () => {
      await poki.commercialBreak();
      nextLevel();
    }, 2000); 
  };

  const nextLevel = () => {
    setLevel(l => l + 1);
    startLevel(level + 1);
  };

  const handleSkip = async () => {
    const success = await poki.rewardedBreak();
    if (success) {
      nextLevel();
    }
  };

  const resetLevel = () => {
    if (window.confirm("Restart this level?")) {
      startLevel(level);
    }
  };

  if (!grid) return <div className="bg-flux-bg h-screen flex items-center justify-center text-white">Loading Zen Pipe...</div>;

  return (
    <div className="flex flex-col h-screen w-screen bg-flux-bg text-slate-100 overflow-hidden font-sans">
      
      {/* Header - Enhanced visual separation */}
      <header className="h-16 border-b border-slate-700 bg-slate-900/80 flex items-center justify-between px-4 md:px-8 z-10 backdrop-blur-xl shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-900/50 border border-cyan-400/30">
            <RotateCcw className="w-5 h-5 text-white animate-spin-slow" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-cyan-400 drop-shadow-sm">
            ZEN <span className="text-cyan-400">PIPE</span> PUZZLE
          </h1>
        </div>
        
        <div className="flex items-center gap-8">
           <div className="hidden md:flex flex-col items-end">
             <span className="text-[10px] text-cyan-300/70 uppercase tracking-widest font-bold">Total Score</span>
             <span className="font-mono text-xl text-cyan-50 font-bold drop-shadow-md">{score.toLocaleString()}</span>
           </div>
           <div className="flex flex-col items-end">
             <span className="text-[10px] text-emerald-300/70 uppercase tracking-widest font-bold">Current Sector</span>
             <span className="font-mono text-xl text-emerald-400 font-bold drop-shadow-md">LVL {level}</span>
           </div>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 relative flex flex-col md:flex-row overflow-hidden bg-[radial-gradient(circle_at_center,_#0f172a_0%,_#020617_100%)]">
        
        {/* Sidebar Controls (Desktop) / Bottom Bar (Mobile) - Improved contrast */}
        <div className="order-2 md:order-1 md:w-24 bg-slate-900/60 border-t md:border-t-0 md:border-r border-slate-700/50 flex md:flex-col items-center justify-around md:justify-center gap-6 p-4 z-10 backdrop-blur-md">
          <button 
            onClick={() => setIsMuted(!isMuted)} 
            className="group p-3 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-slate-500 hover:bg-slate-700 transition-all text-slate-400 hover:text-white hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]"
            title="Toggle Sound"
          >
            {isMuted ? <VolumeX size={22} /> : <Volume2 size={22} />}
          </button>
          
          <div className="w-px h-8 bg-slate-700/50 md:w-8 md:h-px"></div>
          
          <button 
            onClick={resetLevel} 
            className="group p-3 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-rose-500/50 hover:bg-rose-950/30 transition-all text-slate-400 hover:text-rose-400 hover:shadow-[0_0_15px_rgba(244,63,94,0.2)]"
            title="Restart Level"
          >
            <RotateCcw size={22} className="group-hover:-rotate-180 transition-transform duration-500" />
          </button>
          
          <button 
            onClick={handleSkip} 
            className="group p-3 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-cyan-500/50 hover:bg-cyan-950/30 transition-all text-slate-400 hover:text-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]"
            title="Skip Level (Ad)"
          >
            <SkipForward size={22} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Grid Container */}
        <div className="order-1 md:order-2 flex-1 relative flex flex-col justify-center items-center overflow-hidden">
          
          {/* Background Ambient Glow */}
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_rgba(6,182,212,0.05)_0%,_transparent_70%)]"></div>

          {/* Game Grid with Transition */}
          <div className={`w-full h-full flex items-center justify-center transition-all duration-1000 ease-in-out transform ${showWinOverlay ? 'scale-90 opacity-30 blur-sm grayscale-[0.8]' : 'scale-100 opacity-100 blur-0 grayscale-0'}`}>
            <Grid grid={grid} energizedIds={energized} onRotate={handleRotate} />
          </div>
          
          {/* Win Overlay - Enhanced Typography and Colors */}
          <div 
            className={`absolute inset-0 z-20 flex items-center justify-center transition-all duration-500 bg-black/80 backdrop-blur-md ${showWinOverlay ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}
          >
            <div className={`flex flex-col items-center transform transition-all duration-700 delay-100 cubic-bezier(0.34, 1.56, 0.64, 1) ${showWinOverlay ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-20 opacity-0 scale-75'}`}>
              
              <div className="relative mb-8">
                <div className="absolute inset-0 bg-emerald-500/30 blur-[40px] rounded-full animate-pulse-fast"></div>
                <div className="relative p-8 rounded-full bg-gradient-to-tr from-slate-900 to-slate-800 border-2 border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                  <Trophy size={80} className="text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,1)]" />
                </div>
              </div>

              <h2 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-emerald-400 to-cyan-500 mb-2 tracking-tighter drop-shadow-2xl text-glow">
                COMPLETE
              </h2>
              
              <div className="h-1 w-24 bg-gradient-to-r from-transparent via-cyan-500 to-transparent mb-6 opacity-70"></div>

              <p className="text-cyan-100 mb-8 text-xl font-medium tracking-wide drop-shadow-md">
                Sector {level} Stabilized
              </p>
              
              <div className="flex items-center gap-3 bg-slate-900/50 border border-cyan-500/30 py-3 px-6 rounded-full shadow-[0_0_20px_rgba(6,182,212,0.1)]">
                 <div className="flex h-3 w-3 relative">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                 </div>
                 <span className="text-sm font-bold text-cyan-300 tracking-wider">INITIATING NEXT PROTOCOL...</span>
              </div>
            </div>
          </div>
        </div>
      </main>

    </div>
  );
};

export default App;