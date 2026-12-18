
import { useEffect, useRef, useState } from "react";
import { Player, noteToMidi } from "../lib/engine";
import { CHORDS, drumGroove, RHYTHM_PATTERNS, rhythmPatternEvents } from "../lib/songs";

const n = noteToMidi;
const SCALE = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"];
const TRIADS = [CHORDS.C, CHORDS.F, CHORDS.G, CHORDS.Am];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/* Each question builder returns:
   { prompt, options, answer, explain, play: (player, onDone) => void } */

function melodyOrChordQuestion() {
  const isMelody = Math.random() < 0.5;
  let events;
  if (isMelody) {
    let idx = Math.floor(Math.random() * 4);
    events = [0, 1, 2, 3].map((beat) => {
      idx = Math.max(0, Math.min(SCALE.length - 1, idx + pick([-2, -1, 1, 2])));
      return { beat, type: "lead", midi: n(SCALE[idx]), dur: 0.9 };
    });
  } else {
    const triad = pick(TRIADS);
    events = [
      { beat: 0, type: "chord", midis: triad, dur: 2, gain: 0.11 },
      { beat: 2, type: "chord", midis: triad, dur: 2, gain: 0.11 },
    ];
  }
  return {
    prompt: "Listen 🎧 — is this a melody or a chord?",
    options: ["Melody (one note at a time)", "Chord (notes together)"],
    answer: isMelody ? 0 : 1,
    explain: isMelody
      ? "The notes came one after another in a line — that's a melody."
      : "Several notes sounded at the same time — that's a chord (harmony).",
    play: (player, onDone) =>
      player.play(events, { bpm: 100, beats: 4.5, onEnd: onDone }),
  };
}

function snareQuestion() {
  const backbeat = Math.random() < 0.5; // snare on 2 & 4 vs 1 & 3
  const events = [];
  for (let bar = 0; bar < 2; bar++) {
    const base = bar * 4;
    for (let b = 0; b < 4; b++) events.push({ beat: base + b, type: "kick", gain: 0.5 });
    const snares = backbeat ? [1, 3] : [0, 2];
    snares.forEach((b) => events.push({ beat: base + b, type: "snare", gain: 0.35 }));
  }
  return {
    prompt:
      "Count “1, 2, 3, 4” along with the low thump (kick). Which beats does the sharp CRACK (snare) land on?",
    options: ["Beats 1 and 3", "Beats 2 and 4"],
    answer: backbeat ? 1 : 0,
    explain: backbeat
      ? "The snare hit on 2 and 4 — the classic “backbeat” used in most pop and rock songs."
      : "The snare hit on 1 and 3 this time. (Most pop songs put it on 2 and 4 — the “backbeat.”)",
    play: (player, onDone) => player.play(events, { bpm: 92, beats: 8, onEnd: onDone }),
  };
}

function fasterQuestion() {
  const tempos = [[70, 120], [80, 132], [126, 76], [138, 88]];
  const [bpmA, bpmB] = pick(tempos);
  const groove = drumGroove(1);
  // Both grooves on one timeline (in bpmA beats), with a one-beat gap.
  const ratio = bpmA / bpmB;
  const events = [
    ...groove,
    ...groove.map((e) => ({ ...e, beat: 5 + e.beat * ratio })),
  ];
  return {
    prompt: "You'll hear two short grooves. Which one has the FASTER tempo?",
    options: ["The first one", "The second one"],
    answer: bpmA > bpmB ? 0 : 1,
    explain: `The first was ${bpmA} BPM and the second was ${bpmB} BPM. Faster tempo = more beats per minute.`,
    play: (player, onDone) =>
      player.play(events, { bpm: bpmA, beats: 5.5 + 4 * ratio, onEnd: onDone }),
  };
}

function howManyQuestion() {
  const isOne = Math.random() < 0.5;
  const events = isOne
    ? [{ beat: 0, type: "lead", midi: n(pick(SCALE)), dur: 2.5 }]
    : [{ beat: 0, type: "chord", midis: pick(TRIADS), dur: 2.5, gain: 0.12 }];
  return {
    prompt: "Listen 🎧 — is that ONE note, or SEVERAL notes at once?",
    options: ["One note", "Several notes (a chord)"],
    answer: isOne ? 0 : 1,
    explain: isOne
      ? "Just a single note. A chord would sound thicker — like several voices."
      : "That was a chord — three notes stacked together. Hear how much thicker it sounds than one note?",
    play: (player, onDone) => player.play(events, { bpm: 90, beats: 3, onEnd: onDone }),
  };
}

