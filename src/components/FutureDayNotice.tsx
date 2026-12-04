import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { SakuraBlossom } from "./Decor";
import { formatLongDate } from "@/lib/dates";

export default function FutureDayNotice({
  dateKey,
  onClose,
}: {
  dateKey: string;
  onClose: () => void;
}) {
  const [hide, setHide] = useState(false);
  // Brief mount guard so a double-click's second click can't dismiss the notice instantly.
  const [shielded, setShielded] = useState(true);
  const [pressed, setPressed] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const t = setTimeout(() => setHide(true), 10);
    const g = setTimeout(() => setShielded(false), 220);
    return () => {
      clearTimeout(t);
      clearTimeout(g);
    };
  }, []);

  // Enter presses "Okay" (visible pressed state, ~80ms feedback); Escape closes at once.
  useEffect(() => {
    let closeTimer: ReturnType<typeof setTimeout> | null = null;
    let held = false;
    // The Enter that opened this notice may still be down. Ignore Enter until
    // it has been released (or a genuinely new press arrives), and drop focus
    // so no focused button underneath can be activated by the held key.
    let armed = false;
    (document.activeElement as HTMLElement | null)?.blur?.();
    const mountedAt = performance.now();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
      } else if (e.key === "Enter") {
        e.preventDefault();
        // Only a fresh press counts: auto-repeat from the Enter that opened
        // this notice (still held down) is ignored until the key is released.
        // The ~220ms mount shield also swallows the trailing Enter of a quick double Enter.
        if (held || e.repeat || performance.now() - mountedAt < 220) return;
        armed = true;
        held = true;
        setPressed(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      if (!held) { armed = true; e.preventDefault(); return; }
      e.preventDefault();
      held = false;
      closeTimer = setTimeout(() => closeRef.current(), 80);
    };
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, []);

  const guardedClose = () => {
    if (!shielded) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none [-webkit-touch-callout:none]">
      <div
        className={`absolute inset-0 bg-charcoal/30 backdrop-blur-sm transition-opacity duration-300 ${
          hide ? "opacity-100" : "opacity-0"
        }`}
        onClick={guardedClose}
      />
      <div
        className={`relative w-full max-w-sm rounded-3xl bg-white border-2 border-sakura-100 shadow-paper px-6 py-7 text-center transition-all duration-300 ${
          hide ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        <SakuraBlossom size={36} className="text-sakura-200 mx-auto" />
        <div className="mt-3 grid place-items-center w-10 h-10 rounded-2xl bg-sage-50 text-sage-500 mx-auto">
          <Clock size={18} />
        </div>
        <h3 className="mt-3 text-lg font-semibold text-charcoal">
          {formatLongDate(dateKey)}
        </h3>
        <p className="mt-1.5 text-sm text-charcoal/60 leading-relaxed">
          This day has not come yet. 🌸
          <br />
          Your future page is still unfolding.
        </p>
        <button
          onClick={(e) => {
            // Keyboard-made clicks (detail 0) are handled by the Enter logic above.
            if (e.detail === 0) return;
            guardedClose();
          }}
          className={`mt-5 rounded-full text-sakura-700 px-5 py-2 text-sm font-semibold hover:bg-sakura-200 active:bg-sakura-200 active:scale-95 transition-all ${
            pressed ? "bg-sakura-200 scale-95" : "bg-sakura-100"
          }`}
        >
          Okay
        </button>
      </div>
    </div>
  );
}
