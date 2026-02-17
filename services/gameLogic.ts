import { CellData, Direction, GridState, PipeType } from "../types";
import { PIPE_CONNECTIONS } from "../constants";
import { v4 as uuidv4 } from 'uuid';

// Helper: Get bitmask for a cell given its type and rotation
export const getCellConnections = (type: PipeType, rotation: number): number => {
  const baseMask = PIPE_CONNECTIONS[type];
  // Rotate bitmask: (mask << r) | (mask >> (4-r))
  // We handle 4 bits (nibble) for N, E, S, W
  let mask = baseMask;
  for (let i = 0; i < rotation; i++) {
    const isMsbSet = (mask & 8) !== 0; // Check West bit
    mask = ((mask << 1) & 0xF) | (isMsbSet ? 1 : 0);
  }
  return mask;
};

// Check if two cells connect
export const areConnected = (cellA: CellData, cellB: CellData): boolean => {
  const maskA = getCellConnections(cellA.type, cellA.rotation);
  const maskB = getCellConnections(cellB.type, cellB.rotation);

  // Determine relative direction of B from A
  const dx = cellB.x - cellA.x;
  const dy = cellB.y - cellA.y;

  if (Math.abs(dx) + Math.abs(dy) !== 1) return false; // Not neighbors

  let dirToB: Direction;
  let dirToA: Direction;

  if (dy === -1) { dirToB = Direction.NORTH; dirToA = Direction.SOUTH; }
  else if (dx === 1) { dirToB = Direction.EAST; dirToA = Direction.WEST; }
  else if (dy === 1) { dirToB = Direction.SOUTH; dirToA = Direction.NORTH; }
  else { dirToB = Direction.WEST; dirToA = Direction.EAST; }

  const aConnects = (maskA & (1 << dirToB)) !== 0;
  const bConnects = (maskB & (1 << dirToA)) !== 0;

  return aConnects && bConnects;
};

// Calculate Flow (BFS)
export const calculateFlow = (cells: CellData[], sourceId: string): Set<string> => {
  const energized = new Set<string>();
  const queue: string[] = [sourceId];
  energized.add(sourceId);

  // Map for easy access
  const cellMap = new Map<string, CellData>();
  cells.forEach(c => cellMap.set(c.id, c));
  
  // Spatial map for neighbors
  const gridMap: Record<string, CellData> = {};
  cells.forEach(c => gridMap[`${c.x},${c.y}`] = c);

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const current = cellMap.get(currentId);
    if (!current) continue;

    const neighbors = [
      { x: current.x, y: current.y - 1 }, // North
      { x: current.x + 1, y: current.y }, // East
      { x: current.x, y: current.y + 1 }, // South
      { x: current.x - 1, y: current.y }, // West
    ];

    for (const n of neighbors) {
      const neighbor = gridMap[`${n.x},${n.y}`];
      if (neighbor && !energized.has(neighbor.id)) {
        if (areConnected(current, neighbor)) {
          energized.add(neighbor.id);
          queue.push(neighbor.id);
        }
      }
    }
  }

  return energized;
};

