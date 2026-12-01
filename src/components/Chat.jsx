import React, { useEffect, useRef, useState } from "react";
import { useChat } from "../hooks/useChat";

const QUICK = ["Bien joué", "Je suis", "Bluff", "GG"];

function time(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function Chat({ roomId, playerName }) {
  const { messages, sendMessage, bottomRef } = useChat(roomId);
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const prev = useRef(0);

  useEffect(() => {
    if (!open && messages.length > prev.current) setUnread((u) => u + messages.length - prev.current);
    prev.current = messages.length;
  }, [messages, open]);

  async function send(text) {
    if (!text.trim()) return;
    await sendMessage(playerName, text.trim());
    setInput("");
  }

  const toggle = (
    <button
      className="btn btn-secondary h-10 px-4 text-sm"
      aria-expanded={open}
      onClick={() => {
        setOpen((o) => !o);
        setUnread(0);
      }}
    >
      Discussion
      {unread > 0 && !open && (
        <span className="grid place-items-center min-w-5 h-5 px-1 rounded-full bg-[var(--brass)] text-[#1b1408] text-xs font-semibold num">{unread}</span>
      )}
    </button>
  );

  if (!open) return toggle;

  return (
    <>
    {toggle}
    <aside className="panel fixed top-[76px] right-4 z-40 w-[min(340px,calc(100vw-40px))] h-[440px] flex flex-col overflow-hidden shadow-[0_16px_40px_rgba(0,0,0,0.5)]" aria-label="Discussion de la salle">
      <header className="flex items-center justify-between px-4 h-12 border-b border-[var(--line)]">
        <p className="font-medium">Discussion</p>
        <button className="btn btn-ghost h-8 px-2 text-sm" onClick={() => setOpen(false)}>Fermer</button>
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">
        {messages.length === 0 && <p className="m-auto text-sm text-[var(--text-3)]">Aucun message. Lance la discussion.</p>}
        {messages.map((m, i) => {
          const mine = m.playerName === playerName;
          return (
            <div key={i} className={`flex flex-col max-w-[85%] ${mine ? "self-end items-end" : "items-start"}`}>
              <span className="text-xs text-[var(--text-3)] mb-1">
                {mine ? "Toi" : m.playerName} <span className="num">{time(m.timestamp)}</span>
              </span>
              <p className={`px-3 py-2 rounded-xl text-sm ${mine ? "bg-[var(--brass)] text-[#1b1408]" : "bg-[var(--night-3)]"}`}>{m.text}</p>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-1.5 px-3 pt-2 overflow-x-auto">
        {QUICK.map((q) => (
          <button key={q} className="tag h-7 px-2.5 shrink-0 hover:text-[var(--ivory)]" onClick={() => send(q)}>{q}</button>
        ))}
      </div>
      <form
        className="flex gap-2 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input className="field h-10" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Message" maxLength={100} aria-label="Message" />
        <button className="btn btn-primary h-10 px-4 text-sm" disabled={!input.trim()}>Envoyer</button>
      </form>
    </aside>
    </>
  );
}
