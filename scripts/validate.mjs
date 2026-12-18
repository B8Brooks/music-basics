// Lightweight data validation: run with `npm run validate`.
// Checks song transcriptions, rhythm patterns, generated grooves, the Song
// Builder arrangement, and practice-loop clipping/pickup behavior.

import {
  SONG_LIBRARY,
  CHORDS,
  RHYTHM_PATTERNS,
  rhythmPatternEvents,
  libraryEvents,
  practiceLoop,
  clipEvents,
  builderSong,
  drumGroove,
  pulseEvents,
} from "../src/lib/songs.js";

let failures = 0;
const fail = (msg) => {
  failures++;
  console.error(`  ✗ ${msg}`);
};
const ok = (msg) => console.log(`  ✓ ${msg}`);

const KNOWN_TYPES = new Set(["lead", "chord", "bass", "kick", "snare", "hat"]);

function checkEvents(label, events, { maxBeat } = {}) {
  for (const ev of events) {
    if (!KNOWN_TYPES.has(ev.type)) fail(`${label}: unknown event type "${ev.type}"`);
    if (!(ev.beat >= 0)) fail(`${label}: bad beat ${ev.beat}`);
    if (ev.dur !== undefined && !(ev.dur > 0)) fail(`${label}: non-positive dur at beat ${ev.beat}`);
    if (maxBeat !== undefined && ev.beat + (ev.dur || 0) > maxBeat + 0.001) {
      fail(`${label}: event at beat ${ev.beat} (dur ${ev.dur || 0}) extends past ${maxBeat}`);
    }
    if (ev.type === "lead" || ev.type === "bass") {
      if (typeof ev.midi !== "number" || Number.isNaN(ev.midi) || ev.midi < 21 || ev.midi > 108) {
        fail(`${label}: bad midi ${ev.midi} at beat ${ev.beat}`);
      }
    }
    if (ev.type === "chord" && (!Array.isArray(ev.midis) || ev.midis.length < 2)) {
      fail(`${label}: chord without midis at beat ${ev.beat}`);
    }
  }
}

console.log("Song data:");
for (const s of SONG_LIBRARY) {
  const label = s.title;
  const before = failures;
  if (![3, 4].includes(s.beatsPerBar)) fail(`${label}: beatsPerBar must be 3 or 4`);
  if (s.beats % s.beatsPerBar !== 0) fail(`${label}: beats not a whole number of bars`);
  for (const c of s.chords) {
    if (!CHORDS[c.name]) fail(`${label}: unknown chord "${c.name}"`);
  }
  for (const note of s.notes) {
    if (note.beat < -s.beatsPerBar) fail(`${label}: pickup longer than the count-in bar`);
    if (note.beat + note.dur > s.beats + 0.5) fail(`${label}: note past the end (${note.name}@${note.beat})`);
  }
  for (let b = 0; b < s.beats; b += s.beatsPerBar) {
    if (!s.chords.some((c) => b >= c.beat && b < c.beat + c.dur)) {
      fail(`${label}: no chord covering beat ${b}`);
    }
  }
  if (failures === before) ok(label);
}

console.log("Library arrangements:");
for (const s of SONG_LIBRARY) {
  const before = failures;
  const arr = libraryEvents(s);
  checkEvents(s.title, arr.events, { maxBeat: arr.beats });
  if (arr.loopStart !== s.beatsPerBar) fail(`${s.title}: loopStart should equal beatsPerBar`);
  const countIn = arr.events.filter((e) => e.once);
  if (countIn.length !== s.beatsPerBar) fail(`${s.title}: count-in should be ${s.beatsPerBar} once-flagged clicks`);
  if (countIn.some((e) => e.beat >= arr.loopStart)) fail(`${s.title}: once-flagged event inside the loop region`);
  // Pickups must be non-once events before loopStart so loop passes replay them.
  const pickups = s.notes.filter((n) => n.beat < 0);
  const pickupEvents = arr.events.filter((e) => e.type === "lead" && e.beat < arr.loopStart);
  if (pickupEvents.length !== pickups.length) {
    fail(`${s.title}: expected ${pickups.length} pickup events before loopStart, found ${pickupEvents.length}`);
  }
  if (pickupEvents.some((e) => e.once)) fail(`${s.title}: pickup notes must not be once-flagged`);
  if (failures === before) ok(`${s.title} (${arr.events.length} events, loopStart ${arr.loopStart})`);
}

console.log("Practice loops:");
for (const s of SONG_LIBRARY) {
  const before = failures;
  const loop = practiceLoop(s, 2);
  const expectEnd = s.beatsPerBar * 3; // count-in + 2 bars
  if (loop.beats !== expectEnd) fail(`${s.title}: practice loop should span ${expectEnd} beats`);
  checkEvents(`${s.title} practice`, loop.events, { maxBeat: loop.beats });
  if (failures === before) ok(`${s.title} practice loop (${loop.events.length} events)`);
}

console.log("Rhythm patterns:");
for (const p of RHYTHM_PATTERNS) {
  const before = failures;
  if (!p.hits.length) fail(`${p.id}: no hits`);
  for (const h of p.hits) {
    if (!(h >= 0 && h < 8)) fail(`${p.id}: hit ${h} outside the 2-bar loop`);
  }
  checkEvents(`rhythm ${p.id}`, rhythmPatternEvents(p), { maxBeat: 8 });
  if (failures === before) ok(p.id);
}

console.log("Grooves & Song Builder:");
checkEvents("drumGroove(2)", drumGroove(2), { maxBeat: 8 });
ok("drumGroove");
checkEvents("pulseEvents(1)", pulseEvents(1), { maxBeat: 4 });
ok("pulseEvents");
const builder = builderSong();
checkEvents("builderSong", builder.events, { maxBeat: builder.beats });
if (builder.beats !== 32) fail("builderSong should be 32 beats");
ok(`builderSong (${builder.events.length} events)`);
const twoBar = clipEvents(builder.events, 8);
checkEvents("builder 2-bar clip", twoBar, { maxBeat: 8 });
ok(`builder 2-bar clip (${twoBar.length} events)`);

if (failures) {
  console.error(`\n${failures} validation failure(s).`);
  process.exit(1);
}
console.log("\nAll validations passed.");