function majorMinorQuestion() {
  const isMajor = Math.random() < 0.5;
  const root = n(pick(["C4", "D4", "E4", "F4", "G4"]));
  // Major third = 4 half steps; minor third = 3. Plain root-position
  // triads only, so the answer is never ambiguous.
  const triad = [root, root + (isMajor ? 4 : 3), root + 7];
  const events = [
    { beat: 0, type: "chord", midis: triad, dur: 2, gain: 0.12 },
    { beat: 2, type: "chord", midis: triad, dur: 2.5, gain: 0.12 },
  ];
  return {
    prompt: "Listen to this chord 🎧 — is it MAJOR (usually heard as brighter) or MINOR (usually heard as darker)?",
    options: ["Major — brighter", "Minor — darker"],
    answer: isMajor ? 0 : 1,
    explain: isMajor
      ? "That was a MAJOR chord. Many listeners hear major as bright or happy — a common association, not a rule: plenty of sad songs are in major keys."
      : "That was a MINOR chord — its middle note sits one half step lower than in major. Many listeners hear minor as darker or sadder, though lots of upbeat dance music is minor too.",
    play: (player, onDone) => player.play(events, { bpm: 90, beats: 5, onEnd: onDone }),
  };
}

function steadyOrSyncopatedQuestion() {
  const steady = Math.random() < 0.5;
  const pattern = steady
    ? RHYTHM_PATTERNS.find((p) => p.id === "march")
    : pick([
        RHYTHM_PATTERNS.find((p) => p.id === "dancer"),
        RHYTHM_PATTERNS.find((p) => p.id === "island"),
      ]);
  return {
    prompt:
      "Feel the low pulse, then listen to the claps 👏 — do they land ON the beats, or sneak in BETWEEN them?",
    options: ["Right on the beats (steady)", "Between the beats (syncopated)"],
    answer: steady ? 0 : 1,
    explain: steady
      ? "Every clap landed square on a beat — steady as a march."
      : "Some claps sneaked in between the beats — that's syncopation, the spice that makes music dance.",
    play: (player, onDone) =>
      player.play(rhythmPatternEvents(pattern), { bpm: 95, beats: 8, onEnd: onDone }),
  };
}

function upOrDownQuestion() {
  const goingUp = Math.random() < 0.5;
  const start = Math.floor(Math.random() * (SCALE.length - 5)); // room for 5 steps
  const run = SCALE.slice(start, start + 5);
  const notes = goingUp ? run : [...run].reverse();
  const events = notes.map((name, i) => ({
    beat: i * 0.75,
    type: "lead",
    midi: n(name),
    dur: 0.7,
  }));
  return {
    prompt: "Listen to the melody 🎧 — is it climbing UP or sliding DOWN?",
    options: ["Up ⬆️ (higher and higher)", "Down ⬇️ (lower and lower)"],
    answer: goingUp ? 0 : 1,
    explain: goingUp
      ? "Each note was higher than the one before — the melody climbed up like stairs."
      : "Each note was lower than the one before — the melody walked down the stairs.",
    play: (player, onDone) => player.play(events, { bpm: 100, beats: 4.5, onEnd: onDone }),
  };
}

const TOPICS = [
  {
    id: "beat",
    label: "🥁 Beat & Rhythm",
    desc: "Find the snare, compare tempos, steady or syncopated.",
    builders: [snareQuestion, fasterQuestion, steadyOrSyncopatedQuestion],
  },
  {
    id: "melody",
    label: "🎵 Melody & Harmony",
    desc: "One note or many? Up or down? Major or minor?",
    builders: [melodyOrChordQuestion, howManyQuestion, upOrDownQuestion, majorMinorQuestion],
  },
  {
    id: "mixed",
    label: "🎲 Mixed",
    desc: "A bit of everything.",
    builders: [
      melodyOrChordQuestion,
      snareQuestion,
      fasterQuestion,
      howManyQuestion,
      majorMinorQuestion,
      steadyOrSyncopatedQuestion,
      upOrDownQuestion,
    ],
  },
];

const ROUND_LENGTH = 5;

function ratingFor(right) {
  if (right === 5) return "🏆 Perfect round!";
  if (right === 4) return "🌟 Great ears!";
  if (right === 3) return "👍 Solid — keep listening!";
  return "💪 Good practice — replay the clips as often as you like.";
}

// Pick a builder, avoiding the same question type twice in a row.
function nextBuilder(builders, last) {
  const choices = builders.length > 1 ? builders.filter((b) => b !== last) : builders;
  return pick(choices);
}

