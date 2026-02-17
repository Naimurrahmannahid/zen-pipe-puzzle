import { PipeType } from "./types";

// Bitmasks for connections: North=1, East=2, South=4, West=8
export const PIPE_CONNECTIONS: Record<PipeType, number> = {
  [PipeType.CAP]: 0b0001,      // North
  [PipeType.STRAIGHT]: 0b0101, // North-South
  [PipeType.ELBOW]: 0b0011,    // North-East
  [PipeType.TEE]: 0b0111,      // North-East-South
  [PipeType.CROSS]: 0b1111,    // All
};

export const INITIAL_GRID_SIZE = 4;
export const MAX_GRID_SIZE = 10;
