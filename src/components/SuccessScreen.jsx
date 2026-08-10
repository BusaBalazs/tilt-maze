import LanguageSwitcher from "./LanguageSwitcher";

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  const tenths = Math.floor((ms % 1000) / 100);
  return `${m}:${String(s).padStart(2, "0")}.${tenths}`;
}

export default function SuccessScreen({
  lang,
  onChangeLang,
  elapsedMs,
  onPlayAgain,
  t,
}) {
  return (
    <div className="relative w-full h-full grain vignette overflow-hidden stone-bg flex flex-col">
      <div className="relative z-10 flex justify-end px-5 pt-[calc(1rem+var(--safe-top))]">
        <LanguageSwitcher lang={lang} onChange={onChangeLang} />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
        {/* The case file itself -- the one deliberate paper surface in an
            otherwise cool, dark scene. */}
        <div
          className="case-paper relative w-full max-w-sm rounded-sm px-6 py-8 shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
          style={{ transform: "rotate(-0.6deg)" }}
        >
          <div
            className="relative select-none mb-6"
            style={{
              animation: "stampSlam 0.6s cubic-bezier(0.2,0.9,0.3,1.1) both",
            }}
          >
            <div
              className="stamp-text text-wax border-[6px] border-wax rounded-md px-6 py-3 text-3xl sm:text-4xl uppercase tracking-[0.14em] inline-block"
              style={{
                transform: "rotate(-8deg)",
                opacity: 0.88,
                boxShadow: "0 0 0 1px rgba(124,42,53,0.35) inset",
              }}
            >
              {t.caseClosedStamp}
            </div>
          </div>

          <h2
            className="font-display italic font-bold text-ink text-2xl sm:text-3xl mb-3"
            style={{ animation: "fadeUp 0.5s ease 0.35s both" }}
          >
            {t.successTitle}
          </h2>

          <p
            className="font-body text-ink/75 text-base leading-relaxed mb-6"
            style={{ animation: "fadeUp 0.5s ease 0.45s both" }}
          >
            {t.successBody}
          </p>

          <div
            className="stamp-text text-ink/60 text-xs tracking-[0.2em] uppercase mb-1"
            style={{ animation: "fadeUp 0.5s ease 0.55s both" }}
          >
            {t.successTime}
          </div>
          <div
            className="font-display font-bold text-ink text-4xl tabular-nums"
            style={{ animation: "fadeUp 0.5s ease 0.6s both" }}
          >
            {formatTime(elapsedMs)}
          </div>
        </div>
        <div className="flex flex-col items-center" style={{ animation: "fadeUp 0.5s ease 0.65s both" }}>
          <button
            type="button"
            onClick={onPlayAgain}
            className="stamp-text text-sm tracking-[0.2em] uppercase text-ink bg-brassLight px-8 py-3.5 rounded-sm border-2 border-brass shadow-[0_4px_0_0_#7a5c34] active:translate-y-1 active:shadow-none transition-all mt-8"
            style={{ animation: "fadeUp 0.5s ease 0.7s both" }}
          >
            {t.playAgain}
          </button>
          <a href="https://busabalazs.github.io/demo_prezentation/" className="stamp-text text-sm tracking-[0.2em] uppercase text-ink bg-brassLight px-8 py-3.5 rounded-sm border-2 border-brass shadow-[0_4px_0_0_#7a5c34] active:translate-y-1 active:shadow-none transition-all mt-8">
            {t.backTo}
          </a>
        </div>
      </div>
    </div>
  );
}
