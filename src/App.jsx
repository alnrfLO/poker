import { useState } from "react";
import MenuPage from "./pages/MenuPage";
import RulesPage from "./pages/RulesPage";
import SuitsPage from "./pages/SuitsPage";
import LobbyPage from "./pages/LobbyPage";
import GamePage from "./pages/GamePage";

const SCREENS = {
  MENU: "menu",
  RULES: "rules",
  SUITS: "suits",
  LOBBY: "lobby",
  GAME: "game",
};

const SEAT_KEY = "poker-seat";

function readSeat() {
  try {
    const seat = JSON.parse(sessionStorage.getItem(SEAT_KEY));
    return seat && typeof seat.roomId === "string" && Number.isInteger(seat.playerId) ? seat : null;
  } catch {
    return null;
  }
}

function writeSeat(seat) {
  try {
    if (seat) sessionStorage.setItem(SEAT_KEY, JSON.stringify(seat));
    else sessionStorage.removeItem(SEAT_KEY);
  } catch {
    return;
  }
}

export default function App() {
  const [saved] = useState(readSeat);
  const [screen, setScreen] = useState(saved ? SCREENS.GAME : SCREENS.MENU);
  const [roomId, setRoomId] = useState(saved?.roomId ?? null);
  const [playerId, setPlayerId] = useState(saved?.playerId ?? null);

  function handleJoinRoom(id, pId) {
    setRoomId(id);
    setPlayerId(pId);
    writeSeat({ roomId: id, playerId: pId });
    setScreen(SCREENS.GAME);
  }

  function handleLeaveGame() {
    writeSeat(null);
    setRoomId(null);
    setPlayerId(null);
    setScreen(SCREENS.MENU);
  }

  return (
    <>
      {screen === SCREENS.MENU && (
        <MenuPage
          onPlay={() => setScreen(SCREENS.LOBBY)}
          onRules={() => setScreen(SCREENS.RULES)}
          onSuits={() => setScreen(SCREENS.SUITS)}
        />
      )}
      {screen === SCREENS.RULES && (
        <RulesPage onBack={() => setScreen(SCREENS.MENU)} />
      )}
      {screen === SCREENS.SUITS && (
        <SuitsPage onBack={() => setScreen(SCREENS.MENU)} />
      )}
      {screen === SCREENS.LOBBY && (
        <LobbyPage
          onJoin={handleJoinRoom}
          onBack={() => setScreen(SCREENS.MENU)}
        />
      )}
      {screen === SCREENS.GAME && (
        <GamePage
          roomId={roomId}
          playerId={playerId}
          onLeave={handleLeaveGame}
        />
      )}
    </>
  );
}