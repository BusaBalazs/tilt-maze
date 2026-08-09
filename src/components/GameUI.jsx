function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function GameUI({ elapsedMs, controlMode, calibrating, t }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div className="flex items-center justify-between px-4 pt-[calc(0.75rem+var(--safe-top))]">
        <div className="stamp-text bg-night/70 border border-brass/50 text-brassLight text-[10px] tracking-[0.16em] uppercase px-3 py-1.5 rounded-sm backdrop-blur-sm">
          {controlMode === "keyboard" ? t.fallbackBadge : t.tiltBadge}
        </div>

        <div className="stamp-text bg-night/70 border border-brass/50 text-paper text-sm tabular-nums px-3 py-1.5 rounded-sm backdrop-blur-sm flex items-baseline gap-2">
          <span className="text-[9px] text-brassLight/80 tracking-[0.12em] uppercase">
            {t.timerLabel}
          </span>
          {formatTime(elapsedMs)}
        </div>
      </div>

      {calibrating && (
        <div className="absolute inset-0 flex items-center justify-center bg-night/55">
          <p className="stamp-text text-brassLight text-xs tracking-[0.2em] uppercase animate-pulse">
            {t.calibrating}
          </p>
        </div>
      )}
    </div>
  );
}
