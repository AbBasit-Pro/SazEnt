"use client";

import React, { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, Sparkles, Trash2, X } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Assalam-o-Alaikum! Welcome to Phoenix by Saz Enterprises. Ask me anything about our Super Oil, 100% Organic Vitamin Herbs, Vintage Paintings (21 designs), prices, delivery, or payment methods (Easypaisa, JazzCash & Bank Transfer).",
};

const QUICK_PROMPTS = [
  "Super Oil price & ingredients?",
  "Payment methods?",
  "Vintage Paintings designs?",
  "Delivery charges?",
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const sendMessage = async (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content },
    ];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.slice(-12),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              data.error ||
              "Sorry, something went wrong. You can reach us on WhatsApp at +92 332 5148507.",
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Network error. Please try again or message us on WhatsApp (+92 332 5148507).",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="fixed bottom-4 right-4 z-[90] sm:bottom-6 sm:right-6">
      {/* Floating Chat Panel */}
      {open && (
        <div className="animate-fade-in-scale mb-3 flex h-[480px] max-h-[75vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden border border-black bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-black px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black">
                <Sparkles className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="leading-tight">
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase">
                  Phoenix Assistant
                </p>
                <p className="flex items-center gap-1.5 text-[10px] text-white/75">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Powered by Gemini AI
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([WELCOME_MESSAGE])}
                title="Clear chat"
                className="p-1.5 text-white/70 transition hover:text-white"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="p-1.5 text-white/70 transition hover:text-white"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F7F7F7] p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-black text-white"
                      : "border border-black/15 bg-white text-black"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 border border-black/15 bg-white px-4 py-3">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-black [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-black [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-black" />
                </div>
              </div>
            )}

            {/* Quick Starter Chips */}
            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="border border-black/20 bg-white px-2.5 py-1.5 text-[10px] font-medium tracking-[0.06em] text-black transition hover:border-black hover:bg-black hover:text-white"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center border-t border-black/15 bg-white"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English, Urdu, or Roman Urdu..."
              disabled={loading}
              className="min-w-0 flex-1 bg-white px-3.5 py-3 text-xs text-black placeholder:text-black/45 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-full items-center justify-center bg-black px-4 py-3 text-white transition hover:bg-neutral-800 disabled:bg-neutral-300"
            >
              <Send className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close AI Assistant" : "Open AI Assistant"}
        className="btn-animated ml-auto flex items-center gap-2 rounded-full bg-black px-4 py-3 text-xs font-semibold tracking-[0.14em] text-white uppercase shadow-xl transition-transform duration-300 hover:scale-105"
      >
        {open ? (
          <X className="h-4.5 w-4.5" strokeWidth={1.75} />
        ) : (
          <>
            <MessageSquare className="h-4.5 w-4.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Ask AI</span>
          </>
        )}
      </button>
    </div>
  );
}
