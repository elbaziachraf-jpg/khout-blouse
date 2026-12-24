import { demoReviews } from "./demo";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  ArrowRight,
} from "lucide-react";
import { shop, instagram } from "./config";
import { shipping } from "./cart";
import { WA, useStore, Dialog } from "./ui";
import { contactUrl } from "./whatsapp";
import type { Key } from "./i18n";

function Feedback() {
  const { t } = useStore();
  const [body, write] = useState("");
  const link = body.trim()
    ? contactUrl(t("reviewRequest") + "\n" + body.trim())
    : undefined;
  return (
    <div className="feedback">
      <label htmlFor="reviewText">{t("yourReview")}</label>
      <textarea
        id="reviewText"
        rows={5}
        maxLength={800}
        value={body}
        onChange={(e) => write(e.target.value)}
        placeholder={t("feedbackHint")}
      />
      <small>{t("reviewPrivate")}</small>
      {link ? (
        <a className="btn" href={link} target="_blank" rel="noreferrer">
          <WA />
          {t("open")}
          <ArrowUpRight />
        </a>
      ) : (
        <button className="btn" disabled>
          <WA />
          {t("open")}
        </button>
      )}
    </div>
  );
}
export function Chat({ product = "" }: { product?: string }) {
  const { t } = useStore();
  const options: Key[] = [
    "fit",
    "availability",
    "delivery",
    "tracking",
    "review",
  ];
  const [choice, set] = useState(product ? 1 : 0);
  const requests: Key[] = [
    "fitRequest",
    "stockRequest",
    "shippingRequest",
    "trackingRequest",
    "reviewRequest",
  ];
  const msg = t(requests[choice]) + (product ? "\n" + product : "");
  const href = contactUrl(msg);
  return (
    <div className="conversation">
      <WA />
      <h2>{t("assist")}</h2>
      <div className="topics">
        {options.map((o, i) => (
          <button key={o} aria-pressed={choice === i} onClick={() => set(i)}>
            {t(o)}
          </button>
        ))}
      </div>
      {options[choice] === "review" ? (
        <Feedback />
      ) : (
        <>
          <p key={msg} aria-live="polite">
            {msg}
          </p>
          {href ? (
            <a className="btn" href={href} target="_blank" rel="noreferrer">
              {t("open")} <ArrowUpRight />
            </a>
          ) : (
            <small>{t("chatDemo")}</small>
          )}
        </>
      )}
    </div>
  );
}
type Answer = [
  question: Key,
  answer: string,
  action?: "guide" | "shop" | "cart" | "delivery" | "chat",
];
export function FAQ() {
  const { t, l, modal } = useStore();
  const [topic, setTopic] = useState(0);
  const [active, setActive] = useState<Key | null>(null);
  const sections: { title: Key; items: Answer[] }[] = [
    {
      title: "chooseCoat",
      items: [
        ["howSize", t("sizeAdvice"), "guide"],
        ["betweenSizes", t("betweenAdvice"), "chat"],
        ["howStock", t("stockAnswer"), "shop"],
        ["care", t("careAdvice")],
      ],
    },
    {
      title: "myOrder",
      items: [
        ["howOrder", t("orderAnswer"), "shop"],
        ["account", t("accountAnswer")],
        ["howEdit", t("editAnswer"), "cart"],
        ["payment", t("paymentAnswer"), "chat"],
      ],
    },
    {
      title: "delivery",
      items: [
        [
          "howShipping",
          shipping !== null
            ? (shop.zone ? shop.zone[l] + " · " : "") + shipping + " MAD"
            : Object.keys(shop.cityRates).length
              ? t("checkCity")
              : t("pendingShipping"),
          "delivery",
        ],
        ["howPoint", t("pointAnswer"), "delivery"],
        ["noLocation", t("noLocationAnswer")],
        ["howTrack", t("trackAnswer"), "chat"],
        ["howReturn", shop.returns?.[l] || t("pendingReturn"), "chat"],
      ],
    },
  ];
  return (
    <section className="faq">
      <div className="faqIntro">
        <div className="faqMark" aria-hidden="true">
          <i />
        </div>
        <h2>{t("faq")}</h2>
      </div>
      <div className="faqBody">
        <div className="faqTopics" role="group" aria-label={t("faq")}>
          <span
            aria-hidden="true"
            style={{ transform: "translateX(" + topic * 100 + "%)" }}
          />
          {sections.map(({ title }, index) => (
            <button
              key={title}
              aria-pressed={topic === index}
              onClick={() => {
                if (topic !== index) {
                  setTopic(index);
                  setActive(null);
                }
              }}
            >
              {t(title)}
            </button>
          ))}
        </div>
        <div key={topic} className="faqList">
          {sections[topic].items.map(([q, a, action]) => (
            <div className="faqrow" key={q}>
              <button
                aria-expanded={q === active}
                aria-controls={q}
                onClick={() => setActive(active === q ? null : q)}
              >
                {t(q)}
                <Plus />
              </button>
              <div id={q} inert={active !== q}>
                <div>
                  <p>{a}</p>
                  {action &&
                    (action === "cart" || action === "shop" ? (
                      <a href={"#" + action} className="link">
                        {t(action === "cart" ? "view" : "shop")} <ArrowRight />
                      </a>
                    ) : (
                      <button className="link" onClick={() => modal(action)}>
                        {t(action === "delivery" ? "mapTitle" : action)}
                        <ArrowRight />
                      </button>
                    ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="faqContact">
        <p>{t("stillQuestion")}</p>
        <button className="btn" onClick={() => modal("chat")}>
          <WA />
          {t("askWhatsApp")}
        </button>
      </div>
    </section>
  );
}
export function InstagramGallery() {
  const { t, l } = useStore();
  const [photo, setPhoto] = useState(-1);
  const gallery = shop.live
    ? shop.gallery
    : ["detail0", "coat1", "cat2", "coat2", "detail1", "coat0"].map((s, i) => ({
        src: s === "cat2" ? "/demo/cat2.webp" : "/demo/pocket-" + s + ".jpg",
        alt: {
          fr: i === 2 ? "Calot médical" : "Blouse médicale",
          en: i === 2 ? "Surgical cap" : "Lab coat",
        },
      }));
  function step(n: number) {
    setPhoto((i) => (gallery.length + i + n) % gallery.length);
  }
  return (
    <>
      <div className="eyebrow">Instagram</div>
      <h2>{t("universe")}</h2>
      <div className="gallery">
        {gallery.map(({ src, alt }, i) => (
          <button key={src} onClick={() => setPhoto(i)}>
            <img loading="lazy" src={src} alt={alt[l] + " " + (i + 1)} />
            <Plus />
          </button>
        ))}
      </div>
      {!shop.live && <small>{t("galleryDemo")}</small>}
      {instagram && (
        <a href={instagram} className="link" target="_blank" rel="noreferrer">
          @{shop.instagram} <ArrowUpRight />
        </a>
      )}
      {photo >= 0 && (
        <Dialog
          kind="lightbox"
          onKeyDown={(e) => {
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              step(e.key === "ArrowRight" ? 1 : -1);
            }
          }}
          label={t("universe")}
          close={() => setPhoto(-1)}
        >
          <div>
            <img
              key={photo}
              src={gallery[photo].src}
              alt={gallery[photo].alt[l]}
            />
            <div className="row">
              <button aria-label={t("previous")} onClick={() => step(-1)}>
                <ChevronLeft />
              </button>
              <span aria-live="polite">
                {photo + 1} / {gallery.length}
              </span>
              <button aria-label={t("next")} onClick={() => step(1)}>
                <ChevronRight />
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}

function Reviews() {
  const { l, t } = useStore();
  const reviews = shop.live ? shop.reviews : demoReviews;
  const [index, setIndex] = useState(0);
  const start = useRef<number | null>(null);
  const current = reviews[index];
  function step(n: number) {
    setIndex((i) => (i + reviews.length + n) % reviews.length);
  }
  if (!current) return null;
  return (
    <div
      className="testimonials"
      onTouchStart={(e) => {
        start.current = e.touches.length === 1 ? e.touches[0].clientX : null;
      }}
      onTouchEnd={(e) => {
        if (start.current === null) return;
        const delta = e.changedTouches[0].clientX - start.current;
        if (Math.abs(delta) > 55) step(delta < 0 ? 1 : -1);
        start.current = null;
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <div className="quotation" aria-live="polite" aria-atomic="true">
        {reviews.map(({ quote, author }, i) => (
          <blockquote key={i} aria-hidden={index !== i}>
            {quote[l]}
            <cite>{author}</cite>
          </blockquote>
        ))}
      </div>
      {reviews.length > 1 && (
        <div className="reviewNav">
          <button aria-label={t("previousReview")} onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          <span>{String(index + 1).padStart(2, "0")}</span>
          <div aria-hidden="true" className="track">
            <i
              style={{
                width: 100 / reviews.length + "%",
                transform: "translateX(" + index * 100 + "%)",
              }}
            />
          </div>
          <span>{String(reviews.length).padStart(2, "0")}</span>
          <button aria-label={t("nextReview")} onClick={() => step(1)}>
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}

export function Social() {
  const { t } = useStore();
  const [review, setReview] = useState(false);
  return (
    <>
      <section className="community section">
        <div className="wrap">
          <InstagramGallery />
        </div>
      </section>
      <section className="voices">
        <div className="eyebrow">
          {shop.live ? t("reviews") : t("mockReviews")}
        </div>
        <h2>{t("experience")}</h2>
        <Reviews />
        <button className="link" onClick={() => setReview(true)}>
          {t("review")} <ArrowRight />
        </button>
        {review && (
          <Dialog label={t("review")} close={() => setReview(false)}>
            <h2>{t("review")}</h2>
            <Feedback />
          </Dialog>
        )}
      </section>
      <FAQ />
    </>
  );
}
