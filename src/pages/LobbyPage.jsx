import React, { useState } from "react";
import { useRoom } from "../hooks/useRoom";

export default function LobbyPage({ onJoin, onBack }) {
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [mode, setMode] = useState("create");
  const { createRoom, joinRoom, error, loading } = useRoom();

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    if (mode === "create") {
      const id = await createRoom(name.trim());
      if (id) onJoin(id, 0);
    } else {
      if (!roomCode.trim()) return;
      const code = roomCode.trim().toUpperCase();
      const result = await joinRoom(code, name.trim());
      if (result !== false) onJoin(code, result);
    }
  }

  const ready = name.trim() && (mode === "create" || roomCode.trim().length > 0);

  return (
    <div className="page">
      <header className="topbar">
        <span className="brand">
          <img src="/logo.svg" alt="" className="w-11 h-11 -my-2" />
          Poker
        </span>
        <button className="btn btn-ghost" onClick={onBack}>Retour à l'accueil</button>
      </header>

      <main className="flex-1 grid place-items-center px-4 py-10">
        <form onSubmit={submit} className="panel w-full max-w-[420px] p-7 flex flex-col gap-6">
          <div>
            <h1 className="font-display text-3xl font-medium">Rejoindre la table</h1>
            <p className="mt-1 text-[var(--text-2)]">Ouvre une nouvelle salle ou entre le code qu'un ami t'a envoyé.</p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--night)] border border-[var(--line)]" role="tablist">
            {[
              ["create", "Nouvelle salle"],
              ["join", "J'ai un code"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={mode === id}
                onClick={() => setMode(id)}
                className="h-10 rounded-lg text-sm font-medium transition-colors"
                style={{ background: mode === id ? "var(--night-3)" : "transparent", color: mode === id ? "var(--ivory)" : "var(--text-2)" }}
              >
                {label}
              </button>
            ))}
          </div>

          <div>
            <label className="label" htmlFor="pseudo">Ton pseudo</label>
            <input id="pseudo" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Par exemple Rafa" maxLength={12} autoComplete="nickname" />
          </div>

          {mode === "join" && (
            <div>
              <label className="label" htmlFor="code">Code de la salle</label>
              <input
                id="code"
                className="field h-14 font-display num text-2xl tracking-[0.2em] uppercase"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="A1B2C3"
                maxLength={6}
                autoComplete="off"
              />
            </div>
          )}

          {error && (
            <p className="rounded-lg px-4 py-3 text-sm bg-[rgba(184,64,47,0.12)] text-[#e8a294] border border-[rgba(184,64,47,0.35)]" role="alert">
              {error}
            </p>
          )}

          <button className="btn btn-primary w-full" disabled={!ready || loading}>
            {loading ? (mode === "create" ? "Ouverture de la salle" : "Connexion") : mode === "create" ? "Ouvrir la salle" : "Rejoindre la salle"}
          </button>
        </form>
      </main>
    </div>
  );
}
