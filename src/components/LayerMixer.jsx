import { useState } from "react";

/*
Shared instrument mixer. `layers` is [{ id, emoji, name, role }];
`playerRef` is a ref to a Player. Mute/solo/volume apply live and persist
across plays (the Player keeps mixer state between play() calls).
Solo is reversible: releasing it restores the previous mute states.
*/
export default function LayerMixer({ layers, playerRef }) {
  const [muted, setMuted] = useState({});
  const [solo, setSolo] = useState({});
  const [volume, setVolume] = useState({});

  const toggleMute = (id) => {
    const next = !muted[id];
    setMuted({ ...muted, [id]: next });
    playerRef.current.setTrackMuted(id, next);
  };

  const toggleSolo = (id) => {
    const next = !solo[id];
    setSolo({ ...solo, [id]: next });
    playerRef.current.setTrackSolo(id, next);
  };

  const changeVolume = (id, v) => {
    setVolume({ ...volume, [id]: v });
    playerRef.current.setTrackVolume(id, v);
  };

  const anySolo = Object.values(solo).some(Boolean);

  return (
    <div className="layer-list" role="group" aria-label="Instrument mixer">
      {layers.map((layer) => {
        const isMuted = !!muted[layer.id];
        const isSolo = !!solo[layer.id];
        const audible = anySolo ? isSolo : !isMuted;
        return (
          <div
            key={layer.id}
            className={`layer-row ${audible ? "layer-row-on" : "layer-row-off"}`}
          >
            <span className="layer-emoji" aria-hidden="true">{layer.emoji}</span>
            <span className="layer-info">
              <span className="layer-name">{layer.name}</span>
              <span className="layer-role">{layer.role}</span>
            </span>
            <label className="layer-volume">
              <span className="visually-hidden">{layer.name} volume</span>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round((volume[layer.id] ?? 1) * 100)}
                onChange={(e) => changeVolume(layer.id, Number(e.target.value) / 100)}
              />
            </label>
            <button
              className={`mixer-btn ${isSolo ? "mixer-btn-solo-on" : ""}`}
              onClick={() => toggleSolo(layer.id)}
              aria-pressed={isSolo}
              aria-label={`Solo ${layer.name}`}
              title="Solo: hear only this layer"
            >
              S
            </button>
            <button
              className={`mixer-btn ${isMuted ? "mixer-btn-mute-on" : ""}`}
              onClick={() => toggleMute(layer.id)}
              aria-pressed={isMuted}
              aria-label={`Mute ${layer.name}`}
              title="Mute this layer"
            >
              M
            </button>
          </div>
        );
      })}
      <p className="mixer-hint">
        <strong>M</strong> mutes a layer · <strong>S</strong> solos it (hear it
        alone — un-solo brings everything back the way it was) · slider sets
        its volume.
      </p>
    </div>
  );
}
