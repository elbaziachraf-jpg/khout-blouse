export type Local = { fr: string; en: string };
export type Variant = {
  color: Local;
  hex: string;
  stock: Record<string, number>;
  photos: string[];
};
export type Product = {
  id: string;
  category: number;
  gender?: "men" | "women";
  name: Local;
  description: Local;
  price: number;
  sale?: number;
  variants: Variant[];
};
export const shop = {
  live: false,
  whatsapp: "212663186683", // international digits, verified only
  instagram: "khout_blouse",
  active: [true, true, true],
  cityRates: {} as Record<string, { fee: number | null; eta?: Local }>,
  mapTiles: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  zone: null as Local | null,
  fee: 35 as number | null,
  returns: null as Local | null,
  legal: null as Local | null,
  privacy: null as Local | null,
  measurements: [] as [string, string][],
  gallery: [] as { src: string; alt: Local }[],
  reviews: [] as { author: string; quote: Local }[],
  photos: { hero: "", mobile: "", categories: [] as string[] },
  products: [] as Product[],
};
export const verifiedPhone = /^[1-9]\d{7,14}$/.test(shop.whatsapp);
export const instagram = /^[\w.]{1,30}$/.test(shop.instagram)
  ? "https://www.instagram.com/" + shop.instagram + "/"
  : "";

// Refuse an incomplete live catalogue instead of falling back to demo data.
if (shop.live) {
  const pictures = [
    shop.photos.hero,
    shop.photos.mobile,
    ...shop.photos.categories,
    ...shop.products.flatMap((p) => p.variants.flatMap((v) => v.photos)),
  ];
  if (
    !verifiedPhone ||
    !shop.products.length ||
    shop.photos.categories.length !== 3 ||
    pictures.some((s) => !s || s.includes("/demo/")) ||
    shop.products.some(
      (p) =>
        p.variants.length === 0 || p.variants.some((v) => !v.photos.length),
    ) ||
    new Set(shop.products.map((p) => p.id)).size !== shop.products.length
  ) {
    throw new Error(
      "Configuration de production incomplète / Incomplete production configuration",
    );
  }
}
