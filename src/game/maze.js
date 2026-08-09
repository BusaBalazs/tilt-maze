// A single, hand-selected maze layout. Authored offline with a seeded
// recursive-backtracker generator, verified with a solver, then locked in
// here -- the maze is identical on every playthrough, per the
// "one handcrafted level" brief.
//
// Encoding: 1 = solid block (wall), 0 = open floor. The grid uses the
// classic "double resolution" trick -- path cells sit on odd rows/cols,
// walls between them sit on even rows/cols -- so every entry in the grid
// below is a literal square in world space. This gives the maze a
// blueprint / architectural-plan feel that fits the case-file aesthetic,
// and keeps collision detection to simple square-vs-circle checks.
//
// Solution length (shortest path, in grid steps): 86. Dead ends: 9.
// That comes out to roughly 60-110 seconds of careful rolling, which
// fits the "playable in 1-3 minutes" target once turning and a few
// wrong turns are factored in.
//
// Four of the wall blocks that sit directly beside the solution route
// have been breached into shallow pits (see HAZARDS below) -- a hair-
// trigger cell each, right off the correct corridor, that the ball can
// tip into and fall through. Each breach only ever bordered a single
// path cell before being opened, so it never creates a shortcut or a
// second route -- it's purely a "steer carefully here" pocket.

// prettier-ignore
export const MAZE_GRID = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,1,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,0,1,1,1,1,1,1,1,0,1],
  [1,0,0,0,1,0,0,0,0,0,1,0,1],
  [1,1,0,1,0,1,1,0,1,1,1,0,1],
  [1,0,1,0,0,0,0,0,1,0,0,0,1],
  [1,0,1,0,1,0,1,1,0,0,1,1,1],
  [1,0,0,0,1,0,0,0,1,0,1,0,1],
  [1,0,1,1,1,1,1,0,1,0,1,0,1],
  [1,0,1,0,0,0,1,0,1,0,1,0,1],
  [1,0,1,1,1,0,1,0,1,0,1,0,1],
  [1,0,0,0,1,0,1,0,1,0,0,0,1],
  [1,1,1,0,1,0,1,0,1,1,1,0,1],
  [1,0,1,0,0,0,1,0,0,0,0,0,1],
  [1,0,1,1,1,0,1,1,1,1,0,1,1],
  [1,0,0,0,1,0,0,0,0,0,1,0,1],
  [1,0,1,0,1,1,1,1,1,0,1,0,1],
  [1,0,1,0,1,0,0,0,0,0,1,0,1],
  [1,1,1,0,1,0,1,1,1,1,1,0,1],
  [1,0,0,0,1,0,1,0,0,0,1,0,1],
  [1,0,1,1,1,0,1,0,1,0,1,0,1],
  [1,0,0,0,0,0,0,0,1,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
];

export const GRID_H = MAZE_GRID.length;
export const GRID_W = MAZE_GRID[0].length;

// Start (A) and goal (B), given as a block-grid cell (always open floor).
export const START = { col: 1, row: 1 };
export const GOAL = { col: 11, row: 21 };

// Breached wall cells -- open floor, but stepping into one ends the
// round (see the fall-detection in GameCanvas).
export const HAZARDS = [
  { col: 2, row: 4 },
  { col: 4, row: 4 },
  { col: 8, row: 6 },
  { col: 10, row: 14 },
];

export function isWall(col, row) {
  if (row < 0 || row >= GRID_H || col < 0 || col >= GRID_W) return true;
  return MAZE_GRID[row][col] === 1;
}

export function isHazard(col, row) {
  return HAZARDS.some((h) => h.col === col && h.row === row);
}

// World-space helper: 1 grid unit == 1 wall/path block.
export function cellCenter(col, row) {
  return { x: col + 0.5, y: row + 0.5 };
}
