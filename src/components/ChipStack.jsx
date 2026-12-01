import React from "react";

export const CHIP_COLORS = {
  500: { face: "#5a3f6e", edge: "#e9dcc4" },
  100: { face: "#22262a", edge: "#e9dcc4" },
  50: { face: "#9b3a2c", edge: "#f1e6cf" },
  25: { face: "#2f6b4a", edge: "#f1e6cf" },
  10: { face: "#2d5578", edge: "#f1e6cf" },
  5: { face: "#a5772f", edge: "#f8efd9" },
  1: { face: "#e6dcc8", edge: "#8c8270" },
};

const VALUES = [500, 100, 50, 25, 10, 5, 1];

function decompose(amount) {
  let rest = amount;
  const out = [];
  for (const v of VALUES) {
    const n = Math.floor(rest / v);
    if (n > 0) {
      out.push({ value: v, count: n });
      rest -= n * v;
    }
  }
  return out;
}

export function Chip({ value, size = 28, label = false }) {
  const c = CHIP_COLORS[value];
  return (
    <span
      className="inline-grid place-items-center rounded-full num font-semibold"
      style={{
        width: size,
        height: size,
        background: `repeating-conic-gradient(${c.edge} 0 12deg, ${c.face} 12deg 45deg)`,
        boxShadow: "0 2px 3px rgba(0,0,0,0.45)",
      }}
    >
      <span
        className="grid place-items-center rounded-full"
        style={{
          width: size * 0.7,
          height: size * 0.7,
          background: c.face,
          boxShadow: `inset 0 0 0 1px ${c.edge}`,
          color: value === 1 ? "#3a352b" : "#f6efe0",
          fontSize: size * 0.3,
        }}
      >
        {label ? value : ""}
      </span>
    </span>
  );
}

export default function ChipStack({ amount, size = 22 }) {
  if (!amount || amount <= 0) return null;
  const piles = decompose(amount).slice(0, 4);
  return (
    <div className="flex items-end gap-1" aria-hidden="true">
      {piles.map((p) => (
        <div key={p.value} className="relative" style={{ width: size, height: size + (Math.min(p.count, 4) - 1) * 4 }}>
          {Array.from({ length: Math.min(p.count, 4) }, (_, i) => (
            <span key={i} className="absolute left-0" style={{ bottom: i * 4 }}>
              <Chip value={p.value} size={size} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
