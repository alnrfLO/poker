import { PHASES, PLAYER_STATUS, CONFIG, ACTIONS } from "./constants";
import { createDeck, shuffleDeck } from "./deck";
import { findWinners } from "./handEvaluator";

const STREETS = [PHASES.PREFLOP, PHASES.FLOP, PHASES.TURN, PHASES.RIVER];

function normalizePlayer(p) {
  return {
    ...p,
    hand: p.hand || [],
    bet: p.bet || 0,
    total: p.total || 0,
    chips: p.chips || 0,
  };
}

export function normalize(state) {
  return {
    ...state,
    players: (state.players || []).map(normalizePlayer),
    communityCards: state.communityCards || [],
    deck: state.deck || [],
    actedIds: state.actedIds || [],
    pot: state.pot || 0,
    currentBet: state.currentBet || 0,
    minRaise: state.minRaise || CONFIG.BIG_BLIND,
  };
}

function nextIndex(players, from, accept) {
  const n = players.length;
  for (let step = 1; step <= n; step++) {
    const i = (((from + step) % n) + n) % n;
    if (accept(players[i])) return i;
  }
  return -1;
}

const inHand = (p) => p.status === PLAYER_STATUS.ACTIVE || p.status === PLAYER_STATUS.ALL_IN;
const canAct = (p) => p.status === PLAYER_STATUS.ACTIVE;

function pay(player, amount) {
  const paid = Math.min(amount, player.chips);
  player.chips -= paid;
  player.bet += paid;
  player.total += paid;
  if (player.chips === 0) player.status = PLAYER_STATUS.ALL_IN;
  return paid;
}

export function startHand(rawPlayers, preferredDealer = 0, deck = shuffleDeck(createDeck())) {
  const players = rawPlayers.map((p) => ({
    ...normalizePlayer(p),
    hand: [],
    bet: 0,
    total: 0,
    status: (p.chips || 0) > 0 ? PLAYER_STATUS.ACTIVE : PLAYER_STATUS.OUT,
  }));

  const seated = players.filter(inHand);
  if (seated.length < 2) {
    const champion = seated[0] || null;
    return {
      phase: PHASES.FINISHED,
      players,
      communityCards: [],
      deck: [],
      pot: 0,
      currentBet: 0,
      minRaise: CONFIG.BIG_BLIND,
      actedIds: [],
      currentPlayerIndex: -1,
      dealerIndex: preferredDealer,
      winner: champion ? { id: champion.id, name: champion.name } : null,
      result: null,
    };
  }

  const dealer = inHand(players[preferredDealer % players.length])
    ? preferredDealer % players.length
    : nextIndex(players, preferredDealer, inHand);

  let rest = [...deck];
  let seat = dealer;
  for (let i = 0; i < seated.length; i++) {
    seat = nextIndex(players, seat, inHand);
    players[seat].hand = rest.slice(0, 2);
    rest = rest.slice(2);
  }

  const headsUp = seated.length === 2;
  const sb = headsUp ? dealer : nextIndex(players, dealer, inHand);
  const bb = nextIndex(players, sb, inHand);
  pay(players[sb], CONFIG.SMALL_BLIND);
  pay(players[bb], CONFIG.BIG_BLIND);

  const state = {
    phase: PHASES.PREFLOP,
    players,
    communityCards: [],
    deck: rest,
    pot: players.reduce((s, p) => s + p.total, 0),
    currentBet: CONFIG.BIG_BLIND,
    minRaise: CONFIG.BIG_BLIND,
    actedIds: [],
    dealerIndex: dealer,
    currentPlayerIndex: bb,
    winner: null,
    result: null,
  };

  return advance(state, bb);
}

function needsToAct(state, p) {
  return canAct(p) && (!state.actedIds.includes(p.id) || p.bet < state.currentBet);
}

function advance(state, from) {
  const contenders = state.players.filter(inHand);
  if (contenders.length === 1) return awardByFold(state, contenders[0]);

  const next = nextIndex(state.players, from, (p) => needsToAct(state, p));
  if (next !== -1) return { ...state, currentPlayerIndex: next };

  return endStreet(state);
}

