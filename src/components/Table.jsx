import Board from "./Board";
import Pot from "./Pot";
import PlayerList from "./PlayerList";
import Player from "./Player";
import Hand from "./Hand";
import ActionBar from "./ActionBar";
import WinnerModal from "./WinnerModal";
import { PHASES } from "../utils/constants";

const STEPS = [
  { id: PHASES.PREFLOP, label: "Preflop" },
  { id: PHASES.FLOP, label: "Flop" },
  { id: PHASES.TURN, label: "Turn" },
  { id: PHASES.RIVER, label: "River" },
  { id: PHASES.SHOWDOWN, label: "Abattage" },
];

function Steps({ phase }) {
  const current = STEPS.findIndex((s) => s.id === phase);
  return (
    <ol className="flex items-center gap-1 text-[13px]" aria-label="Étape de la manche">
      {STEPS.map((s, i) => (
        <li
          key={s.id}
          className="px-2.5 h-7 grid place-items-center rounded-md"
          style={{
            background: i === current ? "var(--night-3)" : "transparent",
            color: i === current ? "var(--ivory)" : i < current ? "var(--text-2)" : "var(--text-3)",
          }}
          aria-current={i === current ? "step" : undefined}
        >
          {s.label}
        </li>
      ))}
    </ol>
  );
}

export default function Table({ gameState, playerId, onAction, onNewRound, roomId, onLeave, headerAction }) {
  if (!gameState) {
    return (
      <div className="page items-center justify-center text-[var(--text-2)]">Connexion à la salle</div>
    );
  }

  const {
    players = [],
    communityCards = [],
    pot = 0,
    phase,
    currentPlayerIndex,
    dealerIndex,
    currentBet = 0,
    winner,
    result,
  } = gameState;

  const me = players.find((p) => p.id === playerId);
  const meIndex = players.findIndex((p) => p.id === playerId);
  const isShowdown = phase === PHASES.SHOWDOWN;
  const isOver = isShowdown || phase === PHASES.FINISHED;
  const isWaiting = phase === PHASES.WAITING;
  const isMyTurn = players[currentPlayerIndex]?.id === playerId;
  const turnName = players[currentPlayerIndex]?.name;

  return (
    <div className="page">
      <header className="topbar">
        <div className="flex items-center gap-4">
          <span className="brand">
            <img src="/logo.svg" alt="" className="w-11 h-11 -my-2" />
            Poker
          </span>
          {roomId && <span className="text-sm text-[var(--text-2)] hidden sm:inline">Salle <span className="num text-[var(--ivory)]">{roomId}</span></span>}
        </div>
        <div className="hidden md:block">{!isWaiting && <Steps phase={phase} />}</div>
        <div className="flex items-center gap-1">
          {headerAction}
          <button className="btn btn-ghost" onClick={onLeave}>Quitter</button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-between gap-6 px-4 py-6 sm:py-8">
        <PlayerList
          players={players}
          currentPlayerIndex={currentPlayerIndex}
          dealerIndex={dealerIndex}
          showAllCards={isShowdown && !result?.byFold}
          localPlayerId={playerId}
        />

        <section className="felt felt-table w-full max-w-[760px] px-4 py-9 sm:px-14 sm:py-14 flex flex-col items-center gap-5" aria-label="Table">
          <Board cards={communityCards} />
          <Pot amount={pot} />
          {!isWaiting && !isOver && (
            <p className="text-sm text-[#d9e6dc]" aria-live="polite">
              {isMyTurn ? "À toi de jouer" : `${turnName} réfléchit`}
            </p>
          )}
        </section>

        {me && (
          <div className="w-full max-w-[760px] flex flex-col sm:flex-row items-center sm:items-end justify-between gap-5">
            <div className="flex items-end gap-4">
              <Hand cards={me.hand || []} hidden={false} size="lg" />
              <Player
                player={me}
                isCurrentPlayer={meIndex === currentPlayerIndex && !isWaiting && !isOver}
                isDealer={meIndex === dealerIndex}
                localPlayerId={playerId}
                compact
              />
            </div>
            {!isWaiting && !isOver && (
              <ActionBar player={me} currentBet={currentBet} minRaise={gameState.minRaise} onAction={onAction} disabled={!isMyTurn} />
            )}
          </div>
        )}
      </main>

      {isOver && <WinnerModal phase={phase} winner={winner} result={result} onNewRound={onNewRound} />}
    </div>
  );
}
