import React from "react";
import PageShell from "../components/PageShell";

const SUITS = [
  {
    symbol: "♠", name: "Pique", desc: "Le Pique est la couleur la plus haute dans certaines variantes. Son symbole ressemble à une feuille de trèfle retournée avec une tige.",
    fun: "Représente les épées ou lances dans les jeux de cartes médiévaux.",
    suit: "spades",
  },
  {
    symbol: "♥", name: "Cœur", desc: "Le Cœur est associé à l'amour et la passion. C'est l'une des deux couleurs rouges du jeu.",
    fun: "Représente les calices (coupes) dans les jeux de cartes anciens.",
    suit: "hearts",
  },
  {
    symbol: "♦", name: "Carreau", desc: "Le Carreau est la deuxième couleur rouge. Son symbole en losange est facilement reconnaissable.",
    fun: "Représente les pièces de monnaie dans les jeux espagnols et italiens.",
    suit: "diamonds",
  },
  {
    symbol: "♣", name: "Trèfle", desc: "Le Trèfle est l'une des deux couleurs noires. Son symbole à trois feuilles est inspiré de la plante porte-bonheur.",
    fun: "Représente les bâtons ou massues dans les jeux médiévaux.",
    suit: "clubs",
  },
];

const RANKS = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king"];
const RANK_LABELS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

export default function SuitsPage({ onBack }) {
  return (
    <PageShell onBack={onBack} title="Les quatre familles" intro="Un jeu de 52 cartes, quatre couleurs de 13 cartes. Au Texas Hold'em, aucune couleur n'est plus forte qu'une autre.">
      <div className="flex flex-col gap-4">
        {SUITS.map((suit) => (
          <section key={suit.name} className="panel p-6">
            <div className="flex items-baseline gap-3">
              <span className={`font-display text-3xl ${suit.symbol === "♥" || suit.symbol === "♦" ? "text-[#e08a78]" : "text-[var(--ivory)]"}`} aria-hidden="true">{suit.symbol}</span>
              <h2 className="font-display text-2xl font-medium">{suit.name}</h2>
            </div>
            <p className="mt-2 text-[var(--text-2)] max-w-[64ch]">{suit.desc}</p>
            <p className="mt-1 text-sm text-[var(--text-3)] max-w-[64ch]">{suit.fun}</p>
            <div className="mt-5 flex gap-1.5 overflow-x-auto pb-1">
              {RANKS.map((rank, j) => (
                <img key={rank} src={`/cards/${rank}_of_${suit.suit}.png`} alt={`${RANK_LABELS[j]} de ${suit.name.toLowerCase()}`} className="playing-card w-11 h-[62px] shrink-0" loading="lazy" />
              ))}
            </div>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
