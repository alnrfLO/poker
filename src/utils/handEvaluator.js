import { RANK_VALUES, HAND_RANKS } from "./constants";

function straightHigh(values) {
  const unique = [...new Set(values)].sort((a, b) => b - a);
  if (unique.length !== 5) return 0;
  if (unique[0] - unique[4] === 4) return unique[0];
  if (unique.join(",") === "14,5,4,3,2") return 5;
  return 0;
}

function scoreFive(cards) {
  const values = cards.map((c) => RANK_VALUES[c.rank]).sort((a, b) => b - a);
  const flush = cards.every((c) => c.suit === cards[0].suit);
  const high = straightHigh(values);
  const counts = {};
  for (const v of values) counts[v] = (counts[v] || 0) + 1;
  const groups = Object.entries(counts)
    .map(([v, n]) => [Number(v), n])
    .sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const ordered = groups.map(([v]) => v);
  const shape = groups.map(([, n]) => n).join("");

  if (flush && high === 14) return [HAND_RANKS.ROYAL_FLUSH, 14];
  if (flush && high) return [HAND_RANKS.STRAIGHT_FLUSH, high];
  if (shape === "41") return [HAND_RANKS.FOUR_OF_A_KIND, ...ordered];
  if (shape === "32") return [HAND_RANKS.FULL_HOUSE, ...ordered];
  if (flush) return [HAND_RANKS.FLUSH, ...values];
  if (high) return [HAND_RANKS.STRAIGHT, high];
  if (shape === "311") return [HAND_RANKS.THREE_OF_A_KIND, ...ordered];
  if (shape === "221") return [HAND_RANKS.TWO_PAIR, ...ordered];
  if (shape === "2111") return [HAND_RANKS.ONE_PAIR, ...ordered];
  return [HAND_RANKS.HIGH_CARD, ...values];
}

export function compareScores(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function combinations(cards, size) {
  if (size === 0) return [[]];
  if (cards.length < size) return [];
  const [first, ...rest] = cards;
  return [
    ...combinations(rest, size - 1).map((c) => [first, ...c]),
    ...combinations(rest, size),
  ];
}

export function evaluateHand(holeCards = [], communityCards = []) {
  const all = [...holeCards, ...communityCards];
  let best = null;
  let bestCards = null;
  for (const five of combinations(all, Math.min(5, all.length))) {
    const score = scoreFive(five);
    if (!best || compareScores(score, best) > 0) {
      best = score;
      bestCards = five;
    }
  }
  return { rank: best[0], score: best, cards: bestCards };
}

export function findWinners(players, communityCards) {
  let best = null;
  let winners = [];
  for (const player of players) {
    const result = evaluateHand(player.hand, communityCards);
    const cmp = best ? compareScores(result.score, best.score) : 1;
    if (cmp > 0) {
      best = result;
      winners = [player];
    } else if (cmp === 0) {
      winners.push(player);
    }
  }
  return { winners, handResult: best };
}
