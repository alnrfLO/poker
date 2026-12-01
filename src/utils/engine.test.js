import { describe, it, expect } from "vitest";
import { evaluateHand, findWinners, compareScores } from "./handEvaluator";
import { startHand, applyAction, splitPots } from "./engine";
import { ACTIONS, HAND_RANKS, PHASES, PLAYER_STATUS } from "./constants";
import { createDeck, shuffleDeck } from "./deck";

const card = (s) => ({ rank: s.slice(0, -1), suit: s.slice(-1), id: s });
const cards = (str) => str.split(" ").map(card);
const rankOf = (hole, board) => evaluateHand(cards(hole), cards(board)).rank;
const beats = (a, b, board) =>
  compareScores(evaluateHand(cards(a), cards(board)).score, evaluateHand(cards(b), cards(board)).score);

const seats = (...stacks) =>
  stacks.map((chips, i) => ({ id: i, name: `P${i}`, chips, isHuman: true }));

function deckWith(...dealt) {
  const fixed = dealt.flatMap((s) => cards(s));
  const ids = new Set(fixed.map((c) => c.id));
  return [...fixed, ...createDeck().filter((c) => !ids.has(c.id))];
}

const total = (state) => state.players.reduce((s, p) => s + p.chips, 0) + (state.phase === PHASES.SHOWDOWN || state.phase === PHASES.FINISHED ? 0 : state.pot);
const act = (state, action, by) => applyAction(state, state.players[state.currentPlayerIndex].id, action, by);

describe("hand evaluator", () => {
  it("when given each category, it names it correctly", () => {
    expect(rankOf("A♠ K♠", "Q♠ J♠ 10♠ 2♦ 3♣")).toBe(HAND_RANKS.ROYAL_FLUSH);
    expect(rankOf("9♠ K♠", "Q♠ J♠ 10♠ 2♦ 3♣")).toBe(HAND_RANKS.STRAIGHT_FLUSH);
    expect(rankOf("9♠ 9♥", "9♦ 9♣ 10♠ 2♦ 3♣")).toBe(HAND_RANKS.FOUR_OF_A_KIND);
    expect(rankOf("9♠ 9♥", "9♦ 2♣ 10♠ 2♦ 3♣")).toBe(HAND_RANKS.FULL_HOUSE);
    expect(rankOf("A♥ 4♥", "9♥ 2♥ 10♥ 2♦ 3♣")).toBe(HAND_RANKS.FLUSH);
    expect(rankOf("A♥ 4♦", "5♥ 2♠ 3♥ K♦ Q♣")).toBe(HAND_RANKS.STRAIGHT);
    expect(rankOf("7♥ 7♦", "7♣ 2♠ 3♥ K♦ Q♣")).toBe(HAND_RANKS.THREE_OF_A_KIND);
    expect(rankOf("7♥ 2♦", "7♣ 2♠ 3♥ K♦ Q♣")).toBe(HAND_RANKS.TWO_PAIR);
    expect(rankOf("7♥ 8♦", "7♣ 2♠ 3♥ K♦ Q♣")).toBe(HAND_RANKS.ONE_PAIR);
    expect(rankOf("7♥ 8♦", "9♣ 2♠ 3♥ K♦ Q♣")).toBe(HAND_RANKS.HIGH_CARD);
  });

  it("when a straight and a flush use different cards, it is not a straight flush", () => {
    expect(rankOf("6♦ 7♠", "8♠ 9♠ 10♣ 2♠ K♠")).toBe(HAND_RANKS.FLUSH);
  });

  it("when a player has two three of a kinds, it makes a full house", () => {
    expect(rankOf("7♥ 7♦", "7♣ 9♠ 9♥ 9♦ 2♣")).toBe(HAND_RANKS.FULL_HOUSE);
  });

  it("when two pairs are equal, it uses the kicker", () => {
    expect(beats("A♥ K♦", "A♠ Q♣", "A♦ 7♠ 5♥ 3♦ 2♣")).toBeGreaterThan(0);
  });

  it("when two flushes share the top card, it compares the next cards", () => {
    expect(beats("A♥ 9♥", "8♥ 2♣", "K♥ 7♥ 4♥ 3♥ 2♦")).toBeGreaterThan(0);
  });

  it("when the straight is ace to five, it loses to a six high straight", () => {
    expect(beats("A♦ 2♣", "6♠ 2♥", "3♥ 4♠ 5♦ K♣ K♦")).toBeLessThan(0);
  });

  it("when both players play the board, it returns both as winners", () => {
    const { winners } = findWinners(
      [{ id: 0, hand: cards("2♣ 3♦") }, { id: 1, hand: cards("2♦ 4♣") }],
      cards("A♠ K♠ Q♦ J♣ 10♥")
    );
    expect(winners.map((w) => w.id)).toEqual([0, 1]);
  });
});

