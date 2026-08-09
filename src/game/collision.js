import { isWall } from "./maze";

// Resolves collisions between the ball (a circle) and any solid maze
// blocks (axis-aligned 1x1 squares) it overlaps. Mutates `ball` in place.
// Runs a few relaxation passes so corners (where two walls meet) resolve
// smoothly instead of jittering.
export function resolveCollisions(ball, radius) {
  for (let pass = 0; pass < 3; pass++) {
    const minCol = Math.floor(ball.x - radius);
    const maxCol = Math.floor(ball.x + radius);
    const minRow = Math.floor(ball.y - radius);
    const maxRow = Math.floor(ball.y + radius);

    let resolvedAny = false;

    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        if (!isWall(col, row)) continue;

        // Closest point on this block to the ball's centre.
        const closestX = Math.max(col, Math.min(ball.x, col + 1));
        const closestY = Math.max(row, Math.min(ball.y, row + 1));

        const dx = ball.x - closestX;
        const dy = ball.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq >= radius * radius) continue;

        const dist = Math.sqrt(distSq);
        resolvedAny = true;

        let nx, ny;
        if (dist > 1e-6) {
          nx = dx / dist;
          ny = dy / dist;
        } else {
          // Ball centre exactly on the block edge/corner -- push it back
          // toward the nearest cell centre it came from.
          nx = ball.x - (col + 0.5) > 0 ? 1 : -1;
          ny = 0;
        }

        const penetration = radius - dist;
        ball.x += nx * penetration;
        ball.y += ny * penetration;

        // Kill the velocity component pushing into the wall so the ball
        // slides along it instead of bouncing or sticking.
        const vDotN = ball.vx * nx + ball.vy * ny;
        if (vDotN < 0) {
          ball.vx -= vDotN * nx;
          ball.vy -= vDotN * ny;
        }
      }
    }

    if (!resolvedAny) break;
  }
}
