import { useEffect, useMemo, useRef, useState } from "react";
import { Player, noteToMidi, previewNote, initAudioUnlock } from "../lib/engine";
import { SONG_LIBRARY, melodyEvents } from "../lib/songs";

// One and a bit octaves, C4–E5. `pos` is the white-key slot a black key sits after.
const WHITE_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5"];
const BLACK_NOTES = [
  { name: "C#4", pos: 0 },
  { name: "D#4", pos: 1 },
  { name: "F#4", pos: 3 },
  { name: "G#4", pos: 4 },
  { name: "A#4", pos: 5 },
  { name: "C#5", pos: 7 },
  { name: "D#5", pos: 8 },
];

// Computer-keyboard mapping, laid out like a piano on a QWERTY row.
const KEY_MAP = {
  a: "C4", w: "C#4", s: "D4", e: "D#4", d: "E4", f: "F4", t: "F#4",
  g: "G4", y: "G#4", h: "A4", u: "A#4", j: "B4", k: "C5", o: "C#5",
  l: "D5", p: "D#5", ";": "E5",
};

const KEY_HINT = Object.fromEntries(
  Object.entries(KEY_MAP).map(([k, note]) => [note, k])
);

const MIDI_TO_KEY = Object.fromEntries(
  [...WHITE_NOTES, ...BLACK_NOTES.map((b) => b.name)].map((name) => [
    noteToMidi(name),
    name,
  ])
);

// Tunes whose every note exists on this keyboard.
const FOLLOW_TUNES = SONG_LIBRARY.filter((s) =>
  s.notes.every((note) => MIDI_TO_KEY[note.midi])
);

