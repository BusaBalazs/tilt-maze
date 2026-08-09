import { useCallback, useEffect, useRef, useState } from "react";
import StartScreen from "./components/StartScreen";
import PermissionScreen from "./components/PermissionScreen";
import GameCanvas from "./components/GameCanvas";
import SuccessScreen from "./components/SuccessScreen";
import { translations, detectLanguage } from "./i18n/translations";
import {
  isOrientationSupported,
  requiresExplicitPermission,
  requestOrientationPermission,
  createTiltController,
  createKeyboardController,
} from "./game/deviceOrientation";

// 'start' -> 'requesting' -> 'playing' -> 'success'
//                          \-> 'denied' -> (retry | fallback) -> 'playing'
//         -> 'nosensor' -> 'playing' (desktop / no sensors at all)
export default function App() {
  const [screen, setScreen] = useState("start");
  const [lang, setLang] = useState(detectLanguage);
  const [controlMode, setControlMode] = useState(null); // 'tilt' | 'keyboard'
  const [finalTime, setFinalTime] = useState(0);

  const tiltControllerRef = useRef(null);
  const keyboardControllerRef = useRef(null);
  const activeControllerRef = useRef(null);
  const permissionGrantedRef = useRef(false);

  const t = translations[lang];

  const getKeyboardController = useCallback(() => {
    if (!keyboardControllerRef.current) {
      keyboardControllerRef.current = createKeyboardController();
    }
    return keyboardControllerRef.current;
  }, []);

  const getTiltController = useCallback(() => {
    if (!tiltControllerRef.current) {
      tiltControllerRef.current = createTiltController();
    }
    return tiltControllerRef.current;
  }, []);

  const beginWithKeyboard = useCallback(() => {
    const kb = getKeyboardController();
    kb.start();
    activeControllerRef.current = kb;
    setControlMode("keyboard");
    setScreen("playing");
  }, [getKeyboardController]);

  const beginWithTilt = useCallback(() => {
    const tilt = getTiltController();
    tilt.start();
    activeControllerRef.current = tilt;
    setControlMode("tilt");
    setScreen("playing");
  }, [getTiltController]);

  const handleStart = useCallback(async () => {
    if (!isOrientationSupported()) {
      setScreen("nosensor");
      return;
    }
    // Already granted earlier this session (e.g. a previous round) --
    // no need to interrupt the player with another native prompt.
    if (permissionGrantedRef.current) {
      beginWithTilt();
      return;
    }
    if (requiresExplicitPermission()) {
      setScreen("requesting");
      const result = await requestOrientationPermission();
      if (result === "granted") {
        permissionGrantedRef.current = true;
        beginWithTilt();
      } else {
        setScreen("denied");
      }
      return;
    }
    // Android / other browsers that don't gate behind an explicit prompt.
    permissionGrantedRef.current = true;
    beginWithTilt();
  }, [beginWithTilt]);

  const handleRetryPermission = useCallback(async () => {
    setScreen("requesting");
    const result = await requestOrientationPermission();
    if (result === "granted") {
      permissionGrantedRef.current = true;
      beginWithTilt();
    } else {
      setScreen("denied");
    }
  }, [beginWithTilt]);

  const handleWin = useCallback((elapsedMs) => {
    setFinalTime(elapsedMs);
    setScreen("success");
    const active = activeControllerRef.current;
    if (active) active.stop();
  }, []);

  const handlePlayAgain = useCallback(() => {
    // Restart cleanly: drop the ball state by remounting GameCanvas via key,
    // and re-run calibration for tilt play.
    setScreen("start");
  }, []);

  // Stop whatever controller is listening when we leave the game screen
  // for any reason other than winning (e.g. unmount).
  useEffect(() => {
    return () => {
      if (tiltControllerRef.current) tiltControllerRef.current.stop();
      if (keyboardControllerRef.current) keyboardControllerRef.current.stop();
    };
  }, []);

  return (
    <div className="w-full h-[100dvh] overflow-hidden font-body select-none">
      {screen === "start" && (
        <StartScreen lang={lang} onChangeLang={setLang} onStart={handleStart} t={t} />
      )}

      {screen === "requesting" && (
        <PermissionScreen
          lang={lang}
          onChangeLang={setLang}
          status="requesting"
          t={t}
        />
      )}

      {screen === "denied" && (
        <PermissionScreen
          lang={lang}
          onChangeLang={setLang}
          status="denied"
          onRetry={handleRetryPermission}
          onUseFallback={beginWithKeyboard}
          t={t}
        />
      )}

      {screen === "nosensor" && (
        <PermissionScreen
          lang={lang}
          onChangeLang={setLang}
          status="nosensor"
          onUseFallback={beginWithKeyboard}
          t={t}
        />
      )}

      {screen === "playing" && (
        <GameCanvas
          key={controlMode}
          controller={activeControllerRef.current}
          controlMode={controlMode}
          t={t}
          onWin={handleWin}
        />
      )}

      {screen === "success" && (
        <SuccessScreen
          lang={lang}
          onChangeLang={setLang}
          elapsedMs={finalTime}
          onPlayAgain={handlePlayAgain}
          t={t}
        />
      )}
    </div>
  );
}
