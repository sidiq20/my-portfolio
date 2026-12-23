"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { archiveSuggestions, askArchive } from "@/lib/archive";

const ease = [0.22, 1, 0.36, 1] as const;

type Message = { id: number; role: "user" | "bot"; text: string };
type Stream = { id: number; full: string; shown: string } | null;

const WELCOME = "Ask about a project, the stack, or availability.";

export function Proof() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: "bot", text: WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [stream, setStream] = useState<Stream>(null);
  const [busy, setBusy] = useState(false);
  const idRef = useRef(1);
  const logRef = useRef<HTMLDivElement>(null);

  const ask = (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    const answer = askArchive(question);
    const userId = idRef.current++;
    const botId = idRef.current++;
    setMessages((prev) => [...prev, { id: userId, role: "user", text: question }]);
    setInput("");
    setBusy(true);
    setStream({ id: botId, full: answer, shown: "" });
  };

  // typewriter
  useEffect(() => {
    if (!stream) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (stream.shown.length >= stream.full.length) {
      const done = window.setTimeout(() => {
        setMessages((prev) => [...prev, { id: stream.id, role: "bot", text: stream.full }]);
        setStream(null);
        setBusy(false);
      }, 200);
      return () => window.clearTimeout(done);
    }

    const step = reduced ? stream.full.length : 4;
    const timer = window.setTimeout(() => {
      setStream((s) => (s ? { ...s, shown: s.full.slice(0, s.shown.length + step) } : s));
    }, reduced ? 0 : 12);
    return () => window.clearTimeout(timer);
  }, [stream]);

  // autoscroll
  useEffect(() => {
    const el = logRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, stream]);

  return (
    <section id="ask" data-nav="dark" className="surface-dark relative overflow-hidden py-24 md:py-32">
      <div className="shell relative">
        <div className="flex items-center justify-between border-b border-cream/15 pb-4">
          <span className="label text-cream/55">04 — Ask</span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 md:mt-14 lg:grid-cols-12 lg:gap-12">
          {/* intro */}
          <div className="lg:col-span-5">
            <motion.h2
              data-hop
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-70px" }}
              transition={{ duration: 0.75, ease }}
            >
              <span className="display block text-[clamp(2.8rem,6.8vw,5.8rem)] text-cream">
                Ask the
              </span>
              <span className="serif block text-[clamp(2.8rem,6.8vw,5.8rem)] italic leading-[0.95] text-gold">
                archive.
              </span>
            </motion.h2>

            <p className="mt-6 max-w-[40ch] font-mono text-[12px] leading-[2] text-cream/65">
              Questions about the work? It answers from the actual{" "}
              <span className="serif text-[1.35em] italic leading-none text-cream">
                project files
              </span>{" "}
              — no server, no API key.
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              {archiveSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => ask(s)}
                  disabled={busy}
                  className="chat-chip disabled:cursor-not-allowed disabled:opacity-40"
                  data-cursor="hover"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* console */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.65, delay: 0.08, ease }}
            className="lg:col-span-7"
          >
            <div className="flex flex-col border border-cream/20 bg-[#071020]">
              <div className="flex items-center justify-between gap-3 border-b border-cream/12 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-flag-red" />
                    <span className="h-2 w-2 rounded-full bg-gold" />
                    <span className="h-2 w-2 rounded-full bg-cream/60" />
                  </div>
                  <span className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-cream/70">
                    Ask the archive
                  </span>
                </div>
                <span className="flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.2em] text-gold">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  Online
                </span>
              </div>

              <div
                ref={logRef}
                className="chat-scroll h-[400px] overflow-y-auto px-4 py-5 md:h-[440px] md:px-6"
                role="log"
                aria-live="polite"
                aria-label="Archive conversation"
              >
                <div className="space-y-5">
                  {messages.map((m) => (
                    <div key={m.id}>
                      {m.role === "bot" ? (
                        <>
                          <div className="mb-1.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.24em] text-gold">
                            Archive
                          </div>
                          <p className="whitespace-pre-wrap font-mono text-[11.5px] leading-[1.95] text-cream/90 md:text-[12px]">
                            {m.text}
                          </p>
                        </>
                      ) : (
                        <div className="flex flex-col items-end">
                          <div className="mb-1.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.24em] text-cream/40">
                            You
                          </div>
                          <p className="max-w-[92%] whitespace-pre-wrap border border-cream/15 bg-cream/[0.06] px-3.5 py-2.5 font-mono text-[11.5px] leading-[1.8] text-cream md:text-[12px]">
                            {m.text}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}

                  {stream && (
                    <div>
                      <div className="mb-1.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.24em] text-gold">
                        Archive
                      </div>
                      <p className="whitespace-pre-wrap font-mono text-[11.5px] leading-[1.95] text-cream/90 md:text-[12px]">
                        {stream.shown}
                        <span className="blink ml-0.5 inline-block h-[1em] w-[7px] translate-y-[2px] bg-gold" />
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(input);
                }}
                className="flex items-center gap-2 border-t border-cream/12 p-3 md:p-4"
              >
                <label htmlFor="archive-input" className="sr-only">
                  Ask the archive a question
                </label>
                <input
                  id="archive-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a question…"
                  autoComplete="off"
                  maxLength={240}
                  className="min-w-0 flex-1 bg-transparent px-1 py-2 font-mono text-[12px] text-cream outline-none placeholder:text-cream/30"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  className="btn btn-red shrink-0 px-4 py-2.5 text-[9px] disabled:cursor-not-allowed disabled:opacity-40"
                  data-cursor="hover"
                >
                  {busy ? "…" : "Send"}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
