import React from "react";
import ChipStack from "./ChipStack";

export default function Pot({ amount }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <ChipStack amount={amount} size={24} />
      <p className="text-sm text-[#d9e6dc]">
        Pot <span className="font-display num text-lg text-[var(--ivory)] ml-1">{amount}</span>
      </p>
    </div>
  );
}
