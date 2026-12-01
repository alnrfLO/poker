import React from "react";
import Card from "./Card";

export default function Board({ cards = [] }) {
  return (
    <div className="flex gap-1.5 sm:gap-3 justify-center" aria-label="Cartes communes">
      {Array.from({ length: 5 }, (_, i) =>
        cards[i] ? (
          <Card key={cards[i].id || i} card={cards[i]} size="md" />
        ) : (
          <div key={i} className="card-slot w-[50px] h-[70px] sm:w-[72px] sm:h-[100px]" />
        )
      )}
    </div>
  );
}
