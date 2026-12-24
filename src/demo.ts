import type { Product } from "./config";
export const demoPhotos = {
  hero: "/demo/pocket-campaign.jpg",
  mobile: "/demo/mobile.webp",
  categories: [0, 1, 2].map((i) =>
    i === 0 ? "/demo/pocket-cat0.jpg" : "/demo/cat" + i + ".webp",
  ),
};
export const demoSizes = [
  ["XS", "76–81"],
  ["S", "82–87"],
  ["M", "88–93"],
  ["L", "94–99"],
  ["XL", "100–105"],
];
function coat(
  i: number,
  id: string,
  fr: string,
  en: string,
  description: Product["description"],
): Product {
  const stock = { XS: 2, S: 5, M: 4, L: 3, XL: 0 };
  const photos = ["coat", "detail"].map(
    (s) => "/demo/pocket-" + s + i + ".jpg",
  );
  return {
    id,
    name: { fr, en },
    category: 0,
    gender: i === 0 ? "women" : "men",
    price: 200,
    description,
    variants: [
      { color: { fr: "Blanc", en: "White" }, hex: "#fff", stock, photos },
    ],
  };
}
const palette = {
  forest: ["Vert forêt", "Forest green", "#153e34"],
  sage: ["Sauge", "Sage", "#85856c"],
  navy: ["Bleu nuit", "Midnight blue", "#202d4b"],
  wine: ["Bordeaux", "Burgundy", "#762f44"],
  sky: ["Bleu ciel", "Sky blue", "#91bdda"],
  rose: ["Vieux rose", "Dusty rose", "#b86773"],
  teal: ["Bleu pétrole", "Teal", "#35636a"],
  charcoal: ["Anthracite", "Charcoal", "#43464a"],
};
const outfitNames = {
  idris: { fr: "Pyjama de bloc homme", en: "Men’s scrub set" },
  yara: { fr: "Pyjama de bloc femme", en: "Women’s scrub set" },
  sami: { fr: "Pyjama de bloc à col zippé", en: "Zip-neck scrub set" },
  ines: { fr: "Pyjama de bloc à col rond", en: "Crew-neck scrub set" },
  lina: { fr: "Calot à nouer", en: "Tie-back surgical cap" },
  maya: { fr: "Calot ajusté à liens", en: "Fitted tie-back surgical cap" },
  flora: { fr: "Calot bouffant élastiqué", en: "Elasticated bouffant cap" },
  adam: { fr: "Calot à fond plat", en: "Flat-top surgical cap" },
};
function outfit(
  category: 1 | 2,
  id: keyof typeof outfitNames,
  colors: (keyof typeof palette)[],
  fr: string,
  en: string,
  photo?: string,
): Product {
  const cap = category === 2;
  return {
    id,
    category,
    gender: cap ? undefined : id === "idris" || id === "sami" ? "men" : "women",
    price: cap ? 30 : 350,
    name: outfitNames[id],
    description: { fr, en },
    variants: colors.map((key) => {
      const [fr, en, hex] = palette[key];
      return {
        color: { fr, en },
        hex,
        photos: [
          !cap && key !== colors[0]
            ? "/demo/" + id + "-" + key + ".jpg"
            : (photo ?? "/demo/" + id + ".jpg"),
        ],
        stock: Object.fromEntries(
          (cap ? ["S", "M", "L"] : ["XS", "S", "M", "L", "XL", "XXL"]).map(
            (size) => [size, 4],
          ),
        ),
      };
    }),
  };
}
export const demo = [
  coat(0, "alma", "Blouse femme", "Women's lab coat", {
    fr: "Une ligne cintrée, un col à revers et deux poches plaquées. La blouse se ferme par une rangée de boutons.",
    en: "A fitted silhouette, lapel collar and two patch pockets. It fastens with a single row of buttons.",
  }),
  coat(1, "atlas", "Blouse homme", "Men's lab coat", {
    fr: "Une coupe droite à manches longues avec une poche poitrine et un col ouvert sur la tenue de bloc.",
    en: "A straight cut with long sleeves, a chest pocket and an open collar to wear over scrubs.",
  }),
  outfit(
    1,
    "idris",
    ["forest", "navy", "wine", "sky"],
    "Ensemble deux pièces avec tunique à col V, manches courtes et pantalon droit.",
    "Two-piece set with a short-sleeved V-neck top and straight-leg trousers.",
    demoPhotos.categories[1],
  ),
  outfit(
    1,
    "yara",
    ["rose", "sage", "navy"],
    "Tunique à encolure croisée et poches plaquées, avec pantalon assorti.",
    "Crossover neckline and patch pockets with matching trousers.",
  ),
  outfit(
    1,
    "sami",
    ["navy", "charcoal", "forest"],
    "Col montant zippé, poche poitrine et pantalon cargo à rabats.",
    "Stand collar with a short zip, chest pocket and cargo trousers with flap pockets.",
  ),
  outfit(
    1,
    "ines",
    ["teal", "sky", "wine"],
    "Tunique ample à col rond, fentes latérales et deux grandes poches. Pantalon droit assorti.",
    "Relaxed crew-neck top with side slits and two deep pockets. Matching straight-leg trousers.",
  ),
  outfit(
    2,
    "lina",
    ["sage", "navy", "wine", "sky"],
    "Calot souple à nouer à la nuque. Choisissez votre taille selon votre tour de tête.",
    "Soft surgical cap with ties at the back. Select your size by head circumference.",
    demoPhotos.categories[2],
  ),
  outfit(
    2,
    "maya",
    ["wine", "rose", "forest"],
    "Coupe près de la tête avec deux liens fins à nouer à la nuque.",
    "Close-fitting cap with two narrow ties at the nape.",
  ),
  outfit(
    2,
    "flora",
    ["navy", "sage", "teal"],
    "Motif de feuillage ivoire et bord froncé. Le volume à l’arrière laisse de la place pour un chignon.",
    "Ivory leaf print and a gathered edge with extra room at the back for a bun.",
  ),
  outfit(
    2,
    "adam",
    ["sky", "navy", "charcoal"],
    "Calot à fond plat avec un large bandeau sur le front.",
    "Flat-top cap with a wide forehead band.",
  ),
];

