import { shop, type Product } from "./config";
import { demo, demoPhotos } from "./demo";
export const products = (shop.live ? shop.products : demo).filter(
  (p) => shop.active[p.category],
);
export const photos = shop.live ? shop.photos : demoPhotos;
export const price = (p: Product) =>
  p.sale != null && p.sale >= 0 && p.sale < p.price ? p.sale : p.price;
export type Line = { id: string; hex: string; size: string; qty: number };
export const same = (a: Line, b: Line) =>
  a.id === b.id && a.hex === b.hex && a.size === b.size;
export function resolve(line: Line) {
  const p = products.find((p) => p.id === line.id);
  const v = p?.variants.find((v) => v.hex === line.hex);
  const max = v?.stock[line.size];
  if (!p || !v || !max || !Number.isInteger(line.qty) || line.qty < 1)
    return [];
  const qty = Math.min(max, line.qty);
  return [{ ...line, p, v, max, qty, total: qty * price(p) }];
}
export function change(lines: Line[], line: Line, delta: number) {
  const next = lines.filter((a) => !same(a, line));
  const qty = (lines.find((a) => same(a, line))?.qty || 0) + delta;
  const [valid] = resolve({ ...line, qty });
  if (!valid) return next;
  return next.length === lines.length
    ? [...lines, { ...line, qty: valid.qty }]
    : lines.map((a) => (same(a, line) ? { ...a, qty: valid.qty } : a));
}
export const shipping = shop.fee;