function endStreet(state) {
  let s = {
    ...state,
    players: state.players.map((p) => ({ ...p, bet: 0 })),
    currentBet: 0,
    minRaise: CONFIG.BIG_BLIND,
    actedIds: [],
  };

  while (true) {
    const idx = STREETS.indexOf(s.phase);
    if (s.phase === PHASES.RIVER) return showdown(s);
    const count = s.phase === PHASES.PREFLOP ? 3 : 1;
    s = {
      ...s,
      phase: STREETS[idx + 1],
      communityCards: [...s.communityCards, ...s.deck.slice(0, count)],
      deck: s.deck.slice(count),
    };
    if (s.players.filter(canAct).length >= 2) {
      return { ...s, currentPlayerIndex: nextIndex(s.players, s.dealerIndex, canAct) };
    }
  }
}

function awardByFold(state, winner) {
  const players = state.players.map((p) =>
    p.id === winner.id ? { ...p, chips: p.chips + state.pot } : p
  );
  return {
    ...state,
    phase: PHASES.SHOWDOWN,
    players,
    currentPlayerIndex: -1,
    winner: { id: winner.id, name: winner.name, byFold: true },
    result: {
      byFold: true,
      rank: -1,
      winners: [{ id: winner.id, name: winner.name, amount: state.pot }],
    },
  };
}

export function splitPots(players) {
  const eligible = players.filter(inHand);
  const levels = [...new Set(eligible.map((p) => p.total))].sort((a, b) => a - b);
  const pots = [];
  let previous = 0;
  for (const level of levels) {
    const amount = players.reduce(
      (sum, p) => sum + Math.max(0, Math.min(p.total, level) - previous),
      0
    );
    const contenders = eligible.filter((p) => p.total >= level);
    if (amount > 0) pots.push({ amount, contenders });
    previous = level;
  }
  const leftover = players.reduce((sum, p) => sum + Math.max(0, p.total - previous), 0);
  if (leftover > 0 && pots.length) pots[pots.length - 1].amount += leftover;
  return pots;
}

function showdown(state) {
  const players = state.players.map((p) => ({ ...p }));
  const gains = {};
  let bestRank = -1;

  for (const pot of splitPots(players)) {
    const { winners, handResult } = findWinners(pot.contenders, state.communityCards);
    bestRank = Math.max(bestRank, handResult.rank);
    const ordered = [...winners].sort((a, b) => {
      const ia = players.findIndex((p) => p.id === a.id);
      const ib = players.findIndex((p) => p.id === b.id);
      const n = players.length;
      return ((ia - state.dealerIndex - 1 + n) % n) - ((ib - state.dealerIndex - 1 + n) % n);
    });
    const share = Math.floor(pot.amount / ordered.length);
    let remainder = pot.amount - share * ordered.length;
    for (const w of ordered) {
      const extra = remainder > 0 ? 1 : 0;
      remainder -= extra;
      gains[w.id] = (gains[w.id] || 0) + share + extra;
    }
  }

  for (const p of players) p.chips += gains[p.id] || 0;

  const winners = players
    .filter((p) => gains[p.id])
    .map((p) => ({
      id: p.id,
      name: p.name,
      amount: gains[p.id],
      rank: findWinners([p], state.communityCards).handResult.rank,
      hand: p.hand,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    ...state,
    phase: PHASES.SHOWDOWN,
    players,
    currentPlayerIndex: -1,
    winner: { id: winners[0].id, name: winners[0].name, byFold: false },
    result: { byFold: false, rank: bestRank, winners },
  };
}

export function applyAction(raw, playerId, action, raiseBy = 0) {
  const state = normalize(raw);
  if (!STREETS.includes(state.phase)) return null;
  const index = state.currentPlayerIndex;
  const actor = state.players[index];
  if (!actor || actor.id !== playerId || !canAct(actor)) return null;

  const players = state.players.map((p) => ({ ...p }));
  const player = players[index];
  let { currentBet, minRaise, actedIds } = state;
  const toCall = currentBet - player.bet;

  if (action === ACTIONS.FOLD) {
    player.status = PLAYER_STATUS.FOLDED;
  } else if (action === ACTIONS.RAISE && raiseBy > 0 && player.chips > toCall) {
    const wanted = currentBet + Math.max(raiseBy, minRaise);
    pay(player, wanted - player.bet);
    const increase = player.bet - currentBet;
    if (increase >= minRaise) minRaise = increase;
    currentBet = player.bet;
    actedIds = [];
  } else {
    pay(player, Math.max(0, toCall));
  }

  actedIds = [...new Set([...actedIds, player.id])];
  const pot = players.reduce((s, p) => s + p.total, 0);

  return advance({ ...state, players, currentBet, minRaise, actedIds, pot }, index);
}