export default function Quiz() {
  const playerRef = useRef(null);
  const lastBuilderRef = useRef(null);
  const [topic, setTopic] = useState(null);
  const [qNum, setQNum] = useState(0);
  const [question, setQuestion] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [picked, setPicked] = useState(null);
  const [right, setRight] = useState(0);
  const [roundDone, setRoundDone] = useState(false);

  useEffect(() => {
    playerRef.current = new Player();
    playerRef.current.onstop = () => setIsPlaying(false);
    return () => playerRef.current.stop();
  }, []);

  const drawQuestion = (t) => {
    const builder = nextBuilder(t.builders, lastBuilderRef.current);
    lastBuilderRef.current = builder;
    setQuestion(builder());
  };

  const startRound = (t) => {
    playerRef.current.stop();
    lastBuilderRef.current = null;
    setTopic(t);
    setRight(0);
    setQNum(1);
    setPicked(null);
    setRoundDone(false);
    drawQuestion(t);
  };

  const nextQuestion = () => {
    playerRef.current.stop();
    if (qNum >= ROUND_LENGTH) {
      setRoundDone(true);
      setQuestion(null);
      return;
    }
    setPicked(null);
    setQNum(qNum + 1);
    drawQuestion(topic);
  };

  const backToTopics = () => {
    playerRef.current.stop();
    setTopic(null);
    setQuestion(null);
    setRoundDone(false);
    setQNum(0);
  };

  const playClip = () => {
    if (!question || isPlaying) return;
    setIsPlaying(true);
    question.play(playerRef.current, () => setIsPlaying(false));
  };

  const choose = (idx) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === question.answer) setRight((r) => r + 1);
  };

  return (
    <section className="concept-card">
      <header className="concept-card-header">
        <span className="concept-card-emoji" aria-hidden="true">🧠</span>
        <div>
          <h2>Ear Quiz</h2>
          <p className="concept-card-tagline">
            Five questions per round — can you hear the difference?
          </p>
        </div>
      </header>

      {!topic && (
        <div className="quiz-start">
          <p>
            Pick a topic. Each round is {ROUND_LENGTH} listening questions —
            replay every clip as many times as you like.
          </p>
          <div className="quiz-topics">
            {TOPICS.map((t) => (
              <button key={t.id} className="demo-tile" onClick={() => startRound(t)}>
                <span className="demo-tile-label">{t.label}</span>
                <span className="demo-tile-desc">{t.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {topic && !roundDone && question && (
        <div className="quiz-body">
          <div className="quiz-round-bar">
            <span className="quiz-score" aria-live="polite">
              Question <strong>{qNum} / {ROUND_LENGTH}</strong> · Score{" "}
              <strong>{right}</strong>
            </span>
            <button className="btn btn-ghost quiz-quit" onClick={backToTopics}>
              ← Topics
            </button>
          </div>
          <p className="quiz-prompt">{question.prompt}</p>
          <button className="btn btn-secondary" onClick={playClip} disabled={isPlaying}>
            {isPlaying ? "🔊 Playing…" : "🔊 Play the clip"}
          </button>
          <div className="quiz-options">
            {question.options.map((opt, i) => {
              let cls = "quiz-option";
              if (picked !== null) {
                if (i === question.answer) cls += " quiz-option-right";
                else if (i === picked) cls += " quiz-option-wrong";
              }
              return (
                <button key={opt} className={cls} onClick={() => choose(i)} disabled={picked !== null}>
                  {opt}
                </button>
              );
            })}
          </div>
          <div aria-live="polite">
            {picked !== null && (
              <div className="quiz-result">
                <p className={picked === question.answer ? "quiz-correct" : "quiz-incorrect"}>
                  {picked === question.answer ? "✅ Correct!" : "❌ Not quite."}
                </p>
                <p className="quiz-explain">{question.explain}</p>
                <button className="btn btn-primary" onClick={nextQuestion}>
                  {qNum >= ROUND_LENGTH ? "Finish round →" : "Next question →"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {roundDone && (
        <div className="quiz-complete" aria-live="polite">
          <p className="quiz-complete-score">
            Round complete: <strong>{right} / {ROUND_LENGTH}</strong>
          </p>
          <p className="quiz-complete-rating">{ratingFor(right)}</p>
          <div className="demo-controls">
            <button className="btn btn-primary" onClick={() => startRound(topic)}>
              🔁 Another {topic.label} round
            </button>
            <button className="btn btn-ghost" onClick={backToTopics}>
              Change topic
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
