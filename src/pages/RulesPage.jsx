import React, { useState } from "react";
import PageShell from "../components/PageShell";

const HANDS = [
  { rank: 1, name: "Quinte Flush Royale", desc: "A K Q J 10 de la même couleur", example: "A♠ K♠ Q♠ J♠ 10♠", color: "#eab308" },
  { rank: 2, name: "Quinte Flush", desc: "5 cartes consécutives de la même couleur", example: "5♥ 6♥ 7♥ 8♥ 9♥", color: "#a855f7" },
  { rank: 3, name: "Carré", desc: "4 cartes du même rang", example: "K♠ K♥ K♦ K♣", color: "#3b82f6" },
  { rank: 4, name: "Full House", desc: "Un brelan + une paire", example: "Q♠ Q♥ Q♦ 7♣ 7♠", color: "#06b6d4" },
  { rank: 5, name: "Couleur", desc: "5 cartes de la même couleur", example: "2♦ 5♦ 8♦ J♦ A♦", color: "#22c55e" },
  { rank: 6, name: "Suite", desc: "5 cartes consécutives", example: "4♠ 5♥ 6♦ 7♣ 8♠", color: "#84cc16" },
  { rank: 7, name: "Brelan", desc: "3 cartes du même rang", example: "J♠ J♥ J♦", color: "#f97316" },
  { rank: 8, name: "Double Paire", desc: "Deux paires différentes", example: "10♠ 10♥ 4♦ 4♣", color: "#f43f5e" },
  { rank: 9, name: "Paire", desc: "2 cartes du même rang", example: "A♠ A♥", color: "#94a3b8" },
  { rank: 10, name: "Carte Haute", desc: "Aucune combinaison", example: "A♠ J♥ 9♦ 5♣ 2♠", color: "#64748b" },
];

const PHASES = [
  { name: "Preflop", desc: "Chaque joueur reçoit 2 cartes privées. Le small blind et le big blind misent obligatoirement.", color: "#1d4ed8" },
  { name: "Flop", desc: "3 cartes communes sont révélées. Un tour de mises commence.", color: "#0369a1" },
  { name: "Turn", desc: "Une 4ème carte commune est révélée. Un nouveau tour de mises.", color: "#0e7490" },
  { name: "River", desc: "La 5ème et dernière carte commune est révélée. Dernier tour de mises.", color: "#0f766e" },
  { name: "Showdown", desc: "Les joueurs révèlent leurs cartes. La meilleure main gagne le pot.", color: "#b45309" },
];

const ACTIONS = [
  { name: "Se coucher", en: "Fold", desc: "Abandonner sa main et quitter le tour" },
  { name: "Parole", en: "Check", desc: "Passer sans miser, si personne n'a misé" },
  { name: "Suivre", en: "Call", desc: "Miser autant que le joueur précédent" },
  { name: "Relancer", en: "Raise", desc: "Augmenter la mise, les autres doivent suivre ou se coucher" },
];

const TABS = ["Déroulement", "Actions", "Mains"];

function Example({ text }) {
  return (
    <span className="font-display num text-[15px] whitespace-nowrap">
      {text.split(" ").map((t, i) => (
        <span key={i} className={/[♥♦]/.test(t) ? "text-[#e08a78]" : "text-[var(--ivory)]"}>
          {t}{" "}
        </span>
      ))}
    </span>
  );
}

export default function RulesPage({ onBack }) {
  const [tab, setTab] = useState(0);
  return (
    <PageShell onBack={onBack} title="Règles du Texas Hold'em" intro="Chaque joueur reçoit 2 cartes privées et les combine avec 5 cartes communes pour former la meilleure main de 5 cartes.">
      <div className="flex gap-1 p-1 rounded-xl bg-[var(--night-2)] border border-[var(--line)] w-fit" role="tablist">
        {TABS.map((t, i) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === i}
            onClick={() => setTab(i)}
            className="h-10 px-4 rounded-lg text-sm font-medium transition-colors"
            style={{ background: tab === i ? "var(--night-3)" : "transparent", color: tab === i ? "var(--ivory)" : "var(--text-2)" }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 0 && (
        <ol className="mt-8 flex flex-col">
          {PHASES.map((p, i) => (
            <li key={p.name} className="grid grid-cols-[40px_1fr] gap-4 py-5 border-b border-[var(--line)] last:border-0">
              <span className="font-display num text-2xl text-[var(--brass)]">{i + 1}</span>
              <div>
                <h2 className="font-display text-xl font-medium">{p.name}</h2>
                <p className="mt-1 text-[var(--text-2)] max-w-[60ch]">{p.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {tab === 1 && (
        <ul className="mt-8 grid sm:grid-cols-2 gap-3">
          {ACTIONS.map((a) => (
            <li key={a.name} className="panel p-5">
              <h2 className="font-display text-xl font-medium">
                {a.name} <span className="text-base text-[var(--text-3)] font-normal">{a.en}</span>
              </h2>
              <p className="mt-1 text-[var(--text-2)]">{a.desc}</p>
            </li>
          ))}
        </ul>
      )}

      {tab === 2 && (
        <div className="mt-8">
          <p className="text-sm text-[var(--text-2)] mb-3">De la plus forte à la plus faible</p>
          <ol className="panel divide-y divide-[var(--line)]">
            {HANDS.map((h) => (
              <li key={h.rank} className="grid grid-cols-[32px_1fr] sm:grid-cols-[32px_1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4">
                <span className="font-display num text-lg text-[var(--text-3)]">{h.rank}</span>
                <div>
                  <p className="font-medium">{h.name}</p>
                  <p className="text-sm text-[var(--text-2)]">{h.desc}</p>
                </div>
                <div className="col-start-2 sm:col-start-3"><Example text={h.example} /></div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </PageShell>
  );
}
