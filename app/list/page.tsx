"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Item = {
  id: string;
  text: string;
  body: string;
  done: boolean;
  pin?: "top" | "bottom";
};

const STORAGE_KEY = "whet2do_items";
const ACTIVE_CAP = 4;
const DONE_CAP = 2;
const ITEM_H = 45;

const SIG_BG = {
  backgroundColor: "#f4f4f5",
  backgroundImage: "repeating-linear-gradient(135deg, rgba(228,228,231,1) 0, rgba(228,228,231,1) 1px, transparent 1px, transparent 18px)",
};

export default function ListPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [input, setInput] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [scrollActive, setScrollActive] = useState(false);
  const [scrollDone, setScrollDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const detailBodyRef = useRef<HTMLTextAreaElement>(null);
  const activeBoxRef = useRef<HTMLDivElement>(null);
  const doneBoxRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setItems(JSON.parse(stored));
    inputRef.current?.focus();
  }, []);

  const active = items
    .filter((i) => !i.done)
    .sort((a, b) => {
      const rank = (p?: "top" | "bottom") => p === "top" ? 0 : p === "bottom" ? 2 : 1;
      return rank(a.pin) - rank(b.pin);
    });
  const done = items.filter((i) => i.done);
  const detailItem = items.find((i) => i.id === detailId) ?? null;

  useEffect(() => {
    document.title = active.length > 0 ? `(${active.length}) whet2do` : "whet2do";
  }, [active.length]);

  useEffect(() => {
    if (detailId && detailBodyRef.current) {
      const el = detailBodyRef.current;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [detailId]);

  useEffect(() => {
    if (!detailId) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setDetailId(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailId]);

  function persist(next: Item[]) {
    setItems(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function addItem() {
    const raw = input.trim();
    if (!raw) return;
    const pin = raw.startsWith("!") ? "top" : raw.startsWith("#") ? "bottom" : undefined;
    const text = pin ? raw.slice(1).trim() : raw;
    if (!text) return;
    persist([...items, { id: crypto.randomUUID(), text, body: "", done: false, pin }]);
    setInput("");
  }

  function toggleDone(id: string) {
    persist(items.map((item) => item.id === id ? { ...item, done: !item.done } : item));
  }

  function removeItem(id: string) {
    if (detailId === id) setDetailId(null);
    persist(items.filter((item) => item.id !== id));
  }

  function updateDetailText(value: string) {
    if (!detailId) return;
    const next = items.map((item) => item.id === detailId ? { ...item, text: value } : item);
    setItems(next);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }, 500);
  }

  function updateDetailBody(value: string) {
    if (!detailId) return;
    const next = items.map((item) => item.id === detailId ? { ...item, body: value } : item);
    setItems(next);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }, 500);
  }

  const activeBoxH = ITEM_H * ACTIVE_CAP;
  const doneBoxH = ITEM_H * DONE_CAP;
  const activeOverflow = active.length - ACTIVE_CAP;
  const doneOverflow = done.length - DONE_CAP;

  function renderItem(item: Item, isDone = false) {
    return (
      <div key={item.id} className="group flex items-center gap-3 px-3 py-3 bg-white border-b border-zinc-100" style={item.body ? { boxShadow: "inset 2px 0 0 #e4e4e7" } : undefined}>
        <button
          onClick={() => toggleDone(item.id)}
          className={`w-4 h-4 shrink-0 border flex items-center justify-center cursor-pointer ${isDone ? "border-zinc-300 bg-zinc-100 hover:bg-zinc-50" : "border-zinc-400 hover:border-zinc-700 hover:bg-zinc-50"}`}
          aria-label={isDone ? "Mark undone" : "Mark done"}
        >
          {isDone && <span className="text-zinc-400 leading-none" style={{ fontSize: 10 }}>✓</span>}
        </button>

        <span
          onClick={() => setDetailId(item.id)}
          className={`text-sm flex-1 cursor-pointer ${isDone ? "text-zinc-400 line-through" : "text-zinc-700"}`}
        >
          {!isDone && item.pin && (
            <span className="text-zinc-300 select-none">{item.pin === "top" ? "!" : "#"}</span>
          )}
          {item.text}
        </span>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
          <button onClick={() => removeItem(item.id)} className="text-xs text-zinc-300 hover:text-zinc-600 px-1 cursor-pointer" aria-label="Remove">
            ✕
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Link href="/" style={{ position: "absolute", top: 4, left: 4 }} className="text-xs text-zinc-500 hover:text-zinc-800">back</Link>
      <div className="min-h-screen flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-xl bg-white border border-zinc-200 px-6 py-5">

          {/* Tabs */}
          <div className="flex items-center gap-2 mb-5">
            <button className="text-xs font-medium text-white bg-zinc-800 border border-zinc-800 px-2.5 py-1 cursor-pointer">Lists</button>
            <button className="text-xs text-zinc-300 border border-zinc-200 px-2.5 py-1 cursor-not-allowed">Agents</button>
            <div className="flex-1" />
            <button className="text-xs text-zinc-300 border border-zinc-200 px-2.5 py-1 cursor-not-allowed">Settings</button>
          </div>

          {/* Ongoing label */}
          <div className="flex items-center gap-3 mb-1">
            <span className="text-xs text-zinc-400 shrink-0">Ongoing</span>
            <div className="flex-1 border-t border-zinc-100" />
            {active.length > 0 && <span className="text-xs text-zinc-400 shrink-0">{active.length} remaining</span>}
          </div>

          {/* Active section */}
          <div className="relative">
            <div ref={activeBoxRef} className="border border-zinc-200" style={{ height: activeBoxH, overflowY: scrollActive ? "auto" : "hidden", ...SIG_BG }}>
              <div className="flex flex-col">
                {active.map((item) => renderItem(item, false))}
              </div>
            </div>
            {activeOverflow > 0 && (
              <button
                onClick={() => {
                  const next = !scrollActive;
                  setScrollActive(next);
                  if (next) requestAnimationFrame(() => activeBoxRef.current?.scrollTo({ top: activeBoxRef.current.scrollHeight, behavior: "smooth" }));
                }}
                className="absolute left-1/2 -translate-x-1/2 -bottom-3 z-10 bg-white border border-zinc-200 text-xs text-zinc-400 hover:text-zinc-600 px-2.5 py-0.5 cursor-pointer"
              >
                {scrollActive ? "Show less" : `+${activeOverflow} more`}
              </button>
            )}
          </div>

          {/* Completed label */}
          <div className="flex items-center gap-3 mt-6">
            <span className="text-xs text-zinc-400 shrink-0">Completed</span>
            <div className="flex-1 border-t border-zinc-100" />
            {done.length > 0 && (
              <button onClick={() => persist(items.filter((i) => !i.done))} className="text-xs text-zinc-300 hover:text-zinc-500 cursor-pointer shrink-0">
                Clear all
              </button>
            )}
          </div>

          {/* Done section */}
          <div className="relative mt-1">
            <div ref={doneBoxRef} className="border border-zinc-200" style={{ height: doneBoxH, overflowY: scrollDone ? "auto" : "hidden", ...SIG_BG }}>
              <div className="flex flex-col">
                {done.map((item) => renderItem(item, true))}
              </div>
            </div>
            {doneOverflow > 0 && (
              <button
                onClick={() => {
                  const next = !scrollDone;
                  setScrollDone(next);
                  if (next) requestAnimationFrame(() => doneBoxRef.current?.scrollTo({ top: doneBoxRef.current.scrollHeight, behavior: "smooth" }));
                }}
                className="absolute left-1/2 -translate-x-1/2 -bottom-3 z-10 bg-white border border-zinc-200 text-xs text-zinc-400 hover:text-zinc-600 px-2.5 py-0.5 cursor-pointer"
              >
                {scrollDone ? "Show less" : `+${doneOverflow} more`}
              </button>
            )}
          </div>

          {/* Input */}
          <div
            className="flex items-center gap-2 mt-6 border border-zinc-200 px-3 py-2.5 !bg-white"
          // style={{
          //   backgroundImage: "linear-gradient(rgba(255,255,255,0.45), rgba(255,255,255,0.45)), repeating-linear-gradient(135deg, rgba(228,228,231,1) 0, rgba(228,228,231,1) 1px, transparent 1px, transparent 18px)",
          //   backgroundColor: "#f4f4f5",
          // }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addItem()}
              placeholder="Add something..."
              className="w-full text-sm text-zinc-700 placeholder-zinc-400 bg-transparent outline-none"
            />
            <span className="text-xs text-zinc-300 shrink-0">↵</span>
          </div>

        </div>
      </div>

      {/* Detail modal */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
          onClick={() => setDetailId(null)}
        >
          <div
            className="w-full max-w-xl bg-white border border-zinc-200 px-6 py-5 flex flex-col"
            style={{ minHeight: 320 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4 pb-3 border-b border-zinc-100">
              <input
                value={detailItem.text}
                onChange={(e) => updateDetailText(e.target.value)}
                className="text-sm font-medium text-zinc-900 bg-transparent outline-none flex-1"
              />
              <button onClick={() => setDetailId(null)} className="text-xs text-zinc-300 hover:text-zinc-600 cursor-pointer ml-4 shrink-0">
                ✕
              </button>
            </div>
            <textarea
              ref={detailBodyRef}
              value={detailItem.body}
              onChange={(e) => updateDetailBody(e.target.value)}
              placeholder="Notes, context, markdown..."
              className="flex-1 text-sm text-zinc-600 placeholder-zinc-300 bg-transparent outline-none resize-none"
              style={{ minHeight: 240 }}
            />
          </div>
        </div>
      )}
    </>
  );
}
