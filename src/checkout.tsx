import { Delivery } from "./DeliveryPicker";
import { deliveryFor } from "./delivery";
import { useState } from "react";
import { Trash2 } from "lucide-react";

import { resolve, price } from "./cart";
import { message, url } from "./whatsapp";
import { useStore, CTA, Counter, Dialog, WA } from "./ui";
export function Cart({ drawer = false, added = false } = {}) {
  const { cart, update, t, l, destination } = useStore();
  const rows = cart.flatMap(resolve),
    sum = rows.reduce((a, b) => a + b.total, 0);
  const [fields, setFields] = useState<string[] | null>(null),
    [error, setError] = useState("");
  const { city, point, confirmed } = destination;
  const [needsPin, askToConfirm] = useState(false);
  const { fee: shipping } = deliveryFor(city);
  const keys = ["name", "tel", "city", "address"] as const;
  const text = fields ? message(l, rows, fields, confirmed ? point : null) : "";
  return (
    <section className={drawer ? "wrap section" : "wrap section cartSection"}>
      <h1>{t("cart")}</h1>
      {added && rows.length > 0 && (
        <p role="status" className="confirmation">
          ✓ {t("added")}
        </p>
      )}

      {!rows.length ? (
        <>
          <p>{t("bagEmpty")}</p>
          <CTA />
        </>
      ) : (
        <div className={drawer ? "checkout" : "checkout cartPage"}>
          <div>
            {!drawer && (
              <h2 className="cartHeading">
                <span>01</span>
                {t("cartItems")}
              </h2>
            )}
            {rows.map(({ p, v, max, total, id, qty, size, hex }) => {
              const line = { id, qty, size, hex };
              return (
                <article className="item" key={id + hex + size}>
                  <img src={v.photos[0]} alt="" />
                  <div>
                    <a href={"#product/" + id}>{p.name[l]}</a>
                    <small>
                      <i className="cartColor" style={{ background: hex }} />{" "}
                      {size} · {v.color[l]} · {price(p)} MAD
                    </small>
                    <Counter
                      value={qty}
                      max={max}
                      set={(n) => update(line, n - qty)}
                    />
                  </div>
                  <div>
                    {total} MAD
                    <button
                      aria-label={t("remove")}
                      onClick={() => update(line, -qty)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </article>
              );
            })}
            {!drawer && (
              <>
                <h2 className="cartHeading shippingHeading">
                  <span>02</span>
                  {t("delivery")}
                </h2>
                <Delivery
                  checkout
                  invalid={error === "city"}
                  clearError={() => setError("")}
                />
              </>
            )}
          </div>
          {drawer ? (
            <div className="bagfoot">
              <div className="row">
                {t("subtotal")}
                <b>{sum} MAD</b>
              </div>
              <a className="btn" href="#cart">
                {t("view")}
              </a>
              <button
                className="link"
                onClick={(e) =>
                  e.currentTarget
                    .closest("dialog")
                    ?.querySelector<HTMLButtonElement>(".close")
                    ?.click()
                }
              >
                {t("continue")}
              </button>
            </div>
          ) : (
            <div className="summary">
              <h2 className="cartHeading">
                <span>03</span>
                {t("cartContact")}
              </h2>{" "}
              <form
                id="order"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (point && !confirmed) {
                    askToConfirm(true);
                    document
                      .querySelector<HTMLButtonElement>(
                        ".checkout .openMap",
                      )
                      ?.click();
                    return;
                  }
                  askToConfirm(false);
                  const data = new FormData(e.currentTarget);
                  const values = keys.map((k) =>
                    String(data.get(k) ?? "").trim(),
                  );
                  const invalid = keys.findIndex(
                    (k, i) =>
                      (k !== "address" && !values[i]) ||
                      (k === "tel" &&
                        (!/^\+?[\d ()-]+$/.test(values[i]) ||
                          !/^\d{8,15}$/.test(values[i].replace(/\D/g, "")))),
                  );
                  if (invalid >= 0) {
                    const key = keys[invalid];
                    setError(key);
                    const input = e.currentTarget.elements.namedItem(
                      key,
                    ) as HTMLInputElement;
                    input.focus({ preventScroll: true });
                    input.scrollIntoView({ block: "center" });
                    return;
                  }
                  setError("");
                  setFields(values);
                }}
              >
                {keys.map((k, i) =>
                  k === "city" ? null : (
                    <label key={k}>
                      {t(k === "address" ? "optionalAddress" : k)}
                      <input
                        name={k}
                        aria-invalid={error === k}
                        onChange={() => {
                          if (error === k) setError("");
                        }}
                        required={k !== "address"}
                        maxLength={150}
                        type={i === 1 ? "tel" : "text"}
                        autoComplete={
                          ["name", "tel", "address-level2", "street-address"][i]
                        }
                      />
                    </label>
                  ),
                )}
                <div className="cartTotals">
                  <h3>{t("cartSummary")}</h3>{" "}
                  <div className="row">
                    {t("subtotal")}
                    <b>{sum} MAD</b>
                  </div>
                  <p className="row">
                    {t("fee")}
                    <span>
                      {shipping === null ? t("pending") : shipping + " MAD"}
                    </span>
                  </p>
                  <div className="row">
                    {shipping === null ? t("known") : "Total"}
                    <b>{sum + (shipping ?? 0)} MAD</b>
                  </div>
                </div>
                {needsPin && point && !confirmed && (
                  <p role="alert">{t("finishPin")}</p>
                )}
                {error && (
                  <p role="alert">
                    {error === "tel"
                      ? t("invalid")
                      : t("missingField") +
                        " " +
                        t(keys.find((k) => k === error)!)}
                  </p>
                )}

                <button type="submit" className="btn">
                  <WA />
                  {t("order")}
                </button>
              </form>
            </div>
          )}
          {fields && (
            <Dialog label={t("preview")} close={() => setFields(null)}>
              <h2>{t("preview")}</h2>

              <pre>{text}</pre>
              {url(text) ? (
                <a
                  className="btn"
                  target="_blank"
                  rel="noreferrer"
                  href={url(text)}
                >
                  {t("open")}
                </a>
              ) : (
                <p>{t("chatDemo")}</p>
              )}
            </Dialog>
          )}
        </div>
      )}
    </section>
  );
}
