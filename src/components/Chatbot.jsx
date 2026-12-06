
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getReply,
  quickReplies,
} from "./data/chatknowlage.js";

import logo from "../assets/images/logo.png";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const bodyRef = useRef(null);

  // Welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          type: "bot",
          text: "আসসালামু আলাইকুম! 👋\nOpen IT Institute-এ স্বাগতম।\nআমি আপনাকে কীভাবে সাহায্য করতে পারি?",
        },
      ]);
    }
  }, [isOpen, messages.length]);

  // Auto scroll
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTo({
        top: bodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isTyping]);

  // Send message
  const sendMessage = (text) => {
    if (!text.trim() || isTyping) return;

    const userMessage = text.trim();

    setMessages((prev) => [
      ...prev,
      { type: "user", text: userMessage },
    ]);

    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply = getReply(userMessage);

      setMessages((prev) => [
        ...prev,
        { type: "bot", text: reply },
      ]);

      setIsTyping(false);
    }, 800);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[9999] flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-xl shadow-sky-500/30 transition duration-300 hover:scale-110 hover:shadow-2xl"
        title="চ্যাট করুন"
        aria-label="Open Chat"
      >
        {isOpen ? (
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <>
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" />
            </svg>
            <span className="absolute right-0 top-0 h-4 w-4 rounded-full border-2 border-white bg-green-400" />
          </>
        )}
      </button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 z-[9999] flex h-[min(600px,calc(100dvh-120px))] w-[390px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-2xl shadow-slate-900/20"
          >
            {/* Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 px-5 py-5 text-white">
              <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-white/10" />
              <div className="absolute -bottom-16 left-20 h-32 w-32 rounded-full bg-white/10" />

              <div className="relative flex items-center gap-3">
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/40 bg-white p-1 shadow-lg">
                  <img
                    src={logo}
                    alt="Open IT Institute"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="text-base font-bold">
                    Open IT Institute
                  </h4>

                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-300 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-400" />
                    </span>

                    <span className="text-xs font-medium text-white/90">
                      Active Now · অনলাইন সহায়তা
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-2xl transition hover:bg-white/25"
                  aria-label="Close Chat"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Chat Body */}
            <div
              ref={bodyRef}
              className="chat-pattern flex flex-1 flex-col gap-3 overflow-y-auto p-4"
            >
              <div className="mb-1 text-center">
                <span className="rounded-full border border-sky-100 bg-white/90 px-3 py-1 text-[10px] font-medium text-slate-500 shadow-sm">
                  Open IT Institute Support
                </span>
              </div>

              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.type === "user"
                      ? "ml-auto rounded-br-md bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/15"
                      : "mr-auto rounded-bl-md border border-slate-100 bg-white/95 text-slate-700 shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="mr-auto flex items-center gap-1 rounded-2xl rounded-bl-md border border-slate-100 bg-white px-4 py-3 shadow-sm">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="h-2 w-2 animate-bounce rounded-full bg-sky-500"
                      style={{ animationDelay: `${dot * 150}ms` }}
                    />
                  ))}
                </div>
              )}

              {/* Quick Replies */}
              {messages.length === 1 && (
                <div className="mt-2">
                  <p className="mb-2 text-xs font-semibold text-slate-500">
                    দ্রুত জানতে চান?
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {quickReplies.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => sendMessage(opt)}
                        className="rounded-full border border-sky-200 bg-white px-3 py-2 text-xs font-medium text-sky-700 shadow-sm transition hover:border-sky-500 hover:bg-sky-50"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input Footer */}
            <div className="border-t border-slate-100 bg-white p-3">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1.5 transition focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && sendMessage(input)
                  }
                  placeholder="আপনার প্রশ্ন লিখুন..."
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />

                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isTyping}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Send Message"
                >
                  <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </div>

              <p className="mt-2 text-center text-[10px] text-slate-400">
                Powered by Open IT Institute
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
