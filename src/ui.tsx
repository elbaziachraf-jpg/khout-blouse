import type { Destination } from "./delivery";
import { createPortal } from "react-dom";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
} from "react";
import { ArrowRight, X, Plus, Minus } from "lucide-react";
import { shop } from "./config";
import type { Line } from "./cart";
import type { translate, Lang, Key } from "./i18n";
export const categories: Key[] = ["coats", "scrubs", "caps"];
export function usePersistent<T>(key: string, initial: T) {
  const id = "khout." + (shop.live ? "live" : "demo") + "." + key;
  const [v, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(id) ?? "null") ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(id, JSON.stringify(v));
    } catch {}
  }, [id, v]);
  return [v, set] as const;
}
type Context = {
  destination: Destination;
  setDestination: React.Dispatch<React.SetStateAction<Destination>>;
  l: Lang;
  t: ReturnType<typeof translate>;
  fav: string[];
  toggle: (id: string) => void;
  cart: Line[];
  update: (r: Line, n: number) => void;
  modal: (k: Key | "") => void;
};
export const State = createContext<Context>(null!);
export const useStore = () => useContext(State);
export function Logo({ inverse = false }) {
  return (
    <a className="logo" href="#home">
      <img alt="Khout Blouse" src={inverse ? "/inverse.png" : "/logo.png"} />
    </a>
  );
}
export function WA() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="25"
      height="25"
      fill="currentColor"
      aria-hidden
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        d="M6.7 20.3 2 21.6l1.3-4.7A9.8 9.8 0 1 1 6.7 20.3Z"
      />
      <path d="M8 6.7q.8-.2 1.1.5l1 2.2c.2.6-.5 1.1-1 1.7.8 1.6 2.3 2.8 3.9 3.4l1.2-1.4q.2-.3.7-.1l2.3 1.1c.6.3.1 1.8-.4 2.2-1.1 1.2-2.8 1.1-5-.1C8.5 14.6 5 10.3 6.8 7.6q.6-.9 1.2-.9" />
    </svg>
  );
}
export function CTA() {
  const { t } = useStore();
  return (
    <a className="btn" href="#shop">
      {t("discover")} <ArrowRight />
    </a>
  );
}
export function Counter({
  value,
  max,
  set,
}: {
  value: number;
  max: number;
  set: (n: number) => void;
}) {
  const { t } = useStore();
  return (
    <div className="counter" role="group" aria-label={t("qty")}>
      <button
        aria-label="−"
        disabled={value <= 1}
        onClick={() => set(value - 1)}
      >
        <Minus />
      </button>
      {value}
      <button
        aria-label="+"
        disabled={value >= max}
        onClick={() => set(value + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
export function Dialog({
  onKeyDown,
  children,
  close,
  kind = "",
  label,
}: {
  onKeyDown?: React.KeyboardEventHandler<HTMLDialogElement>;
  kind?: string;
  label?: string;
  children: React.ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useStore();
  useLayoutEffect(() => {
    const d = ref.current!;
    d.showModal();
    d.querySelector<HTMLInputElement>("input[type=search]")?.focus({
      preventScroll: true,
    });
    return () => d.close();
  }, []);
  function dismiss() {
    const d = ref.current!;
    if (d.classList.contains("leaving")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      close();
      return;
    }
    d.classList.add("leaving");
    Promise.allSettled(d.getAnimations().map((a) => a.finished)).then(() => {
      if (d.isConnected) close();
    });
  }
  return createPortal(
    <dialog
      className={kind}
      aria-label={label ?? t("info")}
      ref={ref}
      onKeyDown={onKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === ref.current) {
          dismiss();
          return;
        }
        const a = (e.target as Element).closest("a");
        if (a?.hash && a.hash === location.hash) dismiss();
      }}
    >
      <div>
        <button className="close" aria-label={t("close")} onClick={dismiss}>
          <X />
        </button>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}
