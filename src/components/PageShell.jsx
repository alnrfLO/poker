import React from "react";

export default function PageShell({ onBack, title, intro, children }) {
  return (
    <div className="page">
      <header className="topbar">
        <span className="brand">
          <img src="/logo.svg" alt="" className="w-11 h-11 -my-2" />
          Poker
        </span>
        <button className="btn btn-ghost" onClick={onBack}>Retour à l'accueil</button>
      </header>
      <main className="w-full max-w-[880px] mx-auto px-6 py-10 sm:py-14">
        <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.015em]">{title}</h1>
        {intro && <p className="mt-3 text-[17px] text-[var(--text-2)] max-w-[60ch]">{intro}</p>}
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
