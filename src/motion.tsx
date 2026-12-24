import {
  useState,
  useEffect,
  useLayoutEffect,
  type CSSProperties,
} from "react";
import { translate, type Lang, type Key } from "./i18n";

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const routes: Record<string, { key: Key; duration: number }> = {
  shop: { key: "shop", duration: 1200 },
  about: { key: "ourWorld", duration: 1200 },
  contact: { key: "contact", duration: 1200 },
  favorites: { key: "myFavorites", duration: 1200 },
  "shop/0": { key: "coats", duration: 1200 },
  cart: { key: "myBag", duration: 1000 },
};
type Transition = { to: string; key: Key; duration: number };

export function useCurtain(path: string, closePanels: () => void) {
  const [trip, setTrip] = useState<Transition | null>(null);
  useEffect(() => {
    function navigate(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        reduce()
      )
        return;
      const a =
        e.target instanceof Element
          ? e.target.closest<HTMLAnchorElement>('a[href^="#"]')
          : null;
      if (
        !a ||
        a.target ||
        a.hasAttribute("download") ||
        (a.closest(".tools") && a.hash === "#cart")
      )
        return;
      const to = a.hash.slice(1);
      if (path === to || !Object.hasOwn(routes, to)) return;
      e.preventDefault();
      if (trip) return;
      closePanels();
      setTrip({ to, ...routes[to] });
    }
    // Capture links in the native menu, category and bag dialogs as well.
    document.addEventListener("click", navigate, true);
    return () => document.removeEventListener("click", navigate, true);
  }, [path, trip, closePanels]);
  useEffect(() => {
    if (!trip) return;
    const change = () => {
      if (location.hash !== "#" + trip.to) setTrip(null);
    };
    const swap = window.setTimeout(() => {
      location.hash = trip.to;
    }, trip.duration * 0.49);
    const end = window.setTimeout(() => setTrip(null), trip.duration + 35);
    window.addEventListener("hashchange", change);
    return () => {
      clearTimeout(swap);
      clearTimeout(end);
      window.removeEventListener("hashchange", change);
    };
  }, [trip]);
  return trip;
}

export function Curtain({ trip, lang }: { trip: Transition; lang: Lang }) {
  return (
    <div
      className="glassCurtain"
      role="status"
      style={{ "--duration": trip.duration + "ms" } as CSSProperties}
    >
      <span>{translate(lang)(trip.key)}</span>
    </div>
  );
}

const introKey = "khout.welcome.v2";
export function useWelcome(path: string) {
  const [show, setShow] = useState(() => {
    if (path !== "home" || reduce()) return false;
    try {
      return !sessionStorage.getItem(introKey);
    } catch {
      return false;
    }
  });
  useLayoutEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem(introKey, "1");
    } catch {}
    const finish = () => setShow(false);
    const timer = window.setTimeout(finish, 1550);
    window.addEventListener("keydown", finish);
    window.addEventListener("wheel", finish, { passive: true });
    window.addEventListener("touchmove", finish, { passive: true });
    window.addEventListener("hashchange", finish);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("wheel", finish);
      window.removeEventListener("touchmove", finish);
      window.removeEventListener("hashchange", finish);
    };
  }, [show]);
  return { show, skip: () => setShow(false) };
}

export function Welcome({ lang, skip }: { lang: Lang; skip: () => void }) {
  const t = translate(lang);
  return (
    <button className="welcome" onClick={skip} aria-label={t("skipIntro")}>
      <svg className="welcomeEmblem" viewBox="230 0 475 455" aria-hidden="true">
        <image href="/logo.png" width="923" height="578" />
      </svg>
      <span className="skipIntro">{t("skip")}</span>
    </button>
  );
}

const targets = [
  ".collections h2",
  ".trio > *",
  ".section > h2",
  ".section > .notice",
  ".section > .link",
  ".grid > article",
  ".brand > img",
  ".brand > div > *",
  ".community .wrap > :not(.gallery)",
  ".gallery > button",
  ".voices > *",
  ".faq > div:first-child > *",
  ".faqTopics",
  ".faqrow",
  ".faqContact",
  ".detail > div",
  ".checkout > div",
  ".item",
]
  .map((s) => "main " + s)
  .concat("footer > div")
  .join(",");
export function useScrollReveals(path: string, entering: boolean) {
  useLayoutEffect(() => {
    if (reduce() || !window.IntersectionObserver) return;
    const nodes = document.querySelectorAll<HTMLElement>(targets);
    const reveal = new IntersectionObserver(
      (entries) => {
        const groups = new Map<Element, number>();
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const node = entry.target as HTMLElement;
          const group = node.parentElement!;
          const i = groups.get(group) || 0;
          groups.set(group, i + 1);
          const delay =
            Math.min(i, 5) * 75 +
            (entering &&
            entry.boundingClientRect.top < innerHeight &&
            performance.now() - started < 150
              ? 300
              : 0);
          node.style.setProperty("--delay", delay + "ms");
          node.classList.add("seen");
          reveal.unobserve(node);
        }
      },
      { rootMargin: "0px 0px -24px 0px" },
    );
    const started = performance.now();
    nodes.forEach((node) => {
      const box = node.getBoundingClientRect();
      if (box.bottom <= 0 || (!entering && box.top < innerHeight - 36)) return;
      node.classList.add("reveal");
      reveal.observe(node);
    });
    return () => {
      reveal.disconnect();
      nodes.forEach((node) => {
        node.classList.remove("seen", "reveal");
        node.style.removeProperty("--delay");
      });
    };
    // Bind to the current page only. Finishing the curtain must not replay the reveals.
  }, [path]);
}