export const demoReviews = [
  {
    author: "Inès B.",
    quote: {
      fr: "Le jour de mon premier stage, j’ai envoyé une photo à ma mère avant même de sortir de chez moi. C’était ma première blouse blanche.",
      en: "On the morning of my first placement, I sent my mum a photo before I even left the house. It was my first white coat.",
    },
  },
  {
    author: "Yassine O.",
    quote: {
      fr: "Je porte mon pyjama de bloc sous ma blouse. Avec la coupe droite, je peux la boutonner sans que ça tire aux épaules.",
      en: "I wear scrubs under my coat. The straight cut gives me enough room to button it up without it pulling across my shoulders.",
    },
  },
  {
    author: "Salma A.",
    quote: {
      fr: "J’ai les cheveux très épais. Avec le calot bouffant, je garde mon chignon comme je l’ai fait le matin, et tout rentre !",
      en: "My hair is really thick. With the bouffant cap I can leave my bun exactly as I did it that morning. It all fits!",
    },
  },
  {
    author: "Amine K.",
    quote: {
      fr: "J’ai pris le pyjama à col zippé pour la coupe. Finalement, ce que j’apprécie le plus, c’est la poche du pantalon pour mon téléphone.",
      en: "I picked the zip-neck scrubs for the fit. Turns out my favourite part is having a pocket on the trousers for my phone.",
    },
  },
  {
    author: "Meryem L.",
    quote: {
      fr: "J’ai hésité entre le bleu nuit et le vieux rose jusqu’au dernier moment. J’ai choisi le rose et maintenant mes copines l’appellent « ma couleur ».",
      en: "I went back and forth between midnight blue and dusty rose. I chose the pink and now my friends call it ‘my colour’.",
    },
  },
  {
    author: "Mehdi R.",
    quote: {
      fr: "Sur les photos, je n’avais pas remarqué le petit stéthoscope brodé sur la poche. C’est le détail que je préfère sur ma blouse.",
      en: "I missed the little stethoscope embroidered on the pocket in the photos. It’s my favourite detail on the coat.",
    },
  },
];
