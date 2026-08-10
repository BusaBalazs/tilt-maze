export const translations = {
  en: {
    caseFile: "Disable the alarm!",
    title: "Short Circuit",
    tagline:
      "Behind the panel lies a dangerous electrical circuit! Hold the device firmly, tilt it gently, and guide the spark between the correct terminals. Complete the circuit before the alarm comes to life! Will you make it in time?",
    instructionShort: "Tilt your phone to steer the spark along the trace.",
    start: "Start",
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
    countdownLabel: "Time Left",
    caseClosedStamp: "SHORTED",
    successTitle: "Circuit Bridged",
    successBody:
      "The spark found its path. Current runs clean from end to end — the circuit is live.",
    successTime: "Time on the board",
    playAgain: "Rewire & Retry",
    backTo: "Go to Demo",
    fallTitle: "Open Circuit",
    fallBody: "Don't give up — try again.",
    fallRetry: "Try Again",
    timeoutTitle: "Time's Up",
    timeoutBody: "Don't give up — try again.",
    langEn: "EN",
    langHu: "HU",
  },
  hu: {
    caseFile: "Iktasd ki a riasztót!",
    title: "Rövidzárlat",
    tagline:
      "A panel mögött egy veszélyes áramkör van! Fogd biztosan a készüléket, finoman billentsd meg, és vezesd végig a szikrát a megfelelő pólusok között. Zárd az áramkört, mielőtt a riasztó életre kel! Vajon sikerül időben?",
    instructionShort:
      "Döntsd meg a telefonod, hogy a szikra végighaladjon a vezetéken.",
    start: "indítása",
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
    countdownLabel: "Hátralévő idő",
    caseClosedStamp: "RÖVIDRE ZÁRVA",
    successTitle: "Az áramkör zárva",
    successBody:
      "A szikra megtalálta az utat. Az áram tisztán fut végig — az áramkör él.",
    successTime: "A feladatra fordított idő",
    playAgain: "Újrahuzalozás",
    backTo: "Vissza a Demóhoz",
    fallTitle: "Megszakadt az áramkör",
    fallBody: "Ne add fel, próbáld újra!",
    fallRetry: "Újra",
    timeoutTitle: "Lejárt az idő",
    timeoutBody: "Ne add fel, próbáld újra!",
    langEn: "EN",
    langHu: "HU",
  },
};

export function detectLanguage() {
  if (typeof navigator === "undefined") return "en";
  const lang = (
    navigator.language ||
    navigator.userLanguage ||
    "en"
  ).toLowerCase();
  return lang.startsWith("hu") ? "hu" : "en";
}