describe("game engine", () => {
  it("when two players start, the dealer posts the small blind and acts first", () => {
    const s = startHand(seats(1000, 1000), 0);
    expect(s.players[0].bet).toBe(10);
    expect(s.players[1].bet).toBe(20);
    expect(s.currentPlayerIndex).toBe(0);
    expect(s.pot).toBe(30);
  });

  it("when three players start, the player after the big blind acts first", () => {
    const s = startHand(seats(1000, 1000, 1000), 0);
    expect(s.players[1].bet).toBe(10);
    expect(s.players[2].bet).toBe(20);
    expect(s.currentPlayerIndex).toBe(0);
  });

  it("when the small blind limps, the big blind still gets to act", () => {
    let s = startHand(seats(1000, 1000), 0);
    s = act(s, ACTIONS.CALL);
    expect(s.phase).toBe(PHASES.PREFLOP);
    expect(s.currentPlayerIndex).toBe(1);
    s = act(s, ACTIONS.CHECK);
    expect(s.phase).toBe(PHASES.FLOP);
    expect(s.communityCards).toHaveLength(3);
    expect(s.currentPlayerIndex).toBe(1);
  });

  it("when a player folds, it gives the whole pot to the last player without a showdown", () => {
    let s = startHand(seats(1000, 1000), 0);
    s = act(s, ACTIONS.FOLD);
    expect(s.phase).toBe(PHASES.SHOWDOWN);
    expect(s.result.byFold).toBe(true);
    expect(s.players[1].chips).toBe(1010);
    expect(s.players[0].chips).toBe(990);
  });

  it("when someone who is not to act sends an action, it is ignored", () => {
    const s = startHand(seats(1000, 1000), 0);
    expect(applyAction(s, 1, ACTIONS.FOLD)).toBeNull();
  });

  it("when a raise is too small, it is raised to the minimum", () => {
    let s = startHand(seats(1000, 1000), 0);
    s = act(s, ACTIONS.RAISE, 1);
    expect(s.currentBet).toBe(40);
  });

  it("when a player raises, the others have to act again", () => {
    let s = startHand(seats(1000, 1000, 1000), 0);
    s = act(s, ACTIONS.CALL);
    s = act(s, ACTIONS.CALL);
    s = act(s, ACTIONS.RAISE, 60);
    expect(s.phase).toBe(PHASES.PREFLOP);
    expect(s.currentBet).toBe(80);
    s = act(s, ACTIONS.CALL);
    s = act(s, ACTIONS.CALL);
    expect(s.phase).toBe(PHASES.FLOP);
    expect(s.pot).toBe(240);
  });

  it("when everyone checks to the river, it pays the best hand and keeps every chip", () => {
    const deck = deckWith("A♠ A♥", "2♣ 7♦", "K♠ 9♥ 4♦", "J♣", "3♠");
    let s = startHand(seats(1000, 1000), 0, deck);
    s = act(s, ACTIONS.CALL);
    s = act(s, ACTIONS.CHECK);
    for (let i = 0; i < 6; i++) s = act(s, ACTIONS.CHECK);
    expect(s.phase).toBe(PHASES.SHOWDOWN);
    expect(s.result.winners[0].name).toBe("P1");
    expect(s.players[1].chips).toBe(1020);
    expect(total(s)).toBe(2000);
  });

  it("when a short stack goes all in, it builds a side pot and deals the board out", () => {
    const deck = deckWith("A♠ A♥", "K♠ K♥", "Q♠ Q♥", "2♣ 7♦ 9♥", "J♣", "3♠");
    let s = startHand(seats(1000, 100, 1000), 0, deck);
    s = act(s, ACTIONS.RAISE, 280);
    s = act(s, ACTIONS.CALL);
    expect(s.players[1].status).toBe(PLAYER_STATUS.ALL_IN);
    s = act(s, ACTIONS.CALL);
    while (s.phase !== PHASES.SHOWDOWN) s = act(s, ACTIONS.CHECK);
    expect(s.communityCards).toHaveLength(5);
    const chips = s.players.map((p) => p.chips);
    expect(chips.reduce((a, b) => a + b)).toBe(2100);
    expect(Math.max(...chips)).toBeGreaterThan(1000);
  });

  it("when both players are all in, it runs the board out to the showdown", () => {
    let s = startHand(seats(500, 500), 0);
    s = act(s, ACTIONS.RAISE, 1000);
    s = act(s, ACTIONS.CALL);
    expect(s.phase).toBe(PHASES.SHOWDOWN);
    expect(s.communityCards).toHaveLength(5);
    expect(total(s)).toBe(1000);
  });

  it("when the pot is split with an odd chip, it gives every chip to someone", () => {
    const deck = deckWith("2♣ 3♦", "2♦ 4♣", "4♥ 2♥", "A♠ K♠ Q♦", "J♣", "10♥");
    let s = startHand(seats(1000, 1000, 1000), 0, deck);
    s = act(s, ACTIONS.CALL);
    s = act(s, ACTIONS.FOLD);
    s = act(s, ACTIONS.CHECK);
    while (s.phase !== PHASES.SHOWDOWN) s = act(s, ACTIONS.CHECK);
    expect(s.result.winners).toHaveLength(2);
    expect(total(s)).toBe(3000);
  });

  it("when a player has no chips left, it skips them for the next hand", () => {
    const s = startHand(seats(1000, 0, 1000), 1);
    expect(s.players[1].status).toBe(PLAYER_STATUS.OUT);
    expect(s.players[1].hand).toEqual([]);
    expect(s.dealerIndex).toBe(2);
  });

  it("when only one player has chips, it ends the game", () => {
    const s = startHand(seats(2000, 0), 0);
    expect(s.phase).toBe(PHASES.FINISHED);
    expect(s.winner.name).toBe("P0");
  });

  it("when side pots are built, it never loses a chip", () => {
    const players = [
      { id: 0, total: 50, status: PLAYER_STATUS.ALL_IN },
      { id: 1, total: 200, status: PLAYER_STATUS.ACTIVE },
      { id: 2, total: 200, status: PLAYER_STATUS.ACTIVE },
      { id: 3, total: 120, status: PLAYER_STATUS.FOLDED },
    ];
    const pots = splitPots(players);
    expect(pots.reduce((s, p) => s + p.amount, 0)).toBe(570);
    expect(pots[0].contenders).toHaveLength(3);
  });

  it("when thousands of random hands are played, it never gets stuck or loses chips", () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const choices = [ACTIONS.FOLD, ACTIONS.CHECK, ACTIONS.CALL, ACTIONS.RAISE, ACTIONS.RAISE];
    for (let game = 0; game < 300; game++) {
      const n = 2 + (game % 3);
      let players = seats(...Array.from({ length: n }, () => 1000));
      let dealer = 0;
      for (let hand = 0; hand < 40; hand++) {
        let s = startHand(players, dealer, shuffleDeck(createDeck()));
        if (s.phase === PHASES.FINISHED) break;
        let steps = 0;
        while (s.phase !== PHASES.SHOWDOWN) {
          const actor = s.players[s.currentPlayerIndex];
          expect(actor.status).toBe(PLAYER_STATUS.ACTIVE);
          const action = choices[Math.floor(rand() * choices.length)];
          const next = act(s, action, Math.floor(rand() * 400));
          expect(next).not.toBeNull();
          s = next;
          expect(++steps).toBeLessThan(200);
        }
        expect(total(s)).toBe(n * 1000);
        expect(s.players.every((p) => p.chips >= 0)).toBe(true);
        players = s.players;
        dealer = (s.dealerIndex + 1) % n;
      }
    }
  });
});
