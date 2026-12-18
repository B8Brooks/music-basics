import { useState } from "react";
import BeatLab from "./BeatLab";
import RhythmLab from "./RhythmLab";
import MelodyLab from "./MelodyLab";
import HarmonyLab from "./HarmonyLab";

const STEPS = [
  { id: "welcome", title: "Welcome" },
  { id: "beat", title: "The Beat" },
  { id: "rhythm", title: "Rhythm" },
  { id: "melody", title: "Melody" },
  { id: "harmony", title: "Harmony" },
  { id: "structure", title: "Putting It Together" },
];

export default function StartHere({ onNavigate }) {
  const [step, setStep] = useState(0);

  const go = (next) => {
    setStep(Math.max(0, Math.min(STEPS.length - 1, next)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="start-here">
      <nav className="start-progress" aria-label="Lesson progress">
        <span className="start-progress-label">
          Step {step + 1} of {STEPS.length}: <strong>{STEPS[step].title}</strong>
        </span>
        <div className="start-progress-dots">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              className={`start-dot ${i === step ? "start-dot-active" : ""} ${
                i < step ? "start-dot-done" : ""
              }`}
              onClick={() => go(i)}
              aria-label={`Go to step ${i + 1}: ${s.title}`}
              aria-current={i === step ? "step" : undefined}
            />
          ))}
        </div>
      </nav>

      {step === 0 && (
        <section className="concept-card">
          <header className="concept-card-header">
            <span className="concept-card-emoji" aria-hidden="true">👋</span>
            <div>
              <h2>Welcome!</h2>
              <p className="concept-card-tagline">
                Zero experience needed. Sound on!
              </p>
            </div>
          </header>
          <p>
            Every song you&apos;ve ever loved is built from a few simple parts.
            This short guided lesson introduces them <strong>in order</strong>,
            each with sounds you can play and poke at:
          </p>
          <ul className="exercise-list">
            <li>💓 <strong>The beat</strong> — the steady pulse you tap your foot to</li>
            <li>👏 <strong>Rhythm</strong> — the pattern played on top of that pulse</li>
            <li>🎤 <strong>Melody</strong> — the tune you hum</li>
            <li>🎹 <strong>Harmony</strong> — the notes that support the tune</li>
            <li>🎛️ <strong>How they stack together</strong> into a song</li>
          </ul>
          <p className="demo-hint">
            Take your time on each step — play every demo. It&apos;s about your
            ears, not your memory.
          </p>
        </section>
      )}

      {step === 1 && <BeatLab />}
      {step === 2 && <RhythmLab />}
      {step === 3 && <MelodyLab />}
      {step === 4 && <HarmonyLab />}

      {step === 5 && (
        <section className="concept-card">
          <header className="concept-card-header">
            <span className="concept-card-emoji" aria-hidden="true">🏗️</span>
            <div>
              <h2>Putting It Together</h2>
              <p className="concept-card-tagline">
                Songs are these four parts, stacked and repeated.
              </p>
            </div>
          </header>
          <p>
            A real recording is just layers playing at once: drums keep the{" "}
            <strong>beat</strong>, bass and chords supply the{" "}
            <strong>harmony</strong>, and the singer carries the{" "}
            <strong>melody</strong> in its own <strong>rhythm</strong>. Songs
            then repeat sections — that&apos;s why you can often feel the chorus
            coming: verses and choruses are layered patterns coming back
            around.
          </p>
          <p>You now know enough to pull real music apart. Places to practice:</p>
          <div className="demo-controls">
            <button className="btn btn-primary" onClick={() => onNavigate("tunes")}>
              🎼 Tune Library — songs you know, layer by layer
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate("listen")}>
              🎧 Listening Room — real hit records
            </button>
            <button className="btn btn-ghost" onClick={() => onNavigate("keys")}>
              🎹 Keyboard — play a tune yourself
            </button>
          </div>
        </section>
      )}

      <div className="start-nav">
        <button className="btn btn-ghost" onClick={() => go(step - 1)} disabled={step === 0}>
          ← Back
        </button>
        {step < STEPS.length - 1 ? (
          <button className="btn btn-primary" onClick={() => go(step + 1)}>
            Next: {STEPS[step + 1].title} →
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => onNavigate("tunes")}>
            Finish → Tune Library
          </button>
        )}
      </div>
    </div>
  );
}
