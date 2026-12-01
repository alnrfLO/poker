import { HAND_NAMES, PHASES } from "../utils/constants";
import Hand from "./Hand";

export default function WinnerModal({ phase, winner, result, onNewRound }) {
  const finished = phase === PHASES.FINISHED;
  const winners = result?.winners || [];
  const split = winners.length > 1;

  let title;
  let subtitle;
  if (finished) {
    title = winner ? `${winner.name} gagne la partie` : "Partie terminée";
    subtitle = "Plus qu'un joueur avec des jetons";
  } else if (split) {
    title = "Pot partagé";
    subtitle = HAND_NAMES[result.rank];
  } else if (winners[0]) {
    title = `${winners[0].name} remporte le pot`;
    subtitle = result.byFold ? "Tout le monde s'est couché" : HAND_NAMES[result.rank];
  } else {
    return null;
  }

  const solo = !finished && !split && !result?.byFold ? winners[0] : null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-[rgba(10,12,13,0.72)]" role="dialog" aria-modal="true" aria-labelledby="winner-title">
      <div className="panel dealt w-full max-w-sm p-7 flex flex-col items-center gap-5 text-center">
        <div>
          <h2 id="winner-title" className="font-display text-3xl font-medium">{title}</h2>
          {subtitle && <p className="mt-1 text-[var(--text-2)]">{subtitle}</p>}
        </div>
        {solo?.hand?.length > 0 && <Hand cards={solo.hand} size="lg" />}
        {!finished && !split && winners[0] && (
          <p className="font-display text-4xl num text-[var(--brass)]">+{winners[0].amount}</p>
        )}
        {split && (
          <ul className="w-full flex flex-col gap-1.5">
            {winners.map((w) => (
              <li key={w.id} className="flex items-center justify-between rounded-lg px-3 h-11 bg-[var(--night-3)]">
                <span className="font-medium">{w.name}</span>
                <span className="num text-[var(--brass)]">+{w.amount}</span>
              </li>
            ))}
          </ul>
        )}
        <button className="btn btn-primary w-full" onClick={onNewRound}>
          {finished ? "Rejouer avec 1 000 jetons chacun" : "Distribuer la manche suivante"}
        </button>
      </div>
    </div>
  );
}
