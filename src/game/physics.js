// Custom, dependency-free 2D physics for the ball. Deliberately simple:
// tilt drives acceleration, acceleration accumulates into velocity,
// velocity (minus friction) moves the ball. No physics engine needed
// for a single rolling circle.

export const BALL_RADIUS = 0.30; // in grid units (1 unit == 1 maze block)

const ACCEL_GAIN = 18; // how strongly tilt translates into acceleration
const FRICTION = 3.2; // damping per second (higher = grippier floor)
const MAX_SPEED = 6.5; // grid units / second

export function createBallState(x, y) {
  return { x, y, vx: 0, vy: 0 };
}

// tiltX/tiltY are normalized-ish tilt inputs, roughly in [-1, 1] but can
// exceed that slightly at steep angles -- callers are expected to have
// already clamped/scaled them.
export function stepPhysics(ball, tiltX, tiltY, dt) {
  // Acceleration from tilt.
  const ax = tiltX * ACCEL_GAIN;
  const ay = tiltY * ACCEL_GAIN;

  ball.vx += ax * dt;
  ball.vy += ay * dt;

  // Friction / damping, exponential decay so it feels like rolling
  // resistance rather than an abrupt brake.
  const damping = Math.exp(-FRICTION * dt);
  ball.vx *= damping;
  ball.vy *= damping;

  // Clamp to a maximum speed so the ball stays controllable.
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > MAX_SPEED) {
    const scale = MAX_SPEED / speed;
    ball.vx *= scale;
    ball.vy *= scale;
  }

  // Snap out tiny velocities so the ball actually comes to rest instead
  // of drifting forever at imperceptible speed.
  if (Math.abs(ball.vx) < 0.001) ball.vx = 0;
  if (Math.abs(ball.vy) < 0.001) ball.vy = 0;

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
}
