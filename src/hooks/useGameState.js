import { useState, useEffect } from "react";
import { db } from "../firebase";
import { ref, onValue, runTransaction } from "firebase/database";

export function useGameState(roomId) {
  const [gameState, setGameState] = useState(null);

  useEffect(() => {
    if (!roomId) return;
    const unsub = onValue(ref(db, `rooms/${roomId}`), (snapshot) => {
      if (snapshot.exists()) setGameState(snapshot.val());
    });
    return () => unsub();
  }, [roomId]);

  async function transact(change) {
    if (!roomId) return;
    await runTransaction(ref(db, `rooms/${roomId}`), (current) => {
      if (!current) return current;
      const next = change(current);
      return next ? { ...current, ...next } : undefined;
    });
  }

  return { gameState, transact };
}