// Generate Procedural Level
export const generateLevel = (level: number): GridState => {
  // Scale grid size with level, max 10x10
  const size = Math.min(4 + Math.floor((level - 1) / 2), 10);
  const width = size;
  const height = size;

  const cells: CellData[] = [];
  
  // Initialize empty grid
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      cells.push({
        id: uuidv4(),
        x,
        y,
        type: PipeType.STRAIGHT, // Placeholder
        rotation: 0,
        isSource: false,
        isSink: false,
        isEnergized: false,
      });
    }
  }

  // 1. Pick Source and Sink on edges (opposite sides for simplicity usually, but random is fun)
  // For FluxLink, lets keep Source Top-Left and Sink Bottom-Right for clear progression, 
  // or random positions on the perimeter.
  // Let's do random perimeter.
  
  const getPerimeterCoord = (): {x: number, y: number} => {
    const side = Math.floor(Math.random() * 4);
    if (side === 0) return { x: Math.floor(Math.random() * width), y: 0 }; // Top
    if (side === 1) return { x: width - 1, y: Math.floor(Math.random() * height) }; // Right
    if (side === 2) return { x: Math.floor(Math.random() * width), y: height - 1 }; // Bottom
    return { x: 0, y: Math.floor(Math.random() * height) }; // Left
  };

  const startPos = { x: 0, y: 0 };
  const endPos = { x: width - 1, y: height - 1 };

  // Helper to find index
  const idx = (x: number, y: number) => y * width + x;

  // 2. Create a Valid Path (Random Walk with Backtracking or just simple Walk)
  // We use a simple Randomized DFS to carve a path.
  const visited = new Set<string>();
  const path: {x: number, y: number}[] = [];
  
  const carvePath = (curr: {x: number, y: number}): boolean => {
    path.push(curr);
    visited.add(`${curr.x},${curr.y}`);

    if (curr.x === endPos.x && curr.y === endPos.y) return true;

    const neighbors = [
      { x: curr.x, y: curr.y - 1 },
      { x: curr.x + 1, y: curr.y },
      { x: curr.x, y: curr.y + 1 },
      { x: curr.x - 1, y: curr.y },
    ].filter(n => n.x >= 0 && n.x < width && n.y >= 0 && n.y < height && !visited.has(`${n.x},${n.y}`));

    // Shuffle neighbors
    for (let i = neighbors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [neighbors[i], neighbors[j]] = [neighbors[j], neighbors[i]];
    }

    for (const next of neighbors) {
      if (carvePath(next)) return true;
    }

    path.pop();
    return false;
  };

  carvePath(startPos);

  // 3. Assign Pipe Types based on the path
  for (let i = 0; i < path.length; i++) {
    const curr = path[i];
    const prev = i > 0 ? path[i - 1] : null;
    const next = i < path.length - 1 ? path[i + 1] : null;

    const cellIndex = idx(curr.x, curr.y);
    const cell = cells[cellIndex];

    if (!prev && next) {
      // Source
      cell.isSource = true;
      // Point towards next
      if (next.y < curr.y) { cell.type = PipeType.CAP; cell.rotation = 0; } // N
      else if (next.x > curr.x) { cell.type = PipeType.CAP; cell.rotation = 1; } // E
      else if (next.y > curr.y) { cell.type = PipeType.CAP; cell.rotation = 2; } // S
      else { cell.type = PipeType.CAP; cell.rotation = 3; } // W
    } else if (prev && !next) {
      // Sink
      cell.isSink = true;
      // Point towards prev (to accept flow)
      if (prev.y < curr.y) { cell.type = PipeType.CAP; cell.rotation = 0; }
      else if (prev.x > curr.x) { cell.type = PipeType.CAP; cell.rotation = 1; }
      else if (prev.y > curr.y) { cell.type = PipeType.CAP; cell.rotation = 2; }
      else { cell.type = PipeType.CAP; cell.rotation = 3; }
    } else if (prev && next) {
      // Intermediate
      const dx1 = prev.x - curr.x;
      const dy1 = prev.y - curr.y;
      const dx2 = next.x - curr.x;
      const dy2 = next.y - curr.y;
      
      // Determine type
      // If straight line: dx1 == -dx2, dy1 == -dy2
      if (dx1 === -dx2 && dy1 === -dy2) {
        cell.type = PipeType.STRAIGHT;
        // Align rotation
        if (dy1 !== 0) cell.rotation = 0; // Vertical
        else cell.rotation = 1; // Horizontal
      } else {
        cell.type = PipeType.ELBOW;
        // Determine rotation for elbow
        // 0: N-E, 1: E-S, 2: S-W, 3: W-N
        // Check which neighbors we have
        const hasN = (dy1 === -1 || dy2 === -1);
        const hasE = (dx1 === 1 || dx2 === 1);
        const hasS = (dy1 === 1 || dy2 === 1);
        const hasW = (dx1 === -1 || dx2 === -1);

        if (hasN && hasE) cell.rotation = 0;
        else if (hasE && hasS) cell.rotation = 1;
        else if (hasS && hasW) cell.rotation = 2;
        else if (hasW && hasN) cell.rotation = 3;
      }
    }
  }

  // 4. Fill the rest with random pipes
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (!cell.isSource && !cell.isSink && !path.some(p => p.x === cell.x && p.y === cell.y)) {
      const types = [PipeType.STRAIGHT, PipeType.ELBOW, PipeType.TEE, PipeType.CROSS];
      cell.type = types[Math.floor(Math.random() * types.length)];
      cell.rotation = Math.floor(Math.random() * 4);
    }
  }

  // 5. Scramble Rotations (except maybe Source if we want it fixed, but rotating source is okay too if UI supports it.
  // Requirement says "user clicks to rotate".
  // Let's scramble ALL rotations to ensure puzzle needs solving.
  // However, for Source/Sink using CAP type, rotation matters for initial flow direction.
  // We can leave source/sink correctly oriented initially to give a hint, or randomize them too.
  // Let's randomize everything for difficulty, but ensure generated path WAS valid.
  
  cells.forEach(c => {
    // Keep internal path consistency in mind? No, just purely random rotation now.
    // The path exists geometrically, user just needs to align it.
    c.rotation = Math.floor(Math.random() * 4);
  });

  return {
    width,
    height,
    cells,
    sourceId: cells[idx(startPos.x, startPos.y)].id,
    sinkId: cells[idx(endPos.x, endPos.y)].id,
  };
};
