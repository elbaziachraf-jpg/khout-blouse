import { Chat } from "./community";
import { useState } from "react";
import { Heart, Search, ZoomIn, ChevronLeft } from "lucide-react";
import { shop, type Product } from "./config";
import { products, price, same } from "./cart";
import type { Key } from "./i18n";
import { useStore, CTA, Counter, Dialog, WA, categories } from "./ui";
function Fav({ id }: { id: string }) {
  const { fav, toggle, t } = useStore();
  return (
    <button
      className="heart"
      aria-label={t("favorites")}
      aria-pressed={fav.includes(id)}
      onClick={() => toggle(id)}
    >
      <Heart fill={fav.includes(id) ? "currentColor" : "none"} />
    </button>
  );
}
function Price({ p }: { p: Product }) {
  return (
    <span>
      {price(p) !== p.price && <del>{p.price} MAD </del>} {price(p)} MAD
    </span>
  );
}
export function Grid({ list }: { list: Product[] }) {
  const { l, t } = useStore();
  const [quick, setQuick] = useState<Product | null>(null);
  return (
    <div className="grid">
      {list.map((p) => {
        const sizes = [
          ...new Set(
            p.variants.flatMap((v) =>
              Object.keys(v.stock).filter((s) => v.stock[s] > 0),
            ),
          ),
        ];
        return (
          <article key={p.id}>
            <a href={"#product/" + p.id}>
              <div className="frame">
                <img
                  loading="lazy"
                  src={p.variants[0].photos[0]}
                  alt={p.name[l]}
                />
                {p.variants[0].photos[1] && (
                  <img
                    className="alternate"
                    alt=""
                    loading="lazy"
                    src={p.variants[0].photos[1]}
                  />
                )}
              </div>
              <h3>{p.name[l]}</h3>
              <Price p={p} />
              <small>{sizes.length ? sizes.join(" · ") : t("out")}</small>
              <small>{p.variants.map((v) => v.color[l]).join(" / ")}</small>
            </a>
            <Fav id={p.id} />
            {sizes.length > 0 && (
              <button className="quick" onClick={() => setQuick(p)}>
                {t("quick")}
              </button>
            )}
          </article>
        );
      })}
      {quick && (
        <Dialog
          kind="quickview"
          label={t("quick")}
          close={() => setQuick(null)}
        >
          <Detail p={quick} done={() => setQuick(null)} />
        </Dialog>
      )}
    </div>
  );
}
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
export function Catalog({ page, cat }: { page: Key; cat: string }) {
  const { l, t, fav } = useStore();
  const [q, setQ] = useState(""),
    [size, setSize] = useState(""),
    [color, setColor] = useState(""),
    [gender, setGender] = useState(""),
    [category, setCat] = useState(cat || "");
  const forGender = (gender: string) =>
    products.filter(
      (p) =>
        (!gender || !p.gender || p.gender === gender) &&
        (!category || String(p.category) === category),
    );
  const availableProducts = forGender(gender);
  const variants = availableProducts.flatMap((p) => p.variants);
  const matches = availableProducts.filter(
    (p) =>
      (page !== "favorites" || fav.includes(p.id)) &&
      p.variants.some(
        (v) =>
          (!color || v.hex === color) &&
          (!size || v.stock[size] > 0) &&
          norm(
            [
              p.name[l],
              t(categories[p.category]),
              v.color[l],
              p.description[l],
            ].join(" "),
          ).includes(norm(q)),
      ),
  );
  function select(
    k: Key,
    value: string,
    set: (v: string) => void,
    options: [string, string][],
  ) {
    return (
      <select
        aria-label={t(k)}
        value={value}
        onChange={(e) => set(e.target.value)}
      >
        <option value="">{t(k)}</option>
        {options.map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    );
  }
  const emptyFav = page === "favorites" && !fav.length;
  return (
    <section
      className={page === "shop" ? "wrap section shopPage" : "wrap section"}
    >
      <h1>{t(page)}</h1>

      {emptyFav ? (
        <>
          <p>{t("nofav")}</p>
          <CTA />
        </>
      ) : (
        <>
          <label className="query">
            <Search />
            <input
              type="search"
              autoFocus={page === "search"}
              value={q}
              placeholder={t("find")}
              aria-label={t("find")}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <div className="filters">
            {select(
              "category",
              category,
              (next) => {
                setCat(next);
                setColor("");
                setSize("");
              },
              categories.map((c, i) => [
                String(i),
                t(c) + (shop.active[i] ? "" : " · " + t("soon")),
              ]),
            )}
            {select(
              "size",
              size,
              setSize,
              [...new Set(variants.flatMap((v) => Object.keys(v.stock)))].map(
                (s) => [s, s],
              ),
            )}
            {select("color", color, setColor, [
              ...new Map(variants.map((v) => [v.hex, v.color[l]])),
            ])}
            {select(
              "gender",
              gender,
              (next) => {
                const options = forGender(next).flatMap((p) => p.variants);
                if (!options.some((v) => v.hex === color)) setColor("");
                if (!options.some((v) => size in v.stock)) setSize("");
                setGender(next);
              },
              [
                ["men", t("men")],
                ["women", t("women")],
              ],
            )}
            <button
              className="link"
              onClick={() => {
                setGender("");
                setCat("");
                setQ("");
                setSize("");
                setColor("");
              }}
            >
              {t("reset")}
            </button>
          </div>
          {matches.length ? (
            <Grid list={matches} />
          ) : (
            <p role="status">
              {category && !shop.active[+category] ? t("soon") : t("empty")}
            </p>
          )}
        </>
      )}
    </section>
  );
}
export function Detail({ p, done }: { p: Product; done?: () => void }) {
  const [ask, setAsk] = useState(false);
  const { l, t, modal, cart, update } = useStore();
  const [idx, color] = useState(0),
    [size, pick] = useState(""),
    [qty, count] = useState(1),
    [photo, show] = useState(0),
    [zoom, enlarge] = useState(false);
  const v = p.variants[idx],
    line = { id: p.id, size, hex: v.hex, qty };
  const left =
    (v.stock[size] || 0) - (cart.find((r) => same(r, line))?.qty || 0);
  const available = Object.values(v.stock).some((n) => n > 0);
  return (
    <section className="wrap product">
      <a className="link" href="#shop">
        <ChevronLeft />
        {t("back")}
      </a>
      <div className="detail">
        <div>
          <button
            className="big"
            aria-label={t("zoom")}
            onClick={() => enlarge(true)}
          >
            {p.category === 1 && photo === 0 ? (
              <span className="scrubPhotos">
                {p.variants.map((variant, i) => (
                  <img
                    key={variant.hex}
                    src={variant.photos[0]}
                    aria-hidden={i !== idx}
                    alt={p.name[l] + " · " + variant.color[l]}
                  />
                ))}
              </span>
            ) : (
              <img key={photo} src={v.photos[photo]} alt={p.name[l]} />
            )}
            <ZoomIn />
          </button>
          <div className="thumbs">
            {v.photos.map((s, i) => (
              <button
                key={s}
                aria-pressed={i === photo}
                onClick={() => show(i)}
              >
                <img src={s} alt={p.name[l] + " " + (i + 1)} />
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="row">
            <h1>{p.name[l]}</h1>
            <Fav id={p.id} />
          </div>
          <Price p={p} />
          <p>{p.description[l]}</p>

          <p>
            {t("color")} · {v.color[l]}
          </p>
          <div className="options">
            {p.variants.map((a, i) => (
              <button
                key={a.hex}
                aria-label={a.color[l]}
                aria-pressed={idx === i}
                style={{ background: a.hex }}
                onClick={() => {
                  color(i);
                  pick("");
                  count(1);
                  show(0);
                }}
              />
            ))}
          </div>
          {!shop.live && p.category !== 1 && idx > 0 && (
            <small>{t(p.category === 0 ? "example" : "colorHint")}</small>
          )}
          <div className="row">
            <p>{t("size")}</p>
            {p.category !== 2 && (
              <button className="link" onClick={() => modal("guide")}>
                {t("guide")}
              </button>
            )}
          </div>
          <div className="options">
            {Object.entries(v.stock).map(([s, n]) => (
              <button
                key={s}
                disabled={!n}
                aria-pressed={size === s}
                onClick={() => {
                  pick(s);
                  count(1);
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <p>
            {!available ? t("out") : size && !left ? t("full") : t("stock")}
          </p>
          <div className="buy">
            <Counter value={qty} max={left} set={count} />
            <button
              className="btn"
              disabled={!left}
              onClick={() => {
                update(line, qty);
                count(1);
                done?.();
                modal("added");
              }}
            >
              {!available ? t("out") : size ? t("add") : t("choose")}
            </button>
          </div>
          <button className="link question" onClick={() => setAsk(true)}>
            <WA />
            {t("ask")}
          </button>
        </div>
      </div>
      {ask && (
        <Dialog label={t("ask")} close={() => setAsk(false)}>
          <Chat
            product={[p.name[l], v.color[l], size].filter(Boolean).join(" · ")}
          />
        </Dialog>
      )}
      {zoom && (
        <Dialog label={t("zoom")} close={() => enlarge(false)}>
          <img className="zoom" src={v.photos[photo]} alt={p.name[l]} />
        </Dialog>
      )}
      {!done && (
        <section className="section">
          <h2>{t("related")}</h2>
          <Grid list={products.filter((a) => a.id !== p.id).slice(0, 4)} />
        </section>
      )}
    </section>
  );
}
