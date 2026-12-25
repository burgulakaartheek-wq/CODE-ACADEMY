import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../auth";
import { askTutor } from "../lib/tutor";

interface ChatMessage {
  text: string;
  role: "user" | "bot";
  pending?: boolean;
}

function fallbackAnswer(question: string): string {
  const s = question.toLowerCase();
  if (s.includes("html")) return "HTML defines webpage structure using elements such as headings, paragraphs, links, and images.";
  if (s.includes("css")) return "CSS controls visual presentation: colors, spacing, typography, and layout.";
  if (s.includes("javascript")) return "JavaScript adds behavior and interactivity to webpages.";
  if (s.includes("python")) return "Python is a readable general-purpose language. Start with variables, conditions, loops, and functions.";
  return "The AI guide is not connected right now. Try asking about HTML, CSS, JavaScript, or Python.";
}

export function ChatWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { text: "Hi! Ask me about HTML, CSS, JavaScript, or Python.", role: "bot" },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const messagesBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesBoxRef.current?.scrollTo({ top: messagesBoxRef.current.scrollHeight });
  }, [messages, open]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const question = input.trim();
    if (!question || sending) return;
    setInput("");
    setSending(true);
    setMessages((prev) => [...prev, { text: question, role: "user" }]);
    try {
      const reply = await askTutor(question, user?.id ?? null);
      setMessages((prev) => [...prev, { text: reply, role: "bot" }]);
    } catch {
      setMessages((prev) => [...prev, { text: fallbackAnswer(question), role: "bot" }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button className="chat-launcher" onClick={() => setOpen(true)}>
        ✦ <span>Ask the AI guide</span>
      </button>
      <section className="chat-panel" hidden={!open} aria-label="AI learning assistant">
        <div className="chat-head">
          <div>
            <b>Academy Guide</b>
            <small>AI learning assistant</small>
          </div>
          <button aria-label="Close chat" onClick={() => setOpen(false)}>
            ×
          </button>
        </div>
        <div className="chat-messages" ref={messagesBoxRef}>
          {messages.map((message, index) => (
            <div
              key={index}
              className={message.role === "user" ? "user-message" : "bot-message"}
            >
              {message.text}
            </div>
          ))}
          {sending && <div className="bot-message">Thinking…</div>}
        </div>
        <form className="chat-form" onSubmit={(event) => void handleSubmit(event)}>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask a coding question…"
            required
            maxLength={1000}
          />
          <button type="submit" aria-label="Send message">
            ↑
          </button>
        </form>
        <div className="chat-disclaimer">Don't share passwords or personal information.</div>
      </section>
    </>
  );
}
