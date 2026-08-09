import { translations } from "../i18n/translations";

export default function LanguageSwitcher({ lang, onChange, className = "" }) {
  const options = [
    { code: "en", flag: "🇬🇧", label: translations.en.langEn },
    { code: "hu", flag: "🇭🇺", label: translations.hu.langHu },
  ];

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex items-stretch rounded-sm border border-brass/50 bg-night/60 backdrop-blur-sm overflow-hidden ${className}`}
    >
      {options.map((opt, i) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => onChange(opt.code)}
            aria-pressed={active}
            className={[
              "stamp-text px-3 py-1.5 text-[11px] tracking-[0.18em] transition-colors",
              i === 0 ? "" : "border-l border-brass/40",
              active
                ? "bg-brass text-ink"
                : "text-parchment/80 hover:text-paper hover:bg-brass/10",
            ].join(" ")}
          >
            <span className="mr-1" aria-hidden="true">
              {opt.flag}
            </span>
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
