import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Check, Trash2 } from "lucide-react";
import "leaflet/dist/leaflet.css";
import coast from "./coast.json";
import { cities, findCity } from "./delivery";
import { shop } from "./config";
import { useStore } from "./ui";

const streetZoom = 16;
const overview: L.LatLngBoundsExpression = [
  [29.65, -10.5],
  [36.2, -1.3],
];
export default function CityMap({
  choose,
  onConfirm,
}: {
  onConfirm?: () => void;
  choose: (s: string) => void;
}) {
  const {
    t,
    l,
    destination: { city, point, confirmed },
    setDestination,
  } = useStore();
  const focusPoint = useRef(point);
  focusPoint.current = point;
  const selected = findCity(city);
  const node = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const zoomTarget = useRef<L.LatLng | null>(null);
  const [error, setError] = useState(false);
  const [detailed, detail] = useState(!!selected || !!point);
  const [canPin, enablePin] = useState(false);
  const callback = useRef(choose);
  callback.current = choose;
  const changePoint = useRef(setDestination);
  function place(latlng: L.LatLng | null) {
    changePoint.current((prev) => ({
      ...prev,
      point: latlng ? [+latlng.lat.toFixed(6), +latlng.lng.toFixed(6)] : null,
      confirmed: false,
    }));
  }
  useEffect(() => {
    detail(!!selected || !!focusPoint.current);
    setError(false);
  }, [city]);
  useEffect(() => {
    const map = L.map(node.current!, {
      zoomControl: false,
      preferCanvas: true,
      touchZoom: true,
      scrollWheelZoom: true,
      wheelPxPerZoomLevel: 100,
      bounceAtZoomLimits: false,
      zoomSnap: 1,
      minZoom: 3,
      maxZoom: 19,
      attributionControl: false,
      maxBounds: [
        [17, -24],
        [40, 5],
      ],
      maxBoundsViscosity: 1,
      zoomAnimation: !matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    mapRef.current = map;
    // Safari on macOS reports trackpad pinches as gesture events.
    const container = map.getContainer();
    let startZoom = 0;
    let anchor: L.Point;
    function pinch(event: Event) {
      if (navigator.maxTouchPoints > 1) return;
      const gesture = event as MouseEvent & { scale: number };
      gesture.preventDefault();
      if (event.type === "gesturestart") {
        startZoom = map.getZoom();
        anchor = map.mouseEventToContainerPoint(gesture);
      } else if (anchor && gesture.scale > 0) {
        const zoom = Math.round(startZoom + Math.log2(gesture.scale) * 2);
        if (zoom !== map.getZoom())
          map.setZoomAround(anchor, zoom, { animate: false });
      }
    }
    container.addEventListener("gesturestart", pinch, { passive: false });
    container.addEventListener("gesturechange", pinch, { passive: false });
    L.control.attribution({ prefix: false }).addTo(map);
    L.control
      .zoom({
        position: "topright",
        zoomInTitle: t("zoomPlus"),
        zoomOutTitle: t("zoomMinus"),
      })
      .addTo(map);
    const resize = new ResizeObserver(() =>
      map.invalidateSize({ animate: false }),
    );
    resize.observe(node.current!);
    return () => {
      container.removeEventListener("gesturestart", pinch);
      container.removeEventListener("gesturechange", pinch);
      resize.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, [l]);
  useEffect(() => {
    const map = mapRef.current!;
    const layers = L.layerGroup().addTo(map);
    const markers = L.layerGroup().addTo(layers);
    const frame = () =>
      map.fitBounds(overview, { padding: [14, 15], animate: false });
    if (focusPoint.current)
      map.setView(focusPoint.current, detailed ? 18 : 7, { animate: false });
    else if (detailed && zoomTarget.current) {
      map.setView(zoomTarget.current, 8, { animate: false });
      zoomTarget.current = null;
    } else if (selected)
      map.setView([selected.lat, selected.lng], detailed ? streetZoom : 6, {
        animate: false,
      });
    else frame();
    if (detailed) {
      const tiles = L.tileLayer(shop.mapTiles, {
        maxZoom: 19,
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
      });
      // A missing individual tile should not close the street view.
      let loaded = false;
      tiles.on("tileload", () => {
        loaded = true;
      });
      tiles.on("load", () => {
        if (!loaded && map.hasLayer(tiles)) {
          setError(true);
          detail(false);
        }
      });
      tiles.addTo(layers);
    } else {
      L.polygon(coast as L.LatLngTuple[][][], {
        color: "#adc5bc",
        weight: 1.2,
        fillColor: "#f8f5ea",
        fillOpacity: 1,
        interactive: false,
        attribution:
          '<a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>',
      }).addTo(layers);
    }
    function draw() {
      markers.clearLayers();
      const zoom = map.getZoom();
      enablePin(detailed && zoom >= 14);
      if (!detailed && zoom >= 8 && !error) {
        zoomTarget.current = map.getCenter();
        detail(true);
        return;
      }
      if (detailed && zoom >= 11) return;
      for (const c of cities) {
        const active = c === selected;
        if (!active && !c.label && zoom < 7) continue;
        const marker = L.marker([c.lat, c.lng], {
          title: c.name,
          alt: c.name,
          zIndexOffset: active ? 500 : 0,
          icon: L.divIcon({
            className: "pin" + (active ? " selected" : ""),
            iconSize: [32, 32],
            html: "<span></span>",
          }),
        })
          .on("click", () => {
            if (active) {
              setError(false);
              detail(true);
              map.setView([c.lat, c.lng], streetZoom, { animate: false });
            } else callback.current(c.name);
          })
          .addTo(markers);
        marker.getElement()?.setAttribute("aria-label", c.name);
        const direction = active
          ? "top"
          : c.name === "Essaouira" && map.getSize().x < 370
            ? "bottom"
            : (c.label ?? "top");
        marker.bindTooltip(c.name, {
          permanent:
            active ||
            (!detailed && !!c.label && zoom >= 5 && (!selected || zoom < 7)),
          direction,
          offset:
            direction === "top" ? [0, -8] : [direction === "left" ? -4 : 4, 0],
          className: active ? "pinLabel activeCity" : "pinLabel",
        });
      }
    }
    function tap(e: L.LeafletMouseEvent) {
      if (!detailed) {
        if (!error) {
          zoomTarget.current = e.latlng;
          detail(true);
        }
        return;
      }
      if (map.getZoom() >= 14) place(e.latlng);
      else map.setView(e.latlng, Math.min(streetZoom, map.getZoom() + 4));
    }
    function keyboard(e: L.LeafletKeyboardEvent) {
      if (
        e.originalEvent.key === "Enter" &&
        e.originalEvent.target === node.current &&
        detailed &&
        map.getZoom() >= 14
      ) {
        e.originalEvent.preventDefault();
        place(map.getCenter());
      }
    }
    map.on("keydown", keyboard);
    draw();
    map.on("zoomend", draw).on("click", tap);
    return () => {
      map.off("keydown", keyboard);
      map.off("zoomend", draw).off("click", tap);
      layers.remove();
    };
  }, [selected, detailed, l, error]);
  useEffect(() => {
    if (!point) return;
    const map = mapRef.current!;
    const marker = L.marker(point, {
      draggable: true,
      autoPan: true,
      title: t("dropPoint"),
      zIndexOffset: 1000,
      icon: L.divIcon({
        className: "doorPin",
        iconSize: [36, 44],
        iconAnchor: [18, 43],
        html: "<span></span>",
      }),
    })
      .on("dragend", () => place(marker.getLatLng()))
      .addTo(map);
    marker.getElement()?.setAttribute("aria-label", t("dropPoint"));
    return () => {
      marker.remove();
    };
  }, [point, detailed, l]);
  return (
    <>
      <div
        className={"mapCanvas" + (canPin ? " readyToPin" : "")}
        ref={node}
        aria-label={t("mapTitle")}
        role="region"
      />
      {error && <small role="status">{t("mapError")}</small>}
      {point ? (
        <div className="pinActions">
          <div className="row">
            {confirmed ? (
              <span role="status">
                <Check />
                {t("confirmedPin")}
              </span>
            ) : (
              <button
                type="button"
                className="btn confirmPoint"
                onClick={() => {
                  setDestination((prev) => ({ ...prev, confirmed: true }));
                  onConfirm?.();
                }}
              >
                <Check />
                {t("confirmPin")}
              </button>
            )}
            <button
              type="button"
              className="deletePin"
              aria-label={t("removePoint")}
              onClick={() => place(null)}
            >
              <Trash2 />
            </button>
          </div>
          {!confirmed && <small>{t("automaticPin")}</small>}
        </div>
      ) : (
        !error && (
          <small className="pinHint">
            {t(canPin ? "placeHint" : detailed ? "zoomHint" : "chooseCity")}
          </small>
        )
      )}
    </>
  );
}
