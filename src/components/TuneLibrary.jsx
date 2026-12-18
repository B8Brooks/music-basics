import { useEffect, useMemo, useRef, useState } from "react";
import { Player } from "../lib/engine";
import { SONG_LIBRARY, libraryEvents, practiceLoop } from "../lib/songs";
import LayerMixer from "./LayerMixer";

const LAYERS = [
  { id: "melody", emoji: "🎤", name: "Melody", role: "The tune — the part you'd sing" },
  { id: "chords", emoji: "🎹", name: "Chords", role: "The harmony underneath" },
  { id: "bass", emoji: "🎸", name: "Bass", role: "Low root notes on the strong beats" },
  { id: "drums", emoji: "🥁", name: "Drums", role: "The beat (plus the count-in clicks)" },
];

const MODES = [
  { id: "once", label: "▶ Once through" },
  { id: "loop", label: "🔁 Loop the song" },
  { id: "practice", label: "🎯 2-bar practice loop" },
];

export default function TuneLibrary() {
  const playerRef = useRef(null);
  const [songIdx, setSongIdx] = useState(0);
  const [mode, setMode] = useState("once");
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [activeNote, setActiveNote] = useState(-1);

  const songData = SONG_LIBRARY[songIdx];
  const bpb = songData.beatsPerBar;
  const [bpm, setBpm] = useState(songData.bpm);

  const arrangement = useMemo(
    () => (mode === "practice" ? practiceLoop(songData, 2) : libraryEvents(songData)),
    [songData, mode]
  );
  const minMidi = useMemo(
    () => Math.min(...songData.notes.map((note) => note.midi)),
    [songData]
  );

  useEffect(() => {
    playerRef.current = new Player();
    playerRef.current.onstop = () => {
      setPlaying(false);
      setBeat(-1);
      setActiveNote(-1);
    };
    return () => playerRef.current.stop();
  }, []);

  const start = (tempo, arr) => {
    playerRef.current.play(arr.events, {
      bpm: tempo,
      beats: arr.beats,
      loop: mode !== "once",
      loopStart: arr.loopStart,
      onBeat: (b) => setBeat(b),
      onEvent: (ev) => setActiveNote(ev.id),
      onEnd: () => {
        setBeat(-1);
        setActiveNote(-1);
      },
    });
    setPlaying(true);
  };

  const toggle = () => {
    if (playing) playerRef.current.stop();
    else start(bpm, arrangement);
  };

  // Restart with new tempo/mode shortly after a change while playing.
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (playerRef.current.isPlaying()) start(bpm, arrangement);
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bpm, mode]);

  const pickSong = (idx) => {
    playerRef.current.stop();
    setSongIdx(idx);
    setBpm(SONG_LIBRARY[idx].bpm);
    setBeat(-1);
    setActiveNote(-1);
  };

  const countingIn = playing && beat >= 0 && beat < bpb;
  const barBeat = beat >= bpb ? (beat - bpb) % bpb : countingIn ? beat : -1;

  return (
    <section className="concept-card">
      <header className="concept-card-header">
        <span className="concept-card-emoji" aria-hidden="true">🎼</span>
        <div>
          <h2>Tune Library</h2>
          <p className="concept-card-tagline">
            Famous songs (all public domain), each with a full backing band.
          </p>
        </div>
      </header>

      <p>
        Pick a song you already know. You&apos;ll hear one bar of clicks (the{" "}
        <strong>count-in</strong> — how real bands start together), then the
        band comes in. Use the mixer <strong>while it plays</strong> to pick
        apart music you&apos;ve known your whole life.
      </p>

      <div className="song-picker">
        {SONG_LIBRARY.map((s, i) => (
          <button
            key={s.title}
            className={`pill-tab ${i === songIdx ? "active" : ""}`}
            aria-pressed={i === songIdx}
            onClick={() => pickSong(i)}
          >
            {s.emoji} {s.title}
          </button>
        ))}
      </div>

      <p className="song-fact">
        {songData.emoji} <em>{songData.fact}</em>{" "}
        <span className="song-meter">
          ({bpb === 3 ? "a waltz — count 1-2-3" : "count 1-2-3-4"})
        </span>
      </p>

      <div className="mode-row" role="group" aria-label="Play mode">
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
          {playing ? "⏹ Stop" : "▶ Play"}
        </button>
        <div className="beat-dots beat-dots-small" aria-hidden="true">
          {Array.from({ length: bpb }, (_, b) => (
            <div
              key={b}
              className={`beat-dot ${barBeat === b ? "beat-dot-active" : ""} ${
                b === 0 ? "beat-dot-one" : ""
              } ${countingIn && barBeat === b ? "beat-dot-countin" : ""}`}
            >
              {b + 1}
            </div>
          ))}
        </div>
      </div>
      {countingIn && <p className="count-in-label">🥢 count-in…</p>}

      <label className="tempo-slider">
        <span>
          Tempo: <strong>{bpm} BPM</strong>{" "}
          {bpm !== songData.bpm && (
            <button className="tempo-reset" onClick={() => setBpm(songData.bpm)}>
              reset to {songData.bpm}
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

      <div className="note-bubbles">
        {songData.notes.map((note) => (
          <div
            key={note.id}
            className={`note-bubble ${activeNote === note.id ? "note-bubble-active" : ""}`}
            style={{ "--note-h": `${(note.midi - minMidi) * 5}px` }}
          >
            {note.name.replace(/\d/, "")}
          </div>
        ))}
      </div>

      <LayerMixer layers={LAYERS} playerRef={playerRef} />

      <p className="demo-hint">
        Try this: <strong>2-bar practice loop</strong> at a slow tempo, drums
        solo&apos;d, and count along. Then un-solo, mute the melody, and sing it
        yourself over the band.
      </p>
    </section>
  );
}
