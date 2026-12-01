import React from "react";
import { HAND_NAMES } from "../utils/constants";
import Hand from "./Hand";

export default function WinnerModal({ winner, handResult, pot, onNewRound }) {
  if (!winner) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-[rgba(10,12,13,0.72)]" role="dialog" aria-modal="true" aria-labelledby="winner-title">
      <div className="panel dealt w-full max-w-sm p-7 flex flex-col items-center gap-5 text-center">
        <div>
          <h2 id="winner-title" className="font-display text-3xl font-medium">{winner.name} remporte le pot</h2>
          {winner.byFold ? <p className="mt-1 text-[var(--text-2)]">Tout le monde s'est couché</p> : handResult && <p className="mt-1 text-[var(--text-2)]">{HAND_NAMES[handResult.rank]}</p>}
        </div>
        {!winner.byFold && winner.hand?.length > 0 && <Hand cards={winner.hand} size="lg" />}
        <p className="font-display text-4xl num text-[var(--brass)]">+{pot}</p>
        <button className="btn btn-primary w-full" onClick={onNewRound}>Distribuer la manche suivante</button>
      </div>
    </div>
  );
}
