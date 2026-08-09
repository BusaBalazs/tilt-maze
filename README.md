# Short Circuit — tilt-maze demo

A single-level, tilt-controlled maze game built as a polished demo:
React + Vite + Tailwind, Canvas rendering, custom 2D physics, no backend.

The maze reads as a live circuit board: copper traces the ball (a spark)
travels along, a dark substrate for everything else, junction vias where
the path turns or branches, and two component pads — IN (start) and
OUT (target) — to bridge.

## Run it

```
npm install
npm run dev      # local dev server
npm run build    # production build -> dist/
```

To actually test tilt controls, open the dev server on a phone (same
Wi-Fi, `npm run dev -- --host`, or deploy the `dist/` build) — desktop
browsers don't have motion sensors, so they'll always land on the
"no sensors" screen and fall back to arrow keys / WASD, which is by
design and useful for quick iteration.

## Where things live

- `src/game/maze.js` — the one hand-picked maze layout (a 13x23 block
  grid). It was generated offline with a seeded recursive-backtracker
  and solved/verified with a small script before being locked in —
  it's static at runtime, not regenerated per play.
- `src/game/physics.js` — acceleration -> velocity -> friction -> position.
  The three constants at the top (`ACCEL_GAIN`, `FRICTION`, `MAX_SPEED`)
  are the whole feel of the game; nudge those first if it plays too
  twitchy or too sluggish.
- `src/game/collision.js` — circle-vs-block collision + resolution.
- `src/game/deviceOrientation.js` — iOS permission flow, tilt reading
  with per-round calibration (zeroes on however the player is actually
  holding the phone), and the keyboard fallback.
- `src/components/GameCanvas.jsx` — owns the render loop; everything
  else is a normal React screen.
- `src/i18n/translations.js` — all copy, HU/EN, auto-detected from
  `navigator.language` with a manual switcher on every screen.

## Known tuning knobs, if it needs another pass

- `deviceOrientation.js`: `maxAngle` (default 20°) controls how far you
  need to tilt for full acceleration — lower it for a twitchier feel,
  raise it if it feels oversensitive.
- `physics.js`: see above.
- `maze.js`: swap in a different seed/cols/rows using the generator
  approach described in the file comment if a longer or shorter solve
  time is wanted (current solution is ~86 grid steps). `HAZARDS` there
  lists the 4 breached wall cells the ball can fall through — each one
  only ever bordered a single path cell before being opened, so moving
  them (or adding more the same way) never risks blocking the solution.
- `GameCanvas.jsx` → `COLORS` at the top of the file is the whole
  palette in one place — same cool blue-grey family as before, with
  brass now doing double duty as the copper-trace colour. The relief
  (bevel/shadow pass), junction vias, and board-edge details (corner
  mounting holes, silkscreen text) are all baked once per resize in
  `buildStaticLayer`, not per frame, so they're cheap to push further.
  Junction vias are placed automatically from the maze's own topology
  (anywhere the trace isn't a straight run) — no manual placement.
- Fall behaviour: `HAZARD_RADIUS` and `FALL_ANIM_MS` in `GameCanvas.jsx`
  control how forgiving the breach trigger is and how long the drop
  animation runs before the retry prompt appears.
