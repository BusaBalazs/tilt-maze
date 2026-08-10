function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function GameUI({ elapsedMs, remainingMs, controlMode, calibrating, t }) {
  const urgent = remainingMs <= 10000;
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div className="items-center px-4 pt-[calc(0.75rem+var(--safe-top))] flex justify-between">
        <div className="justify-self-start stamp-text bg-night/70 border border-brass/50 text-brassLight text-[10px] tracking-[0.16em] uppercase px-3 py-1.5 rounded-sm backdrop-blur-sm">
          {controlMode === "keyboard" ? t.fallbackBadge : t.tiltBadge}
        </div>

        <div
          className={[
            "justify-self-center stamp-text border text-sm tabular-nums px-3 py-1.5 rounded-sm backdrop-blur-sm flex items-baseline gap-2",
            urgent
              ? "bg-wax/20 border-wax text-paper animate-pulse"
              : "bg-night/70 border-brass/50 text-paper",
          ].join(" ")}
        >
          <span
            className={[
              "text-[9px] tracking-[0.12em] uppercase",
              urgent ? "text-wax" : "text-brassLight/80",
            ].join(" ")}
          >
            {/* {t.countdownLabel} */}
          </span>
          {formatTime(Math.max(0, remainingMs))}
        </div>

        {/* <div className="justify-self-end stamp-text bg-night/70 border border-brass/50 text-paper text-sm tabular-nums px-3 py-1.5 rounded-sm backdrop-blur-sm flex items-baseline gap-2">
          <span className="text-[9px] text-brassLight/80 tracking-[0.12em] uppercase">
            {t.timerLabel}
          </span>
          {formatTime(elapsedMs)}
        </div> */}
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
