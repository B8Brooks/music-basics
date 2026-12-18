import { useState } from "react";

/*
Real hit songs, played through YouTube's embedded player, which streams
under YouTube's licenses with the rightsholders. The app hosts no
copyrighted audio; it adds the ear-training notes around the official
videos. Embeds are click-to-load, so no YouTube request happens until the
user asks for a video.
*/

const EXERCISES = [
  {
    id: "Zi_XLOBDo_Y",
    title: "Billie Jean",
    artist: "Michael Jackson",
    emoji: "🕺",
    focus: "The beat",
    listenFor: [
      "Count “1, 2, 3, 4” with the drums — the kick never wavers.",
      "The sharp snare crack lands on 2 and 4 (the backbeat).",
      "Then find the bassline — the low melody looping underneath.",
    ],
    tryNext: "Tap along in 🥁 Tap the Beat at 120 BPM.",
  },
  {
    id: "-tJYN-eG1zk",
    title: "We Will Rock You",
    artist: "Queen",
    emoji: "👟",
    focus: "Beat with no instruments",
    listenFor: [
      "Stomp-stomp-CLAP: the whole beat is feet and hands.",
      "The clap sits on the backbeat — right where a snare would be.",
      "Notice there's no melody instrument at all until the guitar solo.",
    ],
    tryNext: "Compare with the pulse demo in 🚀 Start Here → The Beat.",
  },
  {
    id: "ZbZSe6N_BXs",
    title: "Happy",
    artist: "Pharrell Williams",
    emoji: "😊",
    focus: "Backbeat claps & rhythm",
    listenFor: [
      "The claps hit beats 2 and 4 — clap along with them.",
      "The vocal rhythm dances around the steady pulse underneath.",
    ],
    tryNext: "Hear the same 2-and-4 snare in the 🎛️ Song Builder drums.",
  },
  {
    id: "OPf0YbXqDm0",
    title: "Uptown Funk",
    artist: "Mark Ronson ft. Bruno Mars",
    emoji: "🎺",
    focus: "Rhythm vs. beat",
    listenFor: [
      "The beat is dead steady — but the instruments play choppy, syncopated rhythms on top.",
      "That pull between steady pulse and jumpy pattern is a big part of what makes it feel funky.",
    ],
    tryNext: "Revisit 🚀 Start Here → Rhythm and try “The Dancer” pattern.",
  },
  {
    id: "0J2QdDbelmY",
    title: "Seven Nation Army",
    artist: "The White Stripes",
    emoji: "⚡",
    focus: "A melody everyone knows",
    listenFor: [
      "That famous riff is a seven-note melody — one note at a time.",
      "It's low and played on a guitar, but it's a melody all the same — you can hum it.",
    ],
    tryNext: "Hunt for it by ear on the 🎹 Keyboard (start on E).",
  },
  {
    id: "CGj85pVzRJs",
    title: "Let It Be",
    artist: "The Beatles",
    emoji: "🎹",
    focus: "Chords under a melody",
    listenFor: [
      "The piano plays chords — stacked notes — while Paul sings the melody over them.",
      "It uses the same four-chord family as the Song Builder: C, G, Am, F.",
    ],
    tryNext: "Play 🎛️ Song Builder and solo the chords layer.",
  },
  {
    id: "hLQl3WQQoQ0",
    title: "Someone Like You",
    artist: "Adele",
    emoji: "💔",
    focus: "A looping chord pattern",
    listenFor: [
      "The piano repeats a short chord pattern through the verses.",
      "The melody and the feeling change; the harmony underneath keeps cycling.",
    ],
    tryNext: "Compare with the four-chord loop in 🎛️ Song Builder.",
  },
  {
    id: "rYEDA3JcQqw",
    title: "Rolling in the Deep",
    artist: "Adele",
    emoji: "🌊",
    focus: "Layers entering one by one",
    listenFor: [
      "It opens with just voice and guitar.",
      "Then listen for each new layer arriving — the kick drum, more instruments, backing voices — until the full chorus hits.",
      "This is the 🎛️ Song Builder happening in a real hit.",
    ],
    tryNext: "Rebuild it: in 🎛️ Song Builder, mute everything, then add layers one at a time.",
  },
];

function EmbedCard({ ex }) {
  const [loaded, setLoaded] = useState(false);
  const [thumbBroken, setThumbBroken] = useState(false);

  return (
    <article className="listen-card">
      <header className="listen-card-header">
        <span className="listen-emoji" aria-hidden="true">{ex.emoji}</span>
        <div>
          <h3 className="listen-title">
            {ex.title} <span className="listen-artist">— {ex.artist}</span>
          </h3>
          <p className="listen-focus">Listening focus: {ex.focus}</p>
        </div>
      </header>

      <ul className="listen-points">
        {ex.listenFor.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>

      <div className="listen-video">
        {loaded ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${ex.id}?autoplay=1`}
            title={`${ex.title} — ${ex.artist} (official video on YouTube)`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            className="listen-load"
            onClick={() => setLoaded(true)}
            aria-label={`Load and play the official video of ${ex.title} by ${ex.artist}`}
          >
            {!thumbBroken && (
              <img
                src={`https://i.ytimg.com/vi/${ex.id}/hqdefault.jpg`}
                alt=""
                loading="lazy"
                onError={() => setThumbBroken(true)}
              />
            )}
            <span className="listen-load-label">▶ Play the official video</span>
          </button>
        )}
      </div>

      <p className="listen-links">
        <a href={`https://www.youtube.com/watch?v=${ex.id}`} target="_blank" rel="noreferrer">
          Watch on YouTube ↗
        </a>
        <span className="listen-next">Then: {ex.tryNext}</span>
      </p>
    </article>
  );
}

export default function ListeningRoom() {
  const [whyOpen, setWhyOpen] = useState(false);

  return (
    <section className="concept-card">
      <header className="concept-card-header">
        <span className="concept-card-emoji" aria-hidden="true">🎧</span>
        <div>
          <h2>Listening Room</h2>
          <p className="concept-card-tagline">
            Real hit songs — with a guide for what to listen for.
          </p>
        </div>
      </header>

      <p>
        Everything you&apos;ve practiced in this app lives inside real records.
        Each song below plays through YouTube&apos;s official player. Read the{" "}
        <strong>listen-for</strong> notes first, then play the video and hunt
        for those parts with your ears.
      </p>

      <div className="listen-list">
        {EXERCISES.map((ex) => (
          <EmbedCard key={ex.id} ex={ex} />
        ))}
      </div>

      <div className="listen-why">
        <button className="btn btn-ghost" onClick={() => setWhyOpen(!whyOpen)} aria-expanded={whyOpen}>
          {whyOpen ? "▾" : "▸"} Why doesn&apos;t the app just play the hits itself?
        </button>
        {whyOpen && (
          <p className="listen-why-body">
            Every song has two copyrights — the recording and the written
            music — and there&apos;s no “short clips are free” rule, even for
            education. So this app only synthesizes tunes old enough to be
            public domain, and plays modern songs through YouTube&apos;s player,
            which is licensed with the rightsholders.
          </p>
        )}
      </div>
    </section>
  );
}
