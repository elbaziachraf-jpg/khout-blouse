import type { Destination } from "./delivery";
import {
  Curtain,
  Welcome,
  useWelcome,
  useCurtain,
  useScrollReveals,
} from "./motion";
import "./motion.css";
import { useCallback, useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  Menu,
  ShoppingBag,
  Search,
  ChevronDown,
  Ruler,
  ArrowUpRight,
  ArrowUp,
} from "lucide-react";
import { instagram, shop } from "./config";
import { translate, type Key, type Lang } from "./i18n";
import { change, resolve, photos, products, type Line } from "./cart";

import {
  useStore,
  categories,
  CTA,
  Dialog,
  State,
  usePersistent,
  Logo,
  WA,
} from "./ui";
import { Catalog, Detail } from "./catalog";
import { Cart } from "./checkout";
import { Social, Home, Brand, Contact, Info } from "./pages";
import "./style.css";
import "./luxury.css";
import "./fraternite.css";
import { Chat, InstagramGallery } from "./community";
const pages: Key[] = ["home", "shop", "about", "contact"];
const info: Key[] = ["guide", "delivery", "returns"];
const route = () => location.hash.slice(1) || "home";
function FloatingContact({ ig = false }: { ig?: boolean }) {
  const ref = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
  const { modal } = useStore();
  useEffect(() => {
    const link = ref.current!;
    // Observe only the small area occupied by the floating action.
    let observer: IntersectionObserver;
    function sync() {
      observer?.disconnect();
      const rect = link.getBoundingClientRect();
      const covered = new Set<Element>();
      const margin = [
        4 - rect.top,
        rect.right - innerWidth + 4,
        rect.bottom - innerHeight + 4,
        4 - rect.left,
      ];
      observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) covered.add(e.target);
            else covered.delete(e.target);
          }
          link.classList.toggle("covered", covered.size > 0);
        },
        { rootMargin: margin.map((n) => n + "px").join(" ") },
      );
      document
        .querySelectorAll(
          "main p,main h1,main h2:not(:has(>span)),main h2>span,main h3,main small,main button,main input,main select,main .btn,main .link,.trio div,.grid span,footer a,footer button",
        )
        .forEach((el) => observer.observe(el));
    }
    sync();
    const mutations = new MutationObserver(sync);
    mutations.observe(document.querySelector("main")!, {
      childList: true,
      subtree: true,
    });
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, []);
  if (ig && instagram)
    return (
      <a
        className="wa ig"
        ref={(node) => {
          ref.current = node;
        }}
        aria-label="Instagram"
        href={instagram}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="5.5" />
          <circle cx="12" cy="12" r="4.3" />
          <circle
            cx="17.5"
            cy="6.5"
            r="1.1"
            stroke="none"
            fill="currentColor"
          />
        </svg>
      </a>
    );
  return (
    <button
      ref={(node) => {
        ref.current = node;
      }}
      className={ig ? "wa ig" : "wa"}
      aria-label={ig ? "Instagram" : "WhatsApp"}
      aria-haspopup="dialog"
      onClick={() => modal(ig ? "instagram" : "chat")}
    >
      {ig ? "IG" : <WA />}
    </button>
  );
}
function Collections() {
  const { t } = useStore();
  return (
    <>
      <h2>{t("collections")}</h2>
      <div className="category-menu">
        {categories.map((key, i) => {
          const content = (
            <>
              <img src={photos.categories[i]} alt="" />
              <span>
                {t(key)}
                {shop.active[i] ? <ArrowUpRight /> : <small>{t("soon")}</small>}
              </span>
            </>
          );
          return shop.active[i] ? (
            <a key={key} href={"#shop/" + i}>
              {content}
            </a>
          ) : (
            <div key={key}>{content}</div>
          );
        })}
      </div>
      <a href="#shop" className="link">
        {t("all")} <ArrowUpRight />
      </a>
    </>
  );
}
function App() {
  const [l, lang] = usePersistent<Lang>("lang", "fr"),
    [cart, setCart] = usePersistent<Line[]>("cart", []),
    [fav, setFav] = usePersistent<string[]>("fav", []);
  const [path, go] = useState(route),
    [dialog, modal] = useState<Key | "">(""),
    [menu, setMenu] = useState(false);
  const [destination, setDestination] = useState<Destination>({
    city: "",
    point: null,
    confirmed: false,
  });
  const welcome = useWelcome(path);
  const closePanels = useCallback(() => {
    modal("");
    setMenu(false);
  }, []);
  const trip = useCurtain(path, closePanels);
  useScrollReveals(path, trip?.to === path);
  const [page, slug] = path.split("/");
  const p = products.find((a) => a.id === slug),
    t = translate(l);
  const title =
    page === "product" && p
      ? p.name[l]
      : [...pages, "search", "favorites", "cart"].includes(page)
        ? t(page as Key)
        : t("notfound");
  useEffect(() => {
    function move() {
      setMenu(false);
      modal("");
      go(route());
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", move);
    return () => window.removeEventListener("hashchange", move);
  }, []);
  useEffect(() => {
    document.documentElement.lang = l;
    document.title = (page === "home" ? t("label") : title) + " | Khout Blouse";
    document
      .querySelector("meta[name=description]")
      ?.setAttribute(
        "content",
        page === "product" && p ? p.description[l] : t("intro"),
      );
  }, [l, title, page]);
  useEffect(() => {
    const bar = document.querySelector("header")!;
    const home = page === "home";
    function scroll() {
      bar.classList.toggle("compact", window.scrollY > (home ? 12 : 48));
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, [page]);
  const languages = (
    <div className="langs">
      <button aria-pressed={l === "fr"} onClick={() => lang("fr")}>
        FR
      </button>
      /
      <button aria-pressed={l === "en"} onClick={() => lang("en")}>
        EN
      </button>
    </div>
  );
  const nav = (bar = false) => (
    <nav>
      {pages.map((k) => (
        <span key={k}>
          <a
            aria-current={page === k ? "page" : undefined}
            href={"#" + k}
            onClick={() => setMenu(false)}
          >
            {t(k)}
          </a>
          {bar && k === "shop" && (
            <button
              aria-label={t("collections")}
              aria-haspopup="dialog"
              onClick={() => modal("collections")}
            >
              <ChevronDown />
            </button>
          )}
        </span>
      ))}
    </nav>
  );
  const count = cart.flatMap(resolve).reduce((n, r) => n + r.qty, 0);
  return (
    <State.Provider
      value={{
        t,
        l,
        cart,
        fav,
        modal,
        destination,
        setDestination,
        update: (r, n) => setCart((a) => change(a, r, n)),
        toggle: (id) =>
          setFav((a) =>
            a.includes(id) ? a.filter((x) => x !== id) : [...a, id],
          ),
      }}
    >
      {welcome.show && <Welcome lang={l} skip={welcome.skip} />}
      {trip && <Curtain lang={l} trip={trip} />}
      <div className="siteSurface" inert={welcome.show || !!trip}>
        <div className={page === "home" ? "masthead overPhoto" : "masthead"}>
          <div className="ribbon">
            <button onClick={() => modal("chat")}>
              <WA /> WhatsApp
            </button>
            <span>{t("story")}</span>
            <button onClick={() => modal("guide")}>
              <Ruler />
              {t("guide")}
            </button>
          </div>
          <header
            onClick={(e) => {
              const link = (e.target as Element).closest("a");
              if (link?.hash === location.hash && !e.defaultPrevented)
                window.scrollTo({
                  top: 0,
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "auto"
                    : "smooth",
                });
            }}
          >
            {nav(true)}
            <div className="mobile">
              <button aria-label="Menu" onClick={() => setMenu(true)}>
                <Menu />
              </button>
              <a
                href="#search"
                aria-label={t("search")}
                onClick={(e) => {
                  e.preventDefault();
                  modal("search");
                }}
              >
                <Search />
              </a>
            </div>
            <Logo />
            <div className="tools">
              {languages}
              <a
                href="#search"
                aria-label={t("search")}
                onClick={(e) => {
                  e.preventDefault();
                  modal("search");
                }}
              >
                <Search />
              </a>
              <a href="#favorites" aria-label={t("favorites")}>
                <Heart fill={fav.length ? "currentColor" : "none"} />
              </a>
              <a
                href="#cart"
                aria-label={t("cart")}
                onClick={(e) => {
                  if (page !== "cart") {
                    e.preventDefault();
                    modal("cart");
                  }
                }}
              >
                <ShoppingBag />
                {count > 0 && <sup key={count}>{count}</sup>}
              </a>
            </div>
          </header>
        </div>
        {menu && (
          <Dialog kind="drawer menu" label="Menu" close={() => setMenu(false)}>
            <Logo />
            {nav()}
            <button
              className="menuChat"
              onClick={() => {
                setMenu(false);
                modal("chat");
              }}
            >
              <WA /> WhatsApp
            </button>
            {languages}
          </Dialog>
        )}
        <main key={path}>
          {page === "home" ? (
            <Home />
          ) : page === "shop" || page === "search" || page === "favorites" ? (
            <Catalog
              page={page}
              cat={["0", "1", "2"].includes(slug) ? slug : ""}
            />
          ) : page === "product" && p ? (
            <Detail p={p} />
          ) : page === "cart" ? (
            <Cart />
          ) : page === "about" ? (
            <>
              <Brand full />
              <Social />
            </>
          ) : page === "contact" ? (
            <Contact />
          ) : (
            <section className="section">
              <h1>{t("notfound")}</h1>
              <CTA />
            </section>
          )}
        </main>
        <footer>
          <div className="footBrand">
            <Logo inverse />
            <p>{t("story")}</p>
          </div>
          <div>
            <b>{t("collections")}</b>
            {categories.map((k, i) => (
              <a key={k} href={"#shop/" + i}>
                {t(k)}
              </a>
            ))}
            <a href="#shop">{t("shop")}</a>
          </div>
          <div>
            <b>{t("help")}</b>
            {info.map((k) => (
              <button key={k} onClick={() => modal(k)}>
                {t(k)}
              </button>
            ))}
            <a href="#contact">{t("contact")}</a>
          </div>
          <div className="footSocial">
            <b>Khout Blouse</b>
            <a href="#about">{t("about")}</a>
            <button onClick={() => modal("chat")}>
              WhatsApp <ArrowUpRight />
            </button>
            {instagram && (
              <a href={instagram} target="_blank" rel="noreferrer">
                Instagram <ArrowUpRight />
              </a>
            )}
            {languages}
          </div>
          <div className="footBase">
            <span>© {new Date().getFullYear()} Khout Blouse</span>
            <button onClick={() => modal("privacy")}>{t("privacy")}</button>
            <button onClick={() => modal("legal")}>{t("legal")}</button>
            <button
              className="toTop"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                })
              }
            >
              {l === "fr" ? "Haut de page" : "Back to top"} <ArrowUp />
            </button>
          </div>
        </footer>
        {page !== "cart" && (
          <>
            <FloatingContact ig key={"ig-" + path} />
            <FloatingContact key={"wa-" + path} />
          </>
        )}
        {dialog && (
          <Dialog
            key={dialog}
            label={t(dialog)}
            kind={
              dialog === "added" || dialog === "cart" ? "drawer bag" : dialog
            }
            close={() => modal("")}
          >
            {dialog === "added" || dialog === "cart" ? (
              <Cart drawer added={dialog === "added"} />
            ) : dialog === "search" ? (
              <Catalog page="search" cat="" />
            ) : dialog === "collections" ? (
              <Collections />
            ) : dialog === "instagram" ? (
              <InstagramGallery />
            ) : dialog === "chat" ? (
              <Chat />
            ) : (
              <Info id={dialog} />
            )}
          </Dialog>
        )}
      </div>
    </State.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
