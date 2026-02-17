import React, { useEffect, useState, useRef } from 'react';
import { GridState, CellData } from '../types';
import Pipe from './Pipe';

interface GridProps {
  grid: GridState;
  energizedIds: Set<string>;
  onRotate: (id: string) => void;
}

const Grid: React.FC<GridProps> = ({ grid, energizedIds, onRotate }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cellSize, setCellSize] = useState(50);

  // Responsive sizing logic
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      const { clientWidth, clientHeight } = containerRef.current;
      const availableSize = Math.min(clientWidth, clientHeight);
      const newSize = Math.floor((availableSize - 40) / Math.max(grid.width, grid.height));
      setCellSize(newSize);
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [grid.width, grid.height]);

  return (
    <div 
      ref={containerRef}
      className="flex-1 flex items-center justify-center p-4 w-full h-full overflow-hidden"
    >
      <div 
        className="grid gap-0 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] p-4 border border-slate-800/80 relative transition-all duration-500"
        style={{
          gridTemplateColumns: `repeat(${grid.width}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${grid.height}, ${cellSize}px)`,
          backgroundColor: '#020617', // Slate-950 for deep contrast
        }}
      >
        {/* Background Pattern Layer */}
        <div className="absolute inset-0 pointer-events-none opacity-40 rounded-xl overflow-hidden" style={{
           backgroundImage: 'url(#grid-pattern)'
        }}></div>
        
        {/* Subtle Vignette */}
        <div className="absolute inset-0 pointer-events-none rounded-xl bg-[radial-gradient(transparent_0%,_rgba(2,6,23,0.8)_100%)]"></div>

        {/* Grid Cells */}
        {grid.cells.map((cell) => (
          <div key={cell.id} style={{ width: cellSize, height: cellSize }} className="z-10 relative">
            <Pipe
              size={cellSize}
              type={cell.type}
              rotation={cell.rotation}
              isEnergized={energizedIds.has(cell.id)}
              isSource={cell.isSource}
              isSink={cell.isSink}
              onClick={() => onRotate(cell.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Grid;