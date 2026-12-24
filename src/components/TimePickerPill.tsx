import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const ROW = 32;

// PC-only custom picker: scroll or arrow keys move, only a click (or arrow keys) picks; hover never selects.
export default function TimePickerPill({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [col, setCol] = useState<0 | 1>(0);
  const [keyActive, setKeyActive] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const [h = "00", m = "00"] = value.split(":");
  const valueRef = useRef(value);
valueRef.current = value;
const scrollTimers = useRef<[number | undefined, number | undefined]>([undefined, undefined]);
const ignoreScrollUntil = useRef<[number, number]>([0, 0]);
useEffect(() => () => {
  scrollTimers.current.forEach((t) => { if (t) window.clearTimeout(t); });
}, []);

function center(i: 0 | 1, idx: number, smooth: boolean) {
  const el = listRefs[i]!.current;
  if (!el) return;
  ignoreScrollUntil.current[i] = Date.now() + (smooth ? 350 : 60);
  el.scrollTo({ top: idx * ROW, behavior: smooth ? "smooth" : "auto" });
}

  useEffect(() => {
    if (!open) return;
    setKeyActive(false);
    setCol(0);
    center(0, Number(h), false);
    center(1, Number(m), false);
    panelRef.current?.focus();
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function pick(i: 0 | 1, v: string) {
    onChange(i === 0 ? `${v}:${m}` : `${h}:${v}`);
    center(i, Number(v), true);
  }

  function onScroll(i: 0 | 1, top: number) {
  if (Date.now() < ignoreScrollUntil.current[i]) return;
  const prev = scrollTimers.current[i];
  if (prev) window.clearTimeout(prev);
  scrollTimers.current[i] = window.setTimeout(() => {
    const list = i === 0 ? HOURS : MINUTES;
    const idx = Math.max(0, Math.min(list.length - 1, Math.round(top / ROW)));
    const next = list[idx]!;
    const [curH = "00", curM = "00"] = valueRef.current.split(":");
    if (next !== (i === 0 ? curH : curM)) {
      onChange(i === 0 ? `${next}:${curM}` : `${curH}:${next}`);
    }
  }, 60);
}

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); setOpen(false); return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setKeyActive(true);
      if (keyActive) setCol(e.key === "ArrowLeft" ? 0 : 1);
      return;
    }
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    if (!keyActive) { setKeyActive(true); return; }
    const list = col === 0 ? HOURS : MINUTES;
    const cur = Number(col === 0 ? h : m);
    const next = (cur + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
    pick(col, list[next]!);
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label="Reminder time"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-center gap-2 rounded-full border border-sakura-200 bg-white px-4 py-1.5 text-sm text-charcoal focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sakura-200 transition-shadow cursor-pointer"
      >
        <span>{value}</span>
        <Clock size={14} className="text-charcoal/60" />
      </button>
      {open && (
        <div
          ref={panelRef}
          tabIndex={-1}
          onKeyDown={onKey}
          className="absolute left-0 top-full z-50 mt-2 flex gap-1 rounded-2xl border border-sakura-100 bg-white/95 p-2 shadow-soft backdrop-blur-sm outline-hidden animate-fadeIn"
        >
          {([0, 1] as const).map((i) => {
            const list = i === 0 ? HOURS : MINUTES;
            const sel = i === 0 ? h : m;
            const focused = keyActive && col === i;
            return (
              <div key={i} className={`relative rounded-xl transition-colors ${focused ? "bg-sakura-50" : ""}`}>
                <div className="pointer-events-none absolute inset-x-1 top-1/2 h-8 -translate-y-1/2 rounded-lg bg-sakura-100/80" />
                <div
                  ref={listRefs[i]}
                  onScroll={(e) => onScroll(i, e.currentTarget.scrollTop)}
                  className="relative h-40 w-12 overflow-y-auto snap-y snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  style={{ paddingBlock: `${(160 - ROW) / 2}px` }}
                >
                  {list.map((v) => (
                    <button
                      key={v}
                      type="button"
                      tabIndex={-1}
                      onClick={() => { setCol(i); pick(i, v); }}
                      className={`block h-8 w-full snap-center text-center text-sm tabular-nums transition-colors ${v === sel ? "font-semibold text-sakura-600" : "text-charcoal/45 hover:text-charcoal/75"}`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
