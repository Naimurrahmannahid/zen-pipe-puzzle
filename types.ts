export enum Direction {
  NORTH = 0,
  EAST = 1,
  SOUTH = 2,
  WEST = 3,
}

export enum PipeType {
  STRAIGHT = 'STRAIGHT',
  ELBOW = 'ELBOW',
  TEE = 'TEE',
  CROSS = 'CROSS',
  CAP = 'CAP',
}

export interface CellData {
  id: string;
  x: number;
  y: number;
  type: PipeType;
  rotation: number; // 0, 1, 2, 3 (x90 degrees)
  isSource: boolean;
  isSink: boolean;
  isEnergized: boolean; // Part of the active flow from source
  isFixed?: boolean; // Cannot be rotated (optional challenge)
}

export interface GridState {
  width: number;
  height: number;
  cells: CellData[];
  sourceId: string;
  sinkId: string;
}

export interface GameStats {
  level: number;
  score: number;
  moves: number;
  isPaused: boolean;
  isGameOver: boolean;
}
