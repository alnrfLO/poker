import React from "react";
import Card from "./Card";

export default function Hand({ cards = [], hidden = false, small = false, size }) {
  const list = cards.length > 0 ? cards : [null, null];
  return (
    <div className="flex gap-1.5">
      {list.map((card, i) => (
        <Card key={card?.id || i} card={card} hidden={hidden || !card} small={small} size={size} />
      ))}
    </div>
  );
}
