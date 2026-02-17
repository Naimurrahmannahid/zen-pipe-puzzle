import React, { useMemo } from 'react';
import { PipeType } from '../types';

interface PipeProps {
  type: PipeType;
  rotation: number;
  isEnergized: boolean;
  isSource: boolean;
  isSink: boolean;
  onClick: () => void;
  size: number;
}

const Pipe: React.FC<PipeProps> = ({ 
  type, 
  rotation, 
  isEnergized, 
  isSource, 
  isSink, 
  onClick,
  size
}) => {
  
  // -- Geometry Definitions --
  const corePath = useMemo(() => {
    switch(type) {
      case PipeType.STRAIGHT: return "M 50 0 L 50 100";
      case PipeType.ELBOW:    return "M 50 0 Q 50 50 100 50";
      case PipeType.TEE:      return "M 50 0 L 50 50 L 50 100 M 50 50 L 100 50"; 
      case PipeType.CROSS:    return "M 50 0 L 50 100 M 0 50 L 100 50";
      case PipeType.CAP:      return "M 50 0 L 50 50"; 
      default: return "";
    }
  }, [type]);

  // Connectors/Flanges
  const connectors = useMemo(() => {
    const list: React.ReactNode[] = [];
    const flange = (x: number, y: number, rotate: number) => (
      <g transform={`translate(${x}, ${y}) rotate(${rotate})`}>
        {/* Depth Shadow underneath */}
        <path d="M -26 -2 L -26 8 L 26 8 L 26 -2" fill="#000" fillOpacity="0.8" />
        
        {/* Main Body (Hexagonal profile) */}
        <path d="M -24 -8 L 24 -8 L 26 0 L 24 8 L -24 8 L -26 0 Z" fill="url(#hub-gradient)" stroke="#0f172a" strokeWidth="1.5" />
        
        {/* Mechanical Detail: Grooves/Ridges */}
        <path d="M -22 -2 L 22 -2" stroke="#000" strokeWidth="1.5" strokeOpacity="0.7" />
        <path d="M -22 2 L 22 2" stroke="#000" strokeWidth="1.5" strokeOpacity="0.7" />
        
        {/* Top Specular Edge (Rim Light) */}
        <path d="M -22 -6 L 22 -6" stroke="#e2e8f0" strokeWidth="1" strokeOpacity="0.6" />

        {/* Industrial Bolts */}
        <circle cx="-18" cy="0" r="2.5" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
        <circle cx="18" cy="0" r="2.5" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
        <circle cx="0" cy="0" r="2" fill="#475569" stroke="#0f172a" strokeWidth="1" />
      </g>
    );

    // N: (50,0)
    if (type === PipeType.STRAIGHT || type === PipeType.ELBOW || type === PipeType.TEE || type === PipeType.CROSS || type === PipeType.CAP) {
       list.push(flange(50, 8, 0)); 
    }
    // S: (50,100)
    if (type === PipeType.STRAIGHT || type === PipeType.TEE || type === PipeType.CROSS) {
       list.push(flange(50, 92, 180));
    }
    // E: (100,50)
    if (type === PipeType.ELBOW || type === PipeType.TEE || type === PipeType.CROSS) {
       list.push(flange(92, 50, 90));
    }
    // W: (0,50)
    if (type === PipeType.CROSS) {
       list.push(flange(8, 50, -90));
    }

    return list;
  }, [type]);

  const rotationDeg = rotation * 90;
  const pipeOuterWidth = 44; 
  const pipeInnerWidth = 24; 
  
  return (
    <div 
      className="relative cursor-pointer transition-transform duration-200 ease-out active:scale-95 touch-none"
      style={{ 
        width: size, 
        height: size,
        transform: `rotate(${rotationDeg}deg)`
      }}
      onClick={onClick}
    >
      <svg 
        viewBox="0 0 100 100" 
        className="w-full h-full drop-shadow-xl"
        style={{ overflow: 'visible' }} 
      >
        {/* --- Layer 0: Ambient Occlusion / Shadow --- */}
        <path 
          d={corePath} 
          stroke="#000" 
          strokeWidth={pipeOuterWidth + 8} 
          fill="none" 
          strokeLinecap="butt"
          className="opacity-50 blur-[2px] translate-y-1"
        />

        {/* --- Layer 1: Pipe Casing (Metallic) --- */}
        <path 
          d={corePath} 
          stroke="url(#metal-gradient)" 
          strokeWidth={pipeOuterWidth} 
          fill="none" 
          strokeLinecap="butt"
        />
        {/* Edge Definition (Border) */}
        <path 
          d={corePath} 
          stroke="#0f172a" 
          strokeWidth={pipeOuterWidth} 
          fill="none" 
          strokeLinecap="butt"
          className="opacity-20"
        />
        
        {/* --- Layer 2: Inner Track (The Hollow) --- */}
        <path 
          d={corePath} 
          stroke="#020617" /* Blacker center for contrast */
          strokeWidth={pipeInnerWidth + 4} 
          fill="none" 
          strokeLinecap="round" 
        />
        {/* Inner rim/highlight */}
        <path 
          d={corePath} 
          stroke="#334155" 
          strokeWidth={pipeInnerWidth + 2} 
          fill="none" 
          strokeLinecap="round" 
        />
        <path 
          d={corePath} 
          stroke="#000000" 
          strokeWidth={pipeInnerWidth} 
          fill="none" 
          strokeLinecap="round" 
        />

        {/* --- Layer 3: The Energy Fluid --- */}
        {/* 1. Viscous Dark Fluid (Inactive) */}
        <path 
          d={corePath} 
          stroke="url(#viscous-fluid)" 
          strokeWidth={pipeInnerWidth - 4} 
          fill="none" 
          strokeLinecap="round"
          className="transition-colors duration-500"
        />
        
        {/* 2. Active Plasma Pattern */}
        <path 
          d={corePath} 
          stroke="url(#energy-pattern)" 
          strokeWidth={pipeInnerWidth - 2} 
          fill="none" 
          strokeLinecap="round"
          className={`transition-opacity duration-300 ${isEnergized ? 'opacity-100 neon-bloom' : 'opacity-0'}`}
        />
        
        {/* 3. White Hot Core Beam (Intensity) */}
        <path 
          d={corePath} 
          stroke="#ffffff" 
          strokeWidth={4} 
          fill="none" 
          strokeLinecap="round"
          className={`transition-opacity duration-300 ${isEnergized ? 'opacity-80' : 'opacity-0'}`}
        />
        
        {/* --- Layer 4: Glass Tube Reflection (Gloss) --- */}
        <path 
          d={corePath} 
          stroke="url(#glass-gradient)" 
          strokeWidth={pipeInnerWidth - 4} 
          fill="none" 
          strokeLinecap="round"
          className="opacity-70 pointer-events-none glass-shine"
        />
        {/* Sharp Specular Highlight */}
        <path 
          d={corePath} 
          stroke="white" 
          strokeWidth="2" 
          fill="none" 
          strokeLinecap="round"
          className="opacity-40 pointer-events-none"
          transform="translate(-6, -6)"
        />

        {/* --- Layer 5: Mechanical Connectors --- */}
        {connectors}

        {/* --- Layer 6: Central Hub --- */}
        <g>
          {/* Shadow */}
          <circle cx="50" cy="50" r="20" fill="#000" fillOpacity="0.5" />
          {/* Main Unit */}
          <circle cx="50" cy="50" r="18" fill="url(#hub-gradient)" stroke="#334155" strokeWidth="2" />
          
          {/* Detail Ring */}
          <circle cx="50" cy="50" r="14" fill="none" stroke="#64748b" strokeWidth="1" strokeDasharray="2 4" />
          
          {/* Viewport Frame */}
          <circle cx="50" cy="50" r="11" fill="#020617" stroke="#000" strokeWidth="1" />
          
          {/* Active Light Indicator */}
          <circle 
            cx="50" 
            cy="50" 
            r="9" 
            fill={isEnergized ? "#22d3ee" : "#0f172a"} 
            className={`transition-colors duration-300 ${isEnergized ? 'neon-bloom' : ''}`}
          />
          {/* Lens Reflection */}
          <path d="M 45 42 Q 50 38 55 42" stroke="white" strokeWidth="2" strokeOpacity="0.4" fill="none" />
        </g>

        {/* --- Source / Sink Holograms --- */}
        {isSource && (
           <g className="source-bloom pointer-events-none">
             <circle cx="50" cy="50" r="28" stroke="#10b981" strokeWidth="2" fill="none" strokeDasharray="3 3" className="animate-spin-slow opacity-100" />
             <circle cx="50" cy="50" r="32" stroke="#10b981" strokeWidth="1" fill="none" className="animate-pulse opacity-60" />
             <text x="50" y="55" textAnchor="middle" fontSize="10" fill="#10b981" fontWeight="bold" className="tracking-tighter">IN</text>
           </g>
        )}
        {isSink && (
           <g className="sink-bloom pointer-events-none">
             <circle cx="50" cy="50" r="28" stroke="#f43f5e" strokeWidth="2" fill="none" strokeDasharray="10 2" className="animate-spin-slow opacity-100" style={{ animationDirection: 'reverse' }} />
             <circle cx="50" cy="50" r="32" stroke="#f43f5e" strokeWidth="1" fill="none" className="animate-pulse opacity-60" />
             <text x="50" y="55" textAnchor="middle" fontSize="10" fill="#f43f5e" fontWeight="bold" className="tracking-tighter">OUT</text>
           </g>
        )}
      </svg>
    </div>
  );
};

export default React.memo(Pipe);