export default function Keyboard() {
  const playerRef = useRef(null);
  const strikeRef = useRef(null);
  const [active, setActive] = useState({});
  const [tuneIdx, setTuneIdx] = useState(-1); // -1 = free play
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState(null);
  const [demoNote, setDemoNote] = useState(null);
  const [demoPlaying, setDemoPlaying] = useState(false);

  const tune = tuneIdx >= 0 ? FOLLOW_TUNES[tuneIdx] : null;
  const targets = useMemo(
    () => (tune ? tune.notes.map((note) => MIDI_TO_KEY[note.midi]) : []),
    [tune]
  );
  const finished = tune && step >= targets.length;
  const target = tune && !finished ? targets[step] : null;

  const flash = (note) => {
    setActive((a) => ({ ...a, [note]: true }));
    setTimeout(() => setActive((a) => ({ ...a, [note]: false })), 220);
  };

  const strike = (note) => {
    previewNote(noteToMidi(note));
    flash(note);
    if (!tune || finished) return;
    if (note === target) {
      setStep(step + 1);
      setWrong(null);
    } else {
      setWrong(note);
      setTimeout(() => setWrong((w) => (w === note ? null : w)), 350);
    }
  };
  strikeRef.current = strike;

  useEffect(() => {
    initAudioUnlock();
    playerRef.current = new Player();
    playerRef.current.onstop = () => {
      setDemoPlaying(false);
      setDemoNote(null);
    };
    const down = (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const note = KEY_MAP[e.key.toLowerCase()];
      if (note) strikeRef.current(note);
    };
    window.addEventListener("keydown", down);
    return () => {
      window.removeEventListener("keydown", down);
      playerRef.current.stop();
    };
  }, []);

  const pickTune = (idx) => {
    playerRef.current.stop();
    setTuneIdx(idx);
    setStep(0);
    setWrong(null);
  };

  const hearIt = () => {
    if (demoPlaying) {
      playerRef.current.stop();
      return;
    }
    // Shift pickup notes (negative beats) so the tune starts at beat 0.
    const offset = -Math.min(0, ...tune.notes.map((note) => note.beat));
    playerRef.current.play(melodyEvents(tune, { offset }), {
      bpm: tune.bpm,
      beats: tune.beats + offset,
      onEvent: (ev) => setDemoNote(targets[ev.id]),
      onEnd: () => setDemoNote(null),
    });
    setDemoPlaying(true);
  };

  const keyClass = (note, base) => {
    let cls = `piano-key ${base}`;
    if (active[note] || demoNote === note) cls += " piano-key-active";
    if (target === note && !demoPlaying) cls += " piano-key-target";
    if (wrong === note) cls += " piano-key-wrong";
    return cls;
  };

  const keyProps = (note) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      strike(note);
    },
    onKeyDown: (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        strike(note);
      }
    },
    "aria-label":
      target === note ? `Play ${note} — this is the next note` : `Play ${note}`,
  });

  return (
    <section className="concept-card">
      <header className="concept-card-header">
        <span className="concept-card-emoji" aria-hidden="true">🎹</span>
        <div>
          <h2>Keyboard</h2>
          <p className="concept-card-tagline">
            Play notes yourself — noodle freely, or follow the lights to play a tune.
          </p>
        </div>
      </header>

      <p>
        Tap the keys (or use your computer keyboard —{" "}
        <strong>A S D F G H J K</strong> play the white keys,{" "}
        <strong>W E T Y U</strong> the black ones). Notes going right get{" "}
        <strong>higher</strong>; each key is one <em>half step</em> from its
        neighbor. The white keys from C to C play the{" "}
        <strong>C major scale</strong>: do-re-mi-fa-sol-la-ti-do.
      </p>

      <div className="song-picker" role="group" aria-label="Keyboard mode">
        <button
          className={`pill-tab ${tuneIdx === -1 ? "active" : ""}`}
          aria-pressed={tuneIdx === -1}
          onClick={() => pickTune(-1)}
        >
          🎈 Free play
        </button>
        {FOLLOW_TUNES.map((s, i) => (
          <button
            key={s.title}
            className={`pill-tab ${tuneIdx === i ? "active" : ""}`}
            aria-pressed={tuneIdx === i}
            onClick={() => pickTune(i)}
          >
            {s.emoji} {s.title}
          </button>
        ))}
      </div>

      {tune && (
        <div className="follow-panel">
          <div className="follow-status" aria-live="polite">
            {finished ? (
              <strong>🎉 You played {tune.title}!</strong>
            ) : (
              <span>
                Press the glowing key — note <strong>{step + 1}</strong> of{" "}
                <strong>{targets.length}</strong>
                {target && (
                  <>
                    {" "}
                    (<strong>{target.replace(/\d/, "")}</strong>)
                  </>
                )}
              </span>
            )}
          </div>
          <div className="follow-track" aria-hidden="true">
            {targets.map((name, i) => (
              <span
                key={i}
                className={`follow-note ${i < step ? "follow-note-done" : ""} ${
                  i === step ? "follow-note-next" : ""
                }`}
              >
                {name.replace(/\d/, "")}
              </span>
            ))}
          </div>
          <div className="demo-controls">
            <button className="btn btn-secondary" onClick={hearIt}>
              {demoPlaying ? "⏹ Stop" : "🔊 Hear it first"}
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setStep(0);
                setWrong(null);
              }}
              disabled={step === 0}
            >
              ↺ Start over
            </button>
          </div>
        </div>
      )}

      <div className="piano" role="group" aria-label="Piano keyboard">
        {WHITE_NOTES.map((note) => (
          <button key={note} className={keyClass(note, "piano-white")} {...keyProps(note)}>
            <span className="piano-note-name">{note.replace(/\d/, "")}</span>
            {KEY_HINT[note] && <kbd className="piano-kbd">{KEY_HINT[note]}</kbd>}
          </button>
        ))}
        {BLACK_NOTES.map(({ name, pos }) => (
          <button
            key={name}
            className={keyClass(name, "piano-black")}
            style={{ "--black-pos": pos }}
            {...keyProps(name)}
          >
            {KEY_HINT[name] && <kbd className="piano-kbd piano-kbd-black">{KEY_HINT[name]}</kbd>}
          </button>
        ))}
      </div>

      <p className="demo-hint">
        {tune
          ? "Go at your own speed — the light waits for you. A wrong key still sounds, it just doesn't move you on. Once the notes feel easy, try matching the rhythm you heard."
          : "Pick a tune above and the keys will light up one at a time to show you what to press. Or just noodle — finding notes by ear is the whole game."}
      </p>
    </section>
  );
}
