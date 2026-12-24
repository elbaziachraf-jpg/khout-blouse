// Regional coastline only. Natural Earth 1:10m land via world-atlas.
import { feature } from "topojson-client";
import atlas from "world-atlas/land-10m.json" with { type: "json" };
import { writeFileSync } from "node:fs";
const land = feature(atlas, atlas.objects.land).features[0].geometry;
function clip(points, axis, bound, sign) {
  const ring = [];
  let a = points.at(-1);
  for (const b of points) {
    const inside = (x) => (x[axis] - bound) * sign >= 0;
    if (inside(a) !== inside(b)) {
      const t = (bound - a[axis]) / (b[axis] - a[axis]);
      ring.push(a.map((v, i) => v + (b[i] - v) * t));
    }
    if (inside(b)) ring.push(b);
    a = b;
  }
  return ring;
}
const coast = [];
for (const [outer] of land.coordinates) {
  let p = outer;
  for (const [axis, bound, sign] of [
    [0, -42, 1],
    [0, 22, -1],
    [1, 4, 1],
    [1, 52, -1],
  ])
    p = clip(p, axis, bound, sign);
  if (p.length < 4) continue;
  const points = p.map(([x, y]) => [+y.toFixed(3), +x.toFixed(3)]);
  coast.push([points]);
}
writeFileSync("src/coast.json", JSON.stringify(coast));
