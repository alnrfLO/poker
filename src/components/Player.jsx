import Hand from "./Hand";
import ChipStack from "./ChipStack";
import { PLAYER_STATUS } from "../utils/constants";

export default function Player({ player, isCurrentPlayer, isDealer, showCards = false, localPlayerId, compact = false }) {
  const isFolded = player.status === PLAYER_STATUS.FOLDED;
  const isAllIn = player.status === PLAYER_STATUS.ALL_IN;
  const isOut = player.status === PLAYER_STATUS.OUT;
  const isMe = player.id === localPlayerId;

  return (
    <div
      className={`flex flex-col items-center gap-2 transition-opacity duration-200 ${isFolded || isOut ? "opacity-45" : ""}`}
      aria-current={isCurrentPlayer ? "true" : undefined}
    >
      {!compact && (
        <div className={showCards ? "" : "hidden sm:block"}>
          <Hand cards={player.hand || []} hidden={!showCards} small />
        </div>
      )}
      <div
        className="panel flex items-center gap-2.5 px-3 py-2 min-w-[120px]"
        style={{
          borderColor: isCurrentPlayer ? "var(--brass)" : undefined,
          animation: isCurrentPlayer ? "turn-pulse 1.6s ease-in-out infinite" : undefined,
        }}
      >
        <span
          className="grid place-items-center w-8 h-8 rounded-full text-sm font-semibold shrink-0"
          style={{ background: isMe ? "var(--brass)" : "var(--night-3)", color: isMe ? "#1b1408" : "var(--ivory)" }}
        >
          {player.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-medium leading-tight">
            <span className="truncate max-w-[96px]">{player.name}</span>
            {isDealer && <span className="dealer" title="Donneur">D</span>}
          </p>
          <p className="text-[13px] text-[var(--text-2)] num leading-tight">
            {isOut ? "Éliminé" : isFolded ? "Couché" : isAllIn ? "Tapis" : `${player.chips} jetons`}
          </p>
        </div>
      </div>
      {player.bet > 0 && (
        <div className="flex items-center gap-1.5">
          <ChipStack amount={player.bet} size={18} />
          <span className="text-[13px] num text-[var(--ivory)]">{player.bet}</span>
        </div>
      )}
    </div>
  );
}
