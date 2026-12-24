import { Notices } from "./Notices";
import { Delivery } from "./DeliveryPicker";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { shop, instagram } from "./config";
import { products, photos } from "./cart";
import { demoSizes } from "./demo";
import { Social, FAQ } from "./community";
export { Social };
import type { Key } from "./i18n";
import { Grid } from "./catalog";
import { categories, CTA, WA, useStore } from "./ui";
export function Home() {
  const { t } = useStore();
  return (
    <>
      <section className="bondHero">
        <img src="/fraternite.jpg" alt="" fetchPriority="high" />
        <div className="bondCopy">
          <small>{t("label")}</small>
          <h1>{t("first")} <em>{t("second")}.</em></h1>
          <a className="btn" href="#shop">{t("discover")} <ArrowRight /></a>
        </div>
      </section>
      <section className="wrap collections">
        <h2>
          <span>{t("collections")}</span>
        </h2>
        <div className="trio">
          {categories.map((c, i) => {
            const inner = (
              <>
                <img src={photos.categories[i]} alt="" />
                <div>
                  {t(c)}
                  {shop.active[i] ? (
                    <ArrowUpRight />
                  ) : (
                    <small>{t("soon")}</small>
                  )}
                </div>
              </>
            );
            return shop.active[i] ? (
              <a key={c} href={"#shop/" + i}>
                {inner}
              </a>
            ) : (
              <article key={c}>{inner}</article>
            );
          })}
        </div>
      </section>
      <section className="wrap section homeSelection">
        <h2>{t("selection")}</h2>

        <Grid list={products.slice(0, 4)} />
        <a className="link" href="#shop">
          {t("all")} <ArrowRight />
        </a>
      </section>
      <Brand />
      <Social />
    </>
  );
}
export function Brand({ full = false }) {
  const { t } = useStore();
  const Title = full ? "h1" : "h2";
  return (
    <section className="brand">
      <img loading="lazy" src={photos.categories[0]} alt={t("coats")} />
      <div>
        <div className="eyebrow">Khout Blouse</div>
        <Title>{t("story")}</Title>
        <p>{t("intro")}</p>
        {full ? (
          <>
            <p>{t("brand")}</p>
            <CTA />
          </>
        ) : (
          <a className="link" href="#about">
            {t("about")} <ArrowRight />
          </a>
        )}
      </div>
    </section>
  );
}
export function Contact() {
  const { t, modal } = useStore();
  return (
    <>
      <section className="brand contact">
        <img src={photos.mobile} alt={t("coats")} />
        <div>
          <div className="eyebrow">Khout Blouse</div>
          <h1>{t("contact")}</h1>
          <button className="btn" onClick={() => modal("chat")}>
            <WA />
            WhatsApp
          </button>
          {instagram ? (
            <p>
              <a className="link" href={instagram}>
                @{shop.instagram}
              </a>
            </p>
          ) : (
            <p>Instagram · {t("pending")}</p>
          )}
        </div>
      </section>
      <FAQ />
    </>
  );
}
export function Info({ id }: { id: Key }) {
  const { t, l } = useStore();
  const sizes = shop.live ? shop.measurements : demoSizes;
  return (
    <>
      <h2>{t(id)}</h2>
      {id === "guide" ? (
        <>
          <p>{t("measure")}</p>
          {!shop.live && <p>{t("sample")}</p>}
          {sizes.length ? (
            <table>
              <thead>
                <tr>
                  <th>{t("size")}</th>
                  <th>{t("bust")}</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map(([s, m]) => (
                  <tr key={s}>
                    <td>{s}</td>
                    <td>{m}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            t("pending")
          )}
        </>
      ) : id === "delivery" ? (
        <Delivery />
      ) : id === "privacy" || id === "returns" || id === "legal" ? (
        shop[id]?.[l] ? (
          <p>{shop[id]?.[l]}</p>
        ) : id === "returns" ? (
          <p>{t("pending")}</p>
        ) : (
          <Notices privacy={id === "privacy"} />
        )
      ) : null}
    </>
  );
}
