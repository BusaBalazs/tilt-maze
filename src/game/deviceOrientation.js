// Thin wrapper around DeviceOrientationEvent. Handles the iOS 13+
// explicit-permission dance, calibrates against whatever angle the
// player is naturally holding the phone at when the round starts, and
// exposes a simple getTilt() reading for the physics step to consume.
// Assumes the device is used in its natural portrait orientation, which
// matches the mobile-first, portrait-first brief.

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function isOrientationSupported() {
  return typeof window !== "undefined" && "DeviceOrientationEvent" in window;
}

export function requiresExplicitPermission() {
  return (
    isOrientationSupported() &&
    typeof window.DeviceOrientationEvent.requestPermission === "function"
  );
}

// Must be called from inside a user-gesture handler (e.g. a click) on iOS.
export async function requestOrientationPermission() {
  if (!isOrientationSupported()) return "unsupported";
  if (!requiresExplicitPermission()) return "granted";
  try {
    const result = await window.DeviceOrientationEvent.requestPermission();
    return result === "granted" ? "granted" : "denied";
  } catch (err) {
    return "denied";
  }
}

// maxAngle: how many degrees of tilt away from the calibrated neutral
// position count as "full tilt" (mapped to +/-1 before physics gain).
export function createTiltController(maxAngle = 20) {
  let baseBeta = 0;
  let baseGamma = 0;
  let curBeta = 0;
  let curGamma = 0;
  let calibrated = false;
  let receivedEvent = false;

  function handleEvent(e) {
    if (e.beta === null || e.gamma === null) return;
    receivedEvent = true;
    curBeta = e.beta;
    curGamma = e.gamma;
    if (!calibrated) {
      baseBeta = e.beta;
      baseGamma = e.gamma;
      calibrated = true;
    }
  }

  return {
    start() {
      window.addEventListener("deviceorientation", handleEvent, true);
    },
    stop() {
      window.removeEventListener("deviceorientation", handleEvent, true);
    },
    hasReceivedEvent() {
      return receivedEvent;
    },
    // Re-zero on the player's current hold angle -- call right before
    // gameplay starts so "neutral" means "however they're holding it".
    recalibrate() {
      calibrated = false;
    },
    getTilt() {
      const dGamma = curGamma - baseGamma; // left/right tilt -> x
      const dBeta = curBeta - baseBeta; // forward/back tilt -> y
      return {
        x: clamp(dGamma / maxAngle, -1.6, 1.6),
        y: clamp(dBeta / maxAngle, -1.6, 1.6),
      };
    },
  };
}

// Keyboard fallback: arrow keys / WASD produce the same-shaped tilt
// vector so the physics step doesn't need to know which control scheme
// is active.
export function createKeyboardController() {
  const keys = new Set();

  function onKeyDown(e) {
    keys.add(e.key.toLowerCase());
  }
  function onKeyUp(e) {
    keys.delete(e.key.toLowerCase());
  }

  return {
    start() {
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
    },
    stop() {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      keys.clear();
    },
    getTilt() {
      let x = 0;
      let y = 0;
      if (keys.has("arrowleft") || keys.has("a")) x -= 1;
      if (keys.has("arrowright") || keys.has("d")) x += 1;
      if (keys.has("arrowup") || keys.has("w")) y -= 1;
      if (keys.has("arrowdown") || keys.has("s")) y += 1;
      return { x, y };
    },
  };
}
