import React from "react";

const FLUSH = [
  { r: "10", s: "spades" },
  { r: "jack", s: "spades" },
  { r: "queen", s: "spades" },
  { r: "king", s: "spades" },
  { r: "ace", s: "spades" },
];

export default function MenuPage({ onPlay, onRules, onSuits }) {
  return (
    <div className="page">
      <header className="topbar">
        <span className="brand">
          <img src="/logo.svg" alt="" className="w-11 h-11 -my-2" />
          Poker
        </span>
        <nav className="flex gap-1">
          <button className="btn btn-ghost" onClick={onRules}>Règles</button>
          <button className="btn btn-ghost" onClick={onSuits}>Les cartes</button>
        </nav>
      </header>

      <main className="flex-1 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center gap-12 lg:gap-16 px-6 sm:px-10 lg:px-16 py-12 max-w-[1280px] w-full mx-auto">
        <section className="max-w-[520px]">
          <h1 className="font-display text-[44px] sm:text-[64px] leading-[1.02] font-medium tracking-[-0.02em]">
            Une table de poker pour toi et tes amis
          </h1>
          <p className="mt-5 text-[17px] text-[var(--text-2)] max-w-[44ch]">
            Texas Hold'em en temps réel, de 2 à 4 joueurs. Tu crées une salle, tu partages le code, et chacun joue depuis son téléphone ou son ordi.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn btn-primary h-12 px-7" onClick={onPlay}>Ouvrir une table</button>
            <button className="btn btn-secondary h-12" onClick={onRules}>Apprendre à jouer</button>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-6 max-w-[420px] text-sm">
            <div>
              <dt className="text-[var(--text-3)]">Joueurs</dt>
              <dd className="font-display text-2xl num mt-0.5">2 à 4</dd>
            </div>
            <div>
              <dt className="text-[var(--text-3)]">Jetons</dt>
              <dd className="font-display text-2xl num mt-0.5">1 000</dd>
            </div>
            <div>
              <dt className="text-[var(--text-3)]">Inscription</dt>
              <dd className="font-display text-2xl mt-0.5">Aucune</dd>
            </div>
          </dl>
        </section>

        <section aria-hidden="true" className="felt aspect-[1.6/1] w-full max-w-[680px] justify-self-center grid place-items-center">
          <div className="flex flex-col items-center gap-6">
            <div className="flex gap-[clamp(4px,0.8vw,12px)]">
              {FLUSH.map((c, i) => (
                <img
                  key={c.r}
                  src={`/cards/${c.r}_of_${c.s}.png`}
                  alt=""
                  className="playing-card dealt w-[clamp(40px,5.6vw,78px)] aspect-[78/110] h-auto"
                  style={{ animationDelay: `${120 + i * 90}ms` }}
                />
              ))}
            </div>
            <p className="text-sm text-[#d9e6dc]">Quinte flush royale, la meilleure main du jeu</p>
          </div>
        </section>
      </main>
    </div>
  );
}
