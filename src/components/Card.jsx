import React from "react";

const RANK_FILES = {
  A: "ace", 2: "2", 3: "3", 4: "4", 5: "5", 6: "6", 7: "7", 8: "8", 9: "9", 10: "10",
  J: "jack", Q: "queen", K: "king",
};
const SUIT_FILES = { "♠": "spades", "♥": "hearts", "♦": "diamonds", "♣": "clubs" };
const SUIT_NAMES = { "♠": "pique", "♥": "cœur", "♦": "carreau", "♣": "trèfle" };

const SIZES = {
  sm: "w-11 h-[62px]",
  md: "w-[50px] h-[70px] sm:w-[72px] sm:h-[100px]",
  lg: "w-[72px] h-[100px] sm:w-[84px] sm:h-[118px]",
};

export default function Card({ card, hidden = false, small = false, size }) {
  const s = SIZES[size || (small ? "sm" : "md")];
  if (hidden || !card) {
    return <span role="img" aria-label="Carte cachée" className={`card-back ${s}`} />;
  }
  return (
    <img
      src={`/cards/${RANK_FILES[card.rank]}_of_${SUIT_FILES[card.suit]}.png`}
      alt={`${card.rank} de ${SUIT_NAMES[card.suit]}`}
      className={`playing-card dealt ${s}`}
    />
  );
}
