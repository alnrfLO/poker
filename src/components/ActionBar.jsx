import { useState } from "react";
import { ACTIONS, PLAYER_STATUS } from "../utils/constants";
import { Chip } from "./ChipStack";

const CHIP_VALUES = [1, 5, 10, 25, 50, 100, 500];

export default function ActionBar({ player, currentBet, minRaise = 20, onAction, disabled = false }) {
  const [pendingBet, setPendingBet] = useState(0);

  if (!player || !player.isHuman || player.status !== PLAYER_STATUS.ACTIVE) return null;

  const toCall = Math.max(0, currentBet - player.bet);
  const canCheck = toCall === 0;
  const maxBet = player.chips;

  function addChip(value) {
    setPendingBet((prev) => Math.min(prev + value, maxBet));
  }

  function confirmAction() {
    if (pendingBet === 0) onAction(canCheck ? ACTIONS.CHECK : ACTIONS.CALL);
    else if (pendingBet <= toCall) onAction(ACTIONS.CALL);
    else onAction(ACTIONS.RAISE, pendingBet - toCall);
    setPendingBet(0);
  }

  const raising = pendingBet > toCall;
  const allIn = pendingBet >= maxBet || (!raising && toCall >= maxBet);
  const raiseTo = Math.min(player.bet + Math.max(pendingBet, toCall + minRaise), player.bet + maxBet);
  const label = allIn
    ? `Tapis ${player.bet + maxBet}`
    : raising
      ? `Relancer à ${raiseTo}`
      : canCheck && pendingBet === 0
        ? "Parole"
        : `Suivre ${toCall}`;

  return (
    <div className="panel p-4 w-full sm:w-[360px] flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-[var(--text-2)]">{toCall > 0 ? `${toCall} pour suivre` : "Personne n'a misé"}</span>
        {pendingBet > 0 && (
          <button className="text-[var(--text-2)] hover:text-[var(--ivory)]" onClick={() => setPendingBet(0)}>
            Effacer <span className="num text-[var(--ivory)]">{pendingBet}</span>
          </button>
        )}
      </div>
      <div className="flex justify-between gap-1" role="group" aria-label="Ajouter des jetons à la mise">
        {CHIP_VALUES.map((v) => (
          <button
            key={v}
            onClick={() => addChip(v)}
            disabled={disabled || pendingBet >= maxBet || v > maxBet}
            className="rounded-full transition-transform duration-100 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-30"
            aria-label={`Ajouter ${v}`}
          >
            <Chip value={v} size={40} label />
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          className="btn btn-danger flex-1"
          disabled={disabled}
          onClick={() => {
            onAction(ACTIONS.FOLD);
            setPendingBet(0);
          }}
        >
          Se coucher
        </button>
        <button className="btn btn-primary flex-[1.6] num" disabled={disabled} onClick={confirmAction}>
          {label}
        </button>
      </div>
    </div>
  );
}
