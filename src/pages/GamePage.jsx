import { useState } from "react";
import Table from "../components/Table";
import Chat from "../components/Chat";
import { useGameState } from "../hooks/useGameState";
import { PHASES, CONFIG } from "../utils/constants";
import { startHand, applyAction } from "../utils/engine";

function CopyCode({ roomId }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button className="btn btn-secondary h-10 px-4 text-sm" onClick={copy}>
      {copied ? "Code copié" : "Copier le code"}
    </button>
  );
}

export default function GamePage({ roomId, playerId, onLeave }) {
  const { gameState, transact } = useGameState(roomId);

  const isHost = gameState?.players?.[0]?.id === playerId;

  function handleAction(action, raiseBy = 0) {
    return transact((room) => applyAction(room, playerId, action, raiseBy));
  }

  function handleNextRound() {
    return transact((room) => {
      const list = room.players || [];
      if (room.phase === PHASES.SHOWDOWN) return startHand(list, ((room.dealerIndex ?? 0) + 1) % list.length);
      if (room.phase === PHASES.FINISHED) return startHand(list.map((p) => ({ ...p, chips: CONFIG.STARTING_CHIPS })), 0);
      return null;
    });
  }
  const isWaiting = gameState?.phase === PHASES.WAITING;
  const players = gameState?.players || [];

  function handleStart() {
    return transact((room) => (room.phase === PHASES.WAITING && (room.players || []).length >= 2 ? startHand(room.players, 0) : null));
  }

  return (
    <div className="relative">
      <Table
        gameState={gameState}
        playerId={playerId}
        onAction={handleAction}
        onNewRound={handleNextRound}
        roomId={roomId}
        onLeave={onLeave}
        headerAction={<Chat roomId={roomId} playerName={players.find((p) => p.id === playerId)?.name || "Joueur"} />}
      />

      {isWaiting && (
        <div className="fixed inset-0 z-30 grid place-items-center p-4 bg-[rgba(10,12,13,0.78)]" role="dialog" aria-modal="true" aria-labelledby="waiting-title">
          <div className="panel dealt w-full max-w-md p-7 flex flex-col gap-6">
            <div>
              <h2 id="waiting-title" className="font-display text-2xl font-medium">Ta salle est prête</h2>
              <p className="mt-1 text-[var(--text-2)]">Envoie ce code à tes amis pour qu'ils te rejoignent.</p>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl px-5 py-4 bg-[var(--night)] border border-[var(--line)]">
              <span className="font-display num text-4xl tracking-[0.12em]">{roomId}</span>
              <CopyCode roomId={roomId} />
            </div>

            <div>
              <p className="text-sm text-[var(--text-2)] mb-2">
                Joueurs à table <span className="num">{players.length}/4</span>
              </p>
              <ul className="flex flex-col gap-1.5">
                {players.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-lg px-3 h-11 bg-[var(--night-3)]">
                    <span className="w-2 h-2 rounded-full bg-[var(--good)]" aria-hidden="true" />
                    <span className="font-medium">{p.name}</span>
                    {p.id === playerId && <span className="tag">Toi</span>}
                    {p.isHost && <span className="text-[13px] text-[var(--text-2)] ml-auto">Hôte</span>}
                  </li>
                ))}
                {Array.from({ length: Math.max(0, 2 - players.length) }, (_, i) => (
                  <li key={`empty-${i}`} className="flex items-center rounded-lg px-3 h-11 border border-dashed border-[var(--line-strong)] text-[var(--text-3)] text-sm">
                    Place libre
                  </li>
                ))}
              </ul>
            </div>

            {isHost ? (
              <button className="btn btn-primary w-full" disabled={players.length < 2} onClick={handleStart}>
                {players.length < 2 ? "Il faut au moins 2 joueurs" : "Lancer la partie"}
              </button>
            ) : (
              <p className="text-center text-[var(--text-2)]">La partie démarre quand l'hôte la lance</p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
