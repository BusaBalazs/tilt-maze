import LanguageSwitcher from "./LanguageSwitcher";

export default function PermissionScreen({
  lang,
  onChangeLang,
  status, // 'requesting' | 'denied' | 'nosensor'
  onRetry,
  onUseFallback,
  t,
}) {
  const isRequesting = status === "requesting";
  const isDenied = status === "denied";

  const title = isRequesting
    ? t.permissionTitle
    : isDenied
      ? t.permissionDeniedTitle
      : t.noSensorTitle;

  const body = isRequesting
    ? t.permissionRequesting
    : isDenied
      ? t.permissionDeniedBody
      : t.noSensorBody;

  return (
    <div className="relative w-full h-full grain vignette overflow-hidden bg-night flex flex-col">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(169,128,63,0.12), transparent 60%), linear-gradient(180deg, #1a1e25 0%, #11141a 60%, #0a0c10 100%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex justify-end px-5 pt-[calc(1rem+var(--safe-top))]">
        <LanguageSwitcher lang={lang} onChange={onChangeLang} />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 text-center">
        <svg
          viewBox="0 0 64 64"
          className={`w-14 h-14 mb-6 text-brass ${isRequesting ? "animate-pulse" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <rect x="20" y="6" width="24" height="52" rx="4" />
          <line x1="26" y1="14" x2="38" y2="14" />
          <circle cx="32" cy="49" r="2" fill="currentColor" stroke="none" />
        </svg>

        <h2 className="font-display font-bold italic text-paper text-2xl sm:text-3xl mb-4">
          {title}
        </h2>

        <p className="font-body text-parchment/85 text-base leading-relaxed max-w-xs mb-9">
          {body}
        </p>

        <div className="flex flex-col gap-3 w-full max-w-[15rem]">
          {isDenied && (
            <button
              type="button"
              onClick={onRetry}
              className="stamp-text text-xs tracking-[0.2em] uppercase text-ink bg-brassLight px-6 py-3 rounded-sm border-2 border-brass shadow-[0_3px_0_0_#7a5c34] active:translate-y-1 active:shadow-none transition-all"
            >
              {t.tryAgain}
            </button>
          )}
          {(isDenied || status === "nosensor") && (
            <button
              type="button"
              onClick={onUseFallback}
              className="stamp-text text-xs tracking-[0.2em] uppercase text-parchment bg-transparent px-6 py-3 rounded-sm border border-brass/50 hover:bg-brass/10 transition-colors"
            >
              {status === "nosensor" ? t.continue : t.useFallback}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
