import React from "react";
import Player from "./Player";

export default function PlayerList({ players, currentPlayerIndex, dealerIndex, showAllCards, localPlayerId }) {
  return (
    <div className="flex flex-wrap justify-center gap-x-3 gap-y-3 sm:gap-x-6">
      {players.map((player, index) =>
        player.id === localPlayerId ? null : (
          <Player
            key={player.id}
            player={player}
            isCurrentPlayer={index === currentPlayerIndex}
            isDealer={index === dealerIndex}
            showCards={showAllCards}
            localPlayerId={localPlayerId}
          />
        )
      )}
    </div>
  );
}
