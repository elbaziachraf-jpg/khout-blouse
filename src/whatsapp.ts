import { deliveryFor, type StreetPoint } from "./delivery";
import { price, resolve } from "./cart";
import { shop, verifiedPhone } from "./config";
import { translate, type Lang } from "./i18n";
export function message(
  lang: Lang,
  rows: ReturnType<typeof resolve>,
  fields: string[],
  point: StreetPoint | null = null,
) {
  const { zone, fee: shipping, eta } = deliveryFor(fields[2]);
  const t = translate(lang),
    sum = rows.reduce((a, r) => a + r.total, 0);
  return [
    "KHOUT BLOUSE",
    t(shop.live ? "hello" : "checkOrder"),
    "",
    ...rows.map(
      (r) =>
        r.p.name[lang] +
        " · " +
        t("size") +
        " " +
        r.size +
        " · " +
        r.v.color[lang] +
        "\n" +
        r.qty +
        " × " +
        price(r.p) +
        " MAD = " +
        r.total +
        " MAD",
    ),
    "",
    t("subtotal") + " : " + sum + " MAD",
    t("zone") + " : " + (zone?.[lang] ?? t("pending")),
    t("fee") + " : " + (shipping === null ? t("pending") : shipping + " MAD"),
    ...(eta ? [t("eta") + " : " + eta[lang]] : []),
    (shipping === null ? t("known") : "Total") +
      " : " +
      (sum + (shipping ?? 0)) +
      " MAD",
    "",
    ...(["name", "tel", "city"] as const).map(
      (k, i) => t(k) + " : " + fields[i],
    ),
    ...(fields[3]?.trim() ? [t("address") + " : " + fields[3].trim()] : []),
    ...(point
      ? [
          t("dropPoint") +
            " · https://www.google.com/maps/search/?api=1&query=" +
            point.join(","),
        ]
      : []),
  ].join("\n");
}
export const url = (text: string) => contactUrl(text);

export const contactUrl = (text: string) =>
  verifiedPhone
    ? "https://wa.me/" + shop.whatsapp + "?text=" + encodeURIComponent(text)
    : undefined;
