import { useEffect, useMemo, useRef, useState } from "react";
import { Player } from "../lib/engine";
import { builderSong, clipEvents, BUILDER_PROGRESSION } from "../lib/songs";
import LayerMixer from "./LayerMixer";

const LAYERS = [
  { id: "drums", emoji: "🥁", name: "Drums", role: "The beat & rhythm — the steady engine of the song" },
  { id: "bass", emoji: "🎸", name: "Bass", role: "Deep low notes that glue the beat to the chords" },
  { id: "chords", emoji: "🎹", name: "Chords", role: "The harmony — a cushion of stacked notes" },
  { id: "melody", emoji: "🎤", name: "Melody", role: "The tune on top — the part you'd sing" },
];

const MODES = [
  { id: "full", label: "🔁 Full song (8 bars)" },
  { id: "twobar", label: "🎯 First 2 bars" },
];

const DEFAULT_BPM = 92;

export default function SongBuilder() {
  const playerRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState("full");
  const [bpm, setBpm] = useState(DEFAULT_BPM);
  const [beat, setBeat] = useState(-1);

  const song = useMemo(() => builderSong(), []);
  const arrangement = useMemo(
    () =>
      mode === "twobar"
        ? { events: clipEvents(song.events, 8), beats: 8 }
        : { events: song.events, beats: song.beats },
    [song, mode]
  );

  useEffect(() => {
    playerRef.current = new Player();
    playerRef.current.onstop = () => {
      setPlaying(false);
      setBeat(-1);
    };
    return () => playerRef.current.stop();
  }, []);

  const start = () => {
    playerRef.current.play(arrangement.events, {
      bpm,
      loop: true,
      beats: arrangement.beats,
      onBeat: (b) => setBeat(b),
    });
    setPlaying(true);
  };

  const toggle = () => {
    if (playing) playerRef.current.stop();
    else start();
  };

  // Restart when tempo or loop length changes mid-play.
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (playerRef.current.isPlaying()) start();
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bpm, mode]);

  const bar = beat >= 0 ? Math.floor(beat / 4) : -1;
  const visibleBars = mode === "twobar" ? 2 : 8;

  return (
    <section className="concept-card">
      <header className="concept-card-header">
        <span className="concept-card-emoji" aria-hidden="true">🎛️</span>
        <div>
          <h2>Song Builder</h2>
          <p className="concept-card-tagline">
            Real songs are layers stacked on top of each other. Pull them apart.
          </p>
        </div>
      </header>

      <p>
        This is an 8-bar loop built like a pop song, using the famous{" "}
        <strong>C – G – Am – F</strong> chord progression — the same four
        chords behind <em>Let It Be</em>, <em>No Woman No Cry</em>,{" "}
        <em>Someone Like You</em>, and dozens more. Hit play, then use the
        mixer <strong>while it plays</strong> to train your ear to pick out
        each part.
      </p>

      <div className="mode-row" role="group" aria-label="Loop length">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`pill-tab ${mode === m.id ? "active" : ""}`}
            aria-pressed={mode === m.id}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="builder-transport">
        <button className={`btn btn-large ${playing ? "btn-ghost" : "btn-primary"}`} onClick={toggle}>
          {playing ? "⏹ Stop" : "▶ Play the song"}
        </button>
        <div className="beat-dots beat-dots-small" aria-hidden="true">
          {[0, 1, 2, 3].map((b) => (
            <div
              key={b}
              className={`beat-dot ${beat % 4 === b && beat >= 0 ? "beat-dot-active" : ""} ${
                b === 0 ? "beat-dot-one" : ""
              }`}
            >
              {b + 1}
            </div>
          ))}
        </div>
      </div>

      <label className="tempo-slider">
        <span>
          Tempo: <strong>{bpm} BPM</strong>{" "}
          {bpm !== DEFAULT_BPM && (
            <button className="tempo-reset" onClick={() => setBpm(DEFAULT_BPM)}>
              reset to {DEFAULT_BPM}
            </button>
          )}
        </span>
        <input
          type="range"
          min="60"
          max="160"
          value={bpm}
          onChange={(e) => setBpm(Number(e.target.value))}
          aria-label="Tempo in beats per minute"
        />
      </label>

      <div className="chord-strip" aria-label="Chord progression">
        {BUILDER_PROGRESSION.slice(0, visibleBars).map((chord, i) => (
          <div key={i} className={`chord-chip ${bar === i ? "chord-chip-active" : ""}`}>
            {chord}
          </div>
        ))}
      </div>

      <LayerMixer layers={LAYERS} playerRef={playerRef} />

      <div className="builder-exercises">
        <p className="demo-hint">
          <strong>Ear-training exercises:</strong>
        </p>
        <ul className="exercise-list">
          <li>
            <strong>Solo the melody</strong> (S button) — that&apos;s the part a
            singer would sing.
          </li>
          <li>
            <strong>Solo the drums</strong> and count “1, 2, 3, 4” — the sharp
            crack (snare) lands on 2 and 4.
          </li>
          <li>
            Mute the melody and hear how bass + chords + drums hold the song
            up without it.
          </li>
          <li>
            Switch to the <strong>first 2 bars</strong>, slow the tempo down,
            and listen for one layer at a time. That&apos;s how you learn to hear
            parts in real songs.
          </li>
        </ul>
      </div>
    </section>
  );
}
