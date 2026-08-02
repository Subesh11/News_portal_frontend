import { useEffect, useRef, useState } from "react";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import { ensureConnected, joinConversation, leaveConversation } from "../api/signalr";

// Drives a single conversation thread: loads history, joins the SignalR
// group for live updates, and sends messages. Shared by the standalone
// conversation page and the messenger hub so both behave identically.
//
// Two things this fixes over the original implementation:
// 1. Sending appended nothing locally and relied entirely on the message
//    being broadcast back over the socket - if the socket wasn't connected
//    yet (or the server doesn't echo the sender's own message), the UI
//    never updated even though the REST call succeeded. Now the message is
//    shown immediately ("pending") and reconciled with the real one if/when
//    it arrives over the socket, instead of only ever showing after a
//    round-trip that might not happen.
// 2. The "Connecting..." badge had no failure state, so a socket that never
//    connects (wrong hub URL, CORS, expired token, etc.) looked identical
//    to one that's still connecting. connState now distinguishes
//    connecting / live / offline, and offline exposes a retry button.
export function useConversationThread(id) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [connState, setConnState] = useState("connecting"); // connecting | live | offline
  const [retryTick, setRetryTick] = useState(0);
  const bottomRef = useRef(null);

  function loadHistory() {
    client.get("Messages/GetMessageByConv", { params: { id } })
      .then((res) => setMessages(asArray(res.data)))
      .catch(() => setError("Could not load message history."));
  }

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    let conn;
    setConnState("connecting");

    async function connect() {
      try {
        conn = await ensureConnected();
        if (cancelled) return;
        await joinConversation(id);
        if (cancelled) return;
        setConnState("live");
        conn.on("ReceiveMessage", handleIncoming);
      } catch {
        if (!cancelled) setConnState("offline");
      }
    }

    function handleIncoming(payload) {
      if (payload?.conversationId && payload.conversationId !== id) return;
      setMessages((prev) => {
        const incomingId = payload?.id && String(payload.id);
        if (incomingId && prev.some((m) => str(m, "id") === incomingId)) return prev;

        // Reconcile with our own optimistic "pending" echo of this message
        // instead of showing it twice.
        const pendingIdx = prev.findIndex(
          (m) => m.pending && m.senderId === payload?.senderId && (m.content || m.message) === (payload?.content || payload?.message)
        );
        if (pendingIdx !== -1) {
          const next = [...prev];
          next[pendingIdx] = payload;
          return next;
        }
        return [...prev, payload];
      });
    }

    connect();

    return () => {
      cancelled = true;
      if (conn) conn.off("ReceiveMessage", handleIncoming);
      leaveConversation(id);
    };
  }, [id, retryTick]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content) return;
    const dto = { message: content, senderName: user?.name || "Anonymous", senderId: user.userId, conversationId: id };
    const tempId = `pending-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: tempId, pending: true, content, senderId: user.userId, senderName: user?.name || "Anonymous", sentAt: new Date().toISOString(), conversationId: id },
    ]);
    setText("");
    try {
      await client.post("Messages/SendMessage", dto);
    } catch {
      setError("Could not send message.");
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setText(content);
    }
  }

  function retryConnection() {
    setRetryTick((t) => t + 1);
  }

  return { messages, text, setText, send, error, connState, retryConnection, bottomRef };
}
