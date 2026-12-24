import { lazy, Suspense, useId, useState, useRef, useEffect } from "react";
import { LocateFixed, MapPin, Maximize2 } from "lucide-react";
import { cities, deliveryFor, type City } from "./delivery";

import { Dialog, useStore } from "./ui";
import type { Key } from "./i18n";
import "./delivery.css";
const CityMap = lazy(() => import("./CityMap"));

function nearby(lat: number, lng: number) {
  let closest: City | undefined,
    distance = 35;
  for (const c of cities) {
    const km =
      111.2 *
      Math.hypot(c.lat - lat, (c.lng - lng) * Math.cos((lat * Math.PI) / 180));
    if (km < distance) {
      distance = km;
      closest = c;
    }
  }
  return closest;
}
export function Delivery({
  checkout = false,
  invalid = false,
  clearError,
}: {
  checkout?: boolean;
  invalid?: boolean;
  clearError?: () => void;
}) {
  const {
    t,
    l,
    destination: { city },
    setDestination,
  } = useStore();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Key | null>(null);
  const [gps, refresh] = useState(0);
  const request = useRef(0);
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  const { zone, fee, eta } = deliveryFor(city);
  function choose(name: string) {
    if (invalid) clearError?.();
    request.current++;
    setStatus(null);

    setDestination((prev) =>
      prev.city === name ? prev : { city: name, point: null, confirmed: false },
    );
  }
  function locate() {
    const token = ++request.current;

    const fail = () => {
      if (token === request.current) setStatus("geoError");
    };
    if (!navigator.geolocation) return fail();
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (token !== request.current) return;
        const c = nearby(coords.latitude, coords.longitude);
        const { latitude, longitude } = coords;
        if (latitude < 17 || latitude > 40 || longitude < -24 || longitude > 5)
          return fail();
        setDestination({
          city: c?.name ?? "",
          point: [latitude, longitude],
          confirmed: false,
        });
        if (invalid) clearError?.();
        refresh((n) => n + 1);

        setStatus(c ? null : "noMatch");
      },
      fail,
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }
  const map = (
    <Suspense fallback={<div className="mapCanvas" aria-busy="true" />}>
      <CityMap key={gps} choose={choose} onConfirm={() => setOpen(false)} />
    </Suspense>
  );
  return (
    <section className="deliveryBox">
      <div className="deliveryFields">
        <div className="cityTitle">
          <MapPin />
          <label htmlFor={id}>{t("city")}</label>
        </div>
        <input
          id={id}
          list={id + "-list"}
          value={city}
          onChange={(e) => choose(e.target.value)}
          placeholder={t("cityHint")}
          name="city"
          aria-invalid={invalid}
          autoComplete="address-level2"
          form={checkout ? "order" : undefined}
          maxLength={150}
          required={checkout}
        />
        <datalist id={id + "-list"}>
          {cities.map((c) => (
            <option key={c.name} value={c.name} />
          ))}
        </datalist>
        <div className={checkout ? "locationActions" : undefined}>
          {checkout && (
            <button
              className="openMap"
              type="button"
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
            >
              <Maximize2 />
              {t("pickOnMap")}
            </button>
          )}
          <button
            className="locate"
            type="button"
            onClick={locate}
            disabled={status === "locating"}
          >
            <LocateFixed />
            {t("locate")}
          </button>
        </div>
        <div aria-live="polite">{status && <p>{t(status)}</p>}</div>
      </div>
      {!checkout ? (
        map
      ) : (
        <div className="cartMap">
          {open ? (
            <div
              className="mapSpacer"
              aria-hidden="true"
              style={{ visibility: "hidden" }}
            />
          ) : (
            map
          )}
        </div>
      )}
      {checkout && open && (
        <Dialog
          kind="deliveryMap"
          label={t("dropPoint")}
          close={() => setOpen(false)}
        >
          <h2>{city || t("dropPoint")}</h2>
          <div className="deliveryBox">{map}</div>
        </Dialog>
      )}
      {!checkout && (
        <div className="deliveryTerms">
          <p className="row">
            {t("zone")} <span>{zone?.[l] ?? t("pending")}</span>
          </p>
          <p className="row">
            {t("fee")} <span>{fee === null ? t("pending") : fee + " MAD"}</span>
          </p>
        </div>
      )}
      {eta && (
        <p className="row">
          {t("eta")} <span>{eta[l]}</span>
        </p>
      )}
    </section>
  );
}
