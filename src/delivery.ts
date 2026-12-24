import { shop } from "./config";
export type City = {
  name: string;
  lat: number;
  lng: number;
  label?: "left" | "right";
};
const city = (
  name: string,
  lat: number,
  lng: number,
  label?: City["label"],
): City => ({ name, lat, lng, label });
// Map reference points only. Inclusion does not imply availability.
export const cities = [
  city("Agadir", 30.428, -9.598, "left"),
  city("Al Hoceïma", 35.25, -3.94),
  city("Béni Mellal", 32.337, -6.349),
  city("Casablanca", 33.573, -7.59, "left"),
  city("Dakhla", 23.684, -15.958, "right"),
  city("El Jadida", 33.23, -8.5),
  city("Errachidia", 31.932, -4.424),
  city("Essaouira", 31.51, -9.77, "left"),
  city("Fès", 34.033, -5.0, "right"),
  city("Guelmim", 28.987, -10.06),
  city("Kénitra", 34.26, -6.58),
  city("Laâyoune", 27.15, -13.2, "right"),
  city("Marrakech", 31.63, -7.99, "right"),
  city("Meknès", 33.895, -5.554),
  city("Mohammédia", 33.69, -7.39),
  city("Nador", 35.17, -2.93),
  city("Ouarzazate", 30.92, -6.91),
  city("Oujda", 34.68, -1.91, "right"),
  city("Rabat", 34.02, -6.84, "left"),
  city("Safi", 32.3, -9.24),
  city("Salé", 34.04, -6.8),
  city("Settat", 33, -7.62),
  city("Tanger", 35.76, -5.83, "left"),
  city("Tétouan", 35.57, -5.37),
];
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
export function findCity(input: string) {
  const key = normalize(input);
  return cities.find((c) => normalize(c.name) === key);
}
export function deliveryFor(input: string) {
  const name = findCity(input)?.name;
  const rate = name ? shop.cityRates[name] : undefined;
  if (rate && name)
    return { zone: { fr: name, en: name }, fee: rate.fee, eta: rate.eta };
  return {
    zone:
      shop.zone ??
      (input.trim() ? { fr: input.trim(), en: input.trim() } : null),
    fee: shop.fee,
    eta: null,
  };
}

export type StreetPoint = [number, number];

export type Destination = {
  city: string;
  point: StreetPoint | null;
  confirmed: boolean;
};
