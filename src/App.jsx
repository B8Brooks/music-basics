import { useEffect, useState } from "react";
import { initAudioUnlock } from "./lib/engine";
import StartHere from "./components/StartHere";
import Keyboard from "./components/Keyboard";
import TuneLibrary from "./components/TuneLibrary";
import ListeningRoom from "./components/ListeningRoom";
import SongBuilder from "./components/SongBuilder";
import TapGame from "./components/TapGame";
import Quiz from "./components/Quiz";

const TABS = [
  { id: "start", label: "🚀 Start Here" },
  { id: "keys", label: "🎹 Keyboard" },
  { id: "tunes", label: "🎼 Tune Library" },
  { id: "listen", label: "🎧 Listening Room" },
  { id: "builder", label: "🎛️ Song Builder" },
  { id: "tap", label: "🥁 Tap the Beat" },
  { id: "quiz", label: "🧠 Quiz" },
];

const IS_IOS =
  typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent);

export default function App() {
  const [tab, setTab] = useState("start");
  const [showIosHint, setShowIosHint] = useState(IS_IOS);

  // Unlock mobile audio on the first tap anywhere (iOS/Android autoplay
  // rules), including the iOS silent-switch bypass.
  useEffect(() => {
    initAudioUnlock();
  }, []);

  const navigate = (id) => {
    setTab(id);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <div className="navbar-title">
            <span className="navbar-emoji" aria-hidden="true">🎵</span>
            <span>Music Basics</span>
          </div>
        </div>
      </header>
      <main className="main">
        <header className="music-intro">
          <h1>Learn to hear what&apos;s inside a song</h1>
          <p>
            The beat, the melody, the harmony — explained with sounds your
            browser plays live. Turn your volume on!
          </p>
        </header>

        {showIosHint && (
          <div className="audio-hint" role="note">
            <span>
              🔇 <strong>No sound?</strong> Flip the silent switch on the side
              of your iPhone to ring mode and turn the volume up, then press
              play again.
            </span>
            <button
              className="audio-hint-close"
              onClick={() => setShowIosHint(false)}
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        )}

        <nav className="music-tabs" aria-label="Activities">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`pill-tab ${tab === t.id ? "active" : ""}`}
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {tab === "start" && <StartHere onNavigate={navigate} />}
        {tab === "keys" && <Keyboard />}
        {tab === "tunes" && <TuneLibrary />}
        {tab === "listen" && <ListeningRoom />}
        {tab === "builder" && <SongBuilder />}
        {tab === "tap" && <TapGame />}
        {tab === "quiz" && <Quiz />}

        <footer className="music-footer">
          All sound is synthesized in your browser with the Web Audio API — no
          recordings, no downloads. Melodies are public-domain tunes.
        </footer>
      </main>
    </>
  );
}
