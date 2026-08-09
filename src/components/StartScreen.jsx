import LanguageSwitcher from "./LanguageSwitcher";
import { translations } from "../i18n/translations";

function SparkMark() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-6 drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
      aria-hidden="true"
    >
      {/* Chip outline with pin leads, echoing a real IC footprint */}
      <rect
        x="34"
        y="34"
        width="52"
        height="52"
        rx="6"
        fill="none"
        stroke="#a9803f"
        strokeWidth="1.6"
        opacity="0.85"
      />
      {[18, 40, 62, 84].map((pos) => (
        <g key={pos}>
          <line x1="34" y1={pos - 30 + 34} x2="20" y2={pos - 30 + 34} stroke="#a9803f" strokeWidth="1.6" opacity="0.6" />
          <line x1="86" y1={pos - 30 + 34} x2="100" y2={pos - 30 + 34} stroke="#a9803f" strokeWidth="1.6" opacity="0.6" />
          <line x1={pos - 30 + 34} y1="34" x2={pos - 30 + 34} y2="20" stroke="#a9803f" strokeWidth="1.6" opacity="0.6" />
          <line x1={pos - 30 + 34} y1="86" x2={pos - 30 + 34} y2="100" stroke="#a9803f" strokeWidth="1.6" opacity="0.6" />
        </g>
      ))}
      <g className="origin-center animate-[sparkPulse_2.2s_ease-in-out_infinite]">
        <path
          d="M65 40 L48 65 L58 65 L54 82 L74 55 L63 55 Z"
          fill="#cda866"
          stroke="#5c431f"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}

export default function StartScreen({ lang, onChangeLang, onStart, t }) {
  return (
    <div className="relative w-full h-full grain vignette overflow-hidden bg-night flex flex-col">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 50% 32%, rgba(169,128,63,0.14), transparent 60%), radial-gradient(ellipse 70% 40% at 50% 100%, rgba(90,110,130,0.10), transparent 60%), linear-gradient(180deg, #1a1e25 0%, #11141a 60%, #0a0c10 100%)",
        }}
        aria-hidden="true"
      />
      {/* Faint venetian-blind bars, echoing the case-file window */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(180deg, #9aa5b0 0 2px, transparent 2px 14px)",
        }}
        aria-hidden="true"
      />

      <div
        className="relative z-10 flex justify-between items-start px-5 pt-[calc(1rem+var(--safe-top))]"
      >
        <span className="stamp-text text-brass/70 text-[10px] tracking-[0.22em] pt-2">
          MemQRy
        </span>
        <LanguageSwitcher lang={lang} onChange={onChangeLang} />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 text-center">
        <p className="stamp-text text-brass text-xs sm:text-sm tracking-[0.3em] mb-4 uppercase">
          {t.caseFile}
        </p>

        <SparkMark />

        <h1 className="font-display italic font-bold text-paper text-4xl sm:text-5xl leading-tight mb-5 [text-wrap:balance]">
          {t.title}
        </h1>

        <p className="font-body text-parchment/85 text-base sm:text-lg leading-relaxed max-w-sm mb-8 [text-wrap:balance]">
          {t.tagline}
        </p>

        <button
          type="button"
          onClick={onStart}
          className="group relative stamp-text text-sm tracking-[0.2em] uppercase text-ink bg-brassLight px-9 py-3.5 rounded-sm border-2 border-brass shadow-[0_4px_0_0_#7a5c34,0_8px_18px_rgba(0,0,0,0.45)] active:translate-y-1 active:shadow-[0_1px_0_0_#7a5c34] transition-all duration-100"
        >
          {t.start}
        </button>

        <p className="font-body text-parchment/55 text-sm mt-7 max-w-xs flex items-center gap-2 justify-center">
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 shrink-0 opacity-80"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <rect x="7" y="2.5" width="10" height="19" rx="2" transform="rotate(-14 12 12)" />
          </svg>
          {t.instructionShort}
        </p>
      </div>

      <div className="relative z-10 pb-[calc(1rem+var(--safe-bottom))]" />
    </div>
  );
}
