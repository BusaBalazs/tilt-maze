export const translations = {
  en: {
    caseFile: "Sabotage Order No. 7",
    title: "Short Circuit",
    tagline:
      "A live board waits under the panel. Steady your hand, tip the case, and walk the spark from contact A to contact B — bridge the circuit before the alarm catches on.",
    instructionShort: "Tilt your phone to steer the spark along the trace.",
    start: "Start the Sabotage",
    permissionTitle: "One Moment, Operative",
    permissionBody:
      "This job needs your phone's motion sensors to steady the probe. Grant access so the board responds to your hand.",
    permissionRequesting: "Awaiting your consent…",
    permissionDeniedTitle: "Access Withheld",
    permissionDeniedBody:
      "Without motion access the probe can't be steered by hand. You may try again, or continue the job with the on-screen controls instead.",
    tryAgain: "Ask Again",
    useFallback: "Use On-Screen Controls",
    noSensorTitle: "No Motion Sensors Detected",
    noSensorBody:
      "This device hasn't reported any tilt sensors. Falling back to keyboard controls for the job.",
    continue: "Continue",
    fallbackBadge: "Keyboard controls — arrows / WASD",
    tiltBadge: "Tilt controls",
    calibrating: "Reading the board…",
    hintA: "A — power in",
    hintB: "B — target pad",
    timerLabel: "Elapsed",
    caseClosedStamp: "SHORTED",
    successTitle: "Circuit Bridged",
    successBody:
      "The spark found its path. Current runs clean from end to end — the circuit is live.",
    successTime: "Time on the board",
    playAgain: "Rewire & Retry",
    fallTitle: "Open Circuit",
    fallBody: "Don't give up — try again.",
    fallRetry: "Try Again",
    langEn: "EN",
    langHu: "HU",
  },
  hu: {
    caseFile: "7. számú szabotázsparancs",
    title: "Rövidzárlat",
    tagline:
      "A panel alatt élő áramkör vár. Tartsd biztos kézzel a készüléket, döntsd finoman, és vezesd a szikrát az A ponttól a B pontig — zárd rövidre az áramkört, mielőtt a riasztó észreveszi.",
    instructionShort: "Döntsd meg a telefonod, hogy a szikra végighaladjon a vezetéken.",
    start: "Szabotázs indítása",
    permissionTitle: "Egy pillanat, ügynök",
    permissionBody:
      "Ehhez a munkához szükség van a telefon mozgásérzékelőjére, hogy stabilan tartsd a szondát. Engedélyezd a hozzáférést, hogy a panel reagáljon a kezed mozdulataira.",
    permissionRequesting: "Várakozás a hozzájárulásra…",
    permissionDeniedTitle: "Hozzáférés megtagadva",
    permissionDeniedBody:
      "Mozgásérzékelés nélkül a szonda nem irányítható kézzel. Próbáld újra, vagy folytasd a munkát a képernyőn lévő irányítással.",
    tryAgain: "Próbáld újra",
    useFallback: "Képernyős irányítás használata",
    noSensorTitle: "Nem található mozgásérzékelő",
    noSensorBody:
      "Ez az eszköz nem jelez dőlésérzékelőt. A munka billentyűzettel folytatódik.",
    continue: "Tovább",
    fallbackBadge: "Billentyűzet — nyilak / WASD",
    tiltBadge: "Dőlésérzékelés",
    calibrating: "A panel beolvasása…",
    hintA: "A — bemeneti pólus",
    hintB: "B — célpont",
    timerLabel: "Eltelt idő",
    caseClosedStamp: "RÖVIDRE ZÁRVA",
    successTitle: "Az áramkör zárva",
    successBody:
      "A szikra megtalálta az utat. Az áram tisztán fut végig — az áramkör él.",
    successTime: "A feladatra fordított idő",
    playAgain: "Újrahuzalozás",
    fallTitle: "Megszakadt az áramkör",
    fallBody: "Ne add fel, próbáld újra!",
    fallRetry: "Újra",
    langEn: "EN",
    langHu: "HU",
  },
};

export function detectLanguage() {
  if (typeof navigator === "undefined") return "en";
  const lang = (navigator.language || navigator.userLanguage || "en").toLowerCase();
  return lang.startsWith("hu") ? "hu" : "en";
}
