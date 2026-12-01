/**
 * One-off import (December 2026): replaces the jeans sample catalogue with the
 * clothing photos supplied by the owner. Prices and stock are SAMPLE VALUES.
 *
 *   npx tsx scripts/import-catalogue.ts "<photo folder>"            preview, changes nothing
 *   npx tsx scripts/import-catalogue.ts "<photo folder>" --apply    upload and switch the shop
 *   npx tsx scripts/import-catalogue.ts "<photo folder>" --banners  redraw the hero pictures only
 *   npx tsx scripts/import-catalogue.ts --restore backups/<file>    switch back
 *
 * Nothing is deleted: old products, categories and banners are only hidden.
 * `--apply` writes a backup of the previous state first. Safe to run again.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { BannerPlacement, PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";
import sharp from "sharp";
import { SYSTEM_PAGES } from "../src/features/content/defaults";

process.loadEnvFile(".env");
const db = new PrismaClient();

const EXPECTED_PHOTOS = 73;
/** Photos left out on the owner's instruction: they show other companies' logos or characters. */
const EXCLUDED = [6, 54, 62, 63, 71];
const ADULT = ["S", "M", "L", "XL", "XXL"];
const KIDS = ["3-4Y", "5-6Y", "7-8Y", "9-10Y", "11-12Y", "13-14Y"];
const SAMPLE_STOCK = 10;
const DESCRIPTION =
  "This is a sample product. Replace the name, description, price and stock from the admin panel.";

const COLOURS: Record<string, string> = {
  Black: "#1C1C1C",
  White: "#F5F5F5",
  Red: "#D3121C",
  Orange: "#F4580A",
  Green: "#5FA869",
  Pink: "#EFB8CD",
  Blue: "#0B6AA8",
  Purple: "#3F2B7D",
  Olive: "#5C6152",
  Navy: "#151B3D",
  Mint: "#8FDCCF",
  Multicolour: "#B5651D",
  "Light Grey": "#DCDCE0",
  "Silver Grey": "#C4C1BC",
  "Light Blue": "#A7C4E0",
  "Mid Blue": "#5B84B1",
  "Dark Blue": "#1F2F45",
  "Royal Blue": "#2457B8",
  "Grey Blue": "#7B93AD",
  "Grey Camo": "#6D6F72",
  "Black & Blue": "#12239E",
  "Red & Grey": "#C9393F",
  "Black & Grey": "#3A3A3C",
  "Red & Black": "#8E1219",
  "Black & Red": "#4A1115",
  "Black & Orange": "#5A2E0C",
  "Black & Lime": "#4C5A10",
  "Grey & Blue": "#54677A",
  "Charcoal & Red": "#43383A",
  "Yellow & Blue": "#F5C400",
  "White & Navy": "#C9CEDD",
  "Navy & Maroon": "#4A1F3A",
};

const CATEGORIES: { slug: string; name: string; parent?: string; cover: number; text: string }[] = [
  { slug: "hoodies", name: "Hoodies", cover: 15, text: "Plain and printed hoodies." },
  { slug: "tracksuits", name: "Tracksuits", cover: 11, text: "Jacket and trouser sets." },
  { slug: "jackets", name: "Jackets", cover: 24, text: "Denim jackets, puffers and blazers." },
  { slug: "denim-jackets", name: "Denim Jackets", parent: "jackets", cover: 26, text: "" },
  { slug: "puffer-jackets", name: "Puffer Jackets", parent: "jackets", cover: 47, text: "" },
  { slug: "blazers", name: "Blazers", parent: "jackets", cover: 65, text: "" },
  { slug: "t-shirts-tops", name: "T-Shirts & Tops", cover: 68, text: "Polos, T-shirts and tops." },
  { slug: "sportswear", name: "Sportswear", cover: 57, text: "Football kits and uniform sets." },
  { slug: "work-wear", name: "Work Wear", cover: 69, text: "Security polos and T-shirts." },
  { slug: "medical-wear", name: "Medical Wear", cover: 60, text: "Scrub tops and trousers." },
];

interface Item {
  category: string;
  name: string;
  price: number; // sample price in pence
  /** Photo numbers per colour, main photo first */
  colours: [colour: string, photos: number[]][];
  /** Photos shown whichever colour is chosen */
  shared?: number[];
  sizes?: string[];
  isNew?: boolean;
  isFeatured?: boolean;
}

const PRODUCTS: Item[] = [
  {
    category: "hoodies",
    name: "Pullover Hoodie",
    price: 2499,
    isNew: true,
    isFeatured: true,
    colours: [
      ["Blue", [15]],
      ["Green", [12]],
      ["Light Grey", [13]],
      ["Pink", [14]],
      ["Purple", [16]],
      ["Light Blue", [17]],
      ["Orange", [18]],
    ],
  },
  {
    category: "hoodies",
    name: "Sunset Print Hoodie",
    price: 2999,
    colours: [["Multicolour", [1]]],
  },
  {
    category: "hoodies",
    name: "Team Number Hoodie",
    price: 2999,
    isNew: true,
    colours: [["Black & Blue", [2]]],
  },
  {
    category: "hoodies",
    name: "Geometric Print Hoodie",
    price: 2999,
    colours: [["Multicolour", [3]]],
  },
  {
    category: "hoodies",
    name: "Striped Panel Hoodie",
    price: 2799,
    colours: [["Red & Grey", [4]]],
  },
  { category: "hoodies", name: "Camo Fade Hoodie", price: 2799, colours: [["Red", [5]]] },
  { category: "hoodies", name: "Camo Hoodie", price: 2799, colours: [["Grey Camo", [7]]] },
  {
    category: "hoodies",
    name: "Tiger Print Hoodie",
    price: 2999,
    isFeatured: true,
    colours: [["Multicolour", [8]]],
  },
  {
    category: "tracksuits",
    name: "Hooded Training Tracksuit",
    price: 3999,
    isNew: true,
    isFeatured: true,
    colours: [
      ["Black", [19]],
      ["White", [21]],
      ["Orange", [22]],
    ],
    shared: [20],
  },
  {
    category: "tracksuits",
    name: "Striped Trim Tracksuit",
    price: 3999,
    colours: [["Purple", [9]]],
  },
  {
    category: "tracksuits",
    name: "Zip Hoodie Tracksuit",
    price: 3799,
    colours: [["Black & Grey", [10]]],
  },
  {
    category: "tracksuits",
    name: "Panel Tracksuit",
    price: 3999,
    isNew: true,
    colours: [["Red & Black", [11]]],
  },
  {
    category: "tracksuits",
    name: "Quarter Zip Tracksuit",
    price: 3699,
    colours: [["Yellow & Blue", [59]]],
  },
  {
    category: "denim-jackets",
    name: "Denim Trucker Jacket",
    price: 4499,
    isFeatured: true,
    colours: [["Mid Blue", [24, 23]]],
  },
  {
    category: "denim-jackets",
    name: "Oversized Denim Jacket",
    price: 4999,
    colours: [["Blue", [26, 25]]],
  },
  {
    category: "denim-jackets",
    name: "Distressed Denim Jacket",
    price: 4799,
    colours: [["Dark Blue", [28, 27]]],
  },
  {
    category: "puffer-jackets",
    name: "Hooded Contrast Zip Puffer Jacket",
    price: 5499,
    isNew: true,
    isFeatured: true,
    colours: [
      ["Black & Red", [47, 52]],
      ["Black & Orange", [48]],
      ["Red", [49]],
      ["Grey & Blue", [50]],
      ["Charcoal & Red", [51]],
      ["Black & Lime", [53]],
    ],
  },
  {
    category: "puffer-jackets",
    name: "Men's Two Tone Puffer Jacket",
    price: 5499,
    colours: [["Black", [33, 32]]],
  },
  {
    category: "puffer-jackets",
    name: "Men's Hooded Puffer Jacket",
    price: 5999,
    colours: [["Olive", [35, 34]]],
  },
  {
    category: "puffer-jackets",
    name: "Men's Gloss Puffer Jacket",
    price: 6999,
    isNew: true,
    colours: [["Black", [37, 36]]],
  },
  {
    category: "puffer-jackets",
    name: "Women's Belted Puffer Jacket",
    price: 6999,
    isFeatured: true,
    colours: [["Navy", [40, 38, 39]]],
  },
  {
    category: "puffer-jackets",
    name: "Women's Lightweight Quilted Jacket",
    price: 4999,
    colours: [["Silver Grey", [42, 41]]],
  },
  {
    category: "puffer-jackets",
    name: "Women's Chevron Puffer Jacket",
    price: 5499,
    colours: [["Red", [44, 43, 46, 45]]],
  },
  {
    category: "blazers",
    name: "Women's Belted Blazer",
    price: 4999,
    isNew: true,
    colours: [["Black", [65, 64]]],
  },
  {
    category: "t-shirts-tops",
    name: "Long Sleeve Polo Shirt",
    price: 1499,
    colours: [["White", [29, 30, 31]]],
  },
  {
    category: "t-shirts-tops",
    name: "Women's Long Sleeve Top",
    price: 1499,
    isNew: true,
    isFeatured: true,
    colours: [["Mint", [68, 67]]],
  },
  {
    category: "t-shirts-tops",
    name: "Kids' Marl T-Shirt",
    price: 799,
    sizes: KIDS,
    colours: [["Light Blue", [66]]],
  },
  {
    category: "sportswear",
    name: "Football Kit White",
    price: 2499,
    isFeatured: true,
    colours: [["White & Navy", [57]]],
  },
  {
    category: "sportswear",
    name: "Football Kit Yellow",
    price: 2499,
    colours: [["Yellow & Blue", [61]]],
  },
  {
    category: "sportswear",
    name: "School Sports Uniform Set",
    price: 3499,
    sizes: KIDS,
    colours: [["Navy & Maroon", [55]]],
  },
  { category: "work-wear", name: "Security Polo Shirt", price: 1499, colours: [["Black", [69]]] },
  {
    category: "work-wear",
    name: "Security T-Shirt",
    price: 1199,
    colours: [["Royal Blue", [73, 70, 72]]],
  },
  {
    category: "medical-wear",
    name: "V Neck Scrub Set",
    price: 2499,
    colours: [["Royal Blue", [60]]],
  },
  { category: "medical-wear", name: "Piped Scrub Set", price: 2499, colours: [["Navy", [56]]] },
  {
    category: "medical-wear",
    name: "Women's Jogger Scrub Set",
    price: 2799,
    colours: [["Grey Blue", [58]]],
  },
];

const BANNERS = [
  {
    key: "hoodies",
    title: "Hoodies & Tracksuits",
    subtitle: "Pick your colour and size.",
    ctaText: "Shop hoodies",
    ctaUrl: "/collections/hoodies",
    photos: [15, 12, 18],
  },
  {
    key: "jackets",
    title: "Jackets & Puffers",
    subtitle: "Denim, quilted and hooded styles.",
    ctaText: "Shop jackets",
    ctaUrl: "/collections/jackets",
    photos: [37, 49, 24],
  },
  {
    key: "work",
    title: "Work, Sport & Medical Wear",
    subtitle: "Scrubs, football kits and security tops.",
    ctaText: "Shop work wear",
    ctaUrl: "/collections/work-wear",
    photos: [60, 57, 69],
  },
];

const SETTINGS = {
  footerTagline: "Hoodies, jackets, tracksuits, sportswear and work wear, stocked in the UK.",
  seoTitle: "YM Textiles | Hoodies, Jackets, Tracksuits & Work Wear",
  seoDescription:
    "Hoodies, jackets, tracksuits, T-shirts, sportswear, work wear and medical wear. Choose your colour and size. UK delivery.",
  // No best sellers or real sale prices yet, so those menu entries would be empty.
  menuShowBestSellers: false,
  menuShowSale: false,
};

/** Built-in pages still holding the jeans text; edited pages are left alone. */
const PAGES_TO_REFRESH = ["size-guide", "about", "contact"];
const LAST_SCRIPTED_EDIT = new Date("2026-10-08T00:00:00Z");

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const productName = (item: Item) => `Sample ${item.name}`;
const productSku = (i: number) => `YMC-SMP-${String(i + 1).padStart(3, "0")}`;

/** Repeat a step if the database drops the connection. Every step used with this is repeatable. */
async function retry<T>(step: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await step();
    } catch (error) {
      if (attempt >= 5) throw error;
      console.warn(`  database step failed (attempt ${attempt}), trying again`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
      await db.$disconnect();
    }
  }
}

/** Check that every photo is used exactly once and every name is known. */
function checkPlan(files: string[]) {
  if (files.length !== EXPECTED_PHOTOS) {
    throw new Error(
      `Expected ${EXPECTED_PHOTOS} photos, found ${files.length}. Numbering would be wrong.`,
    );
  }
  const used = PRODUCTS.flatMap((p) => [...p.colours.flatMap(([, n]) => n), ...(p.shared ?? [])]);
  const all = Array.from({ length: files.length }, (_, i) => i + 1);
  const missing = all.filter((n) => !used.includes(n) && !EXCLUDED.includes(n));
  const twice = used.filter((n, i) => used.indexOf(n) !== i);
  const banned = used.filter((n) => EXCLUDED.includes(n));
  if (missing.length || twice.length || banned.length) {
    throw new Error(
      `Photo plan is wrong. Missing ${missing}; used twice ${twice}; excluded but used ${banned}`,
    );
  }
  for (const p of PRODUCTS) {
    if (!CATEGORIES.some((c) => c.slug === p.category))
      throw new Error(`No category ${p.category}`);
    for (const [colour] of p.colours) if (!COLOURS[colour]) throw new Error(`No colour ${colour}`);
  }
  return used.length;
}

async function upload(source: string | Buffer, folder: string, publicId: string) {
  const data =
    typeof source === "string" ? source : `data:image/jpeg;base64,${source.toString("base64")}`;
  for (let attempt = 1; ; attempt++) {
    try {
      const result = await cloudinary.uploader.upload(data, {
        folder,
        public_id: publicId,
        // A photo already uploaded by an earlier run is reused.
        overwrite: false,
        timeout: 120_000,
      });
      return { url: result.secure_url, publicId: result.public_id };
    } catch (error) {
      if (attempt >= 3) throw error;
      console.warn(`  upload of ${publicId} failed, trying again`);
    }
  }
}

/** A wide hero picture: three product photos on white cards over the brand navy. */
async function heroImage(photos: string[]) {
  const width = 1920;
  const height = 900;
  const card = { w: 270, h: 400, gap: 28, left: 890, top: 230 };
  const background = Buffer.from(
    `<svg width="${width}" height="${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="#0a7fe0"/><stop offset="0.55" stop-color="#055cb4"/><stop offset="1" stop-color="#0b1b33"/>` +
      `</linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );
  const mask = Buffer.from(
    `<svg width="${card.w}" height="${card.h}"><rect width="100%" height="100%" rx="24" fill="#fff"/></svg>`,
  );
  const layers = await Promise.all(
    photos.map(async (file, i) => {
      const photo = await sharp(file)
        .resize(card.w - 24, card.h - 24, { fit: "contain", background: "#ffffff" })
        .flatten({ background: "#ffffff" })
        .toBuffer();
      const input = await sharp({
        create: { width: card.w, height: card.h, channels: 4, background: "#ffffff" },
      })
        .composite([
          { input: photo, left: 12, top: 12 },
          { input: mask, blend: "dest-in" },
        ])
        .png()
        .toBuffer();
      // The middle card sits a little higher.
      return {
        input,
        left: card.left + i * (card.w + card.gap),
        top: card.top + (i === 1 ? -50 : 20),
      };
    }),
  );
  return sharp(background).composite(layers).jpeg({ quality: 88 }).toBuffer();
}

/** The parts of the shop this script changes. */
async function snapshot() {
  return {
    products: await db.product.findMany({ select: { id: true, sku: true, isActive: true } }),
    categories: await db.category.findMany({ select: { id: true, slug: true, isActive: true } }),
    banners: await db.banner.findMany(),
    settings: await db.settings.findUniqueOrThrow({ where: { id: 1 } }),
    pages: await db.page.findMany(),
  };
}

async function backup() {
  const state = await snapshot();
  mkdirSync("backups", { recursive: true });
  const file = path.join(
    "backups",
    `catalogue-before-${new Date().toISOString().replace(/[:.]/g, "-")}.json`,
  );
  writeFileSync(file, JSON.stringify(state, null, 2));
  return file;
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/** Draw and upload the hero pictures. The version in the name changes when the layout does. */
async function uploadHeroes(file: (n: number) => string) {
  const heroes = new Map<string, string>();
  for (const b of BANNERS) {
    const image = await heroImage(b.photos.map(file));
    const saved = await upload(image, "ym-textiles/banners", `catalogue-hero-${b.key}-v2`);
    heroes.set(b.key, saved.url);
  }
  return heroes;
}

async function redrawBanners(folder: string, files: string[]) {
  configureCloudinary();
  const heroes = await uploadHeroes((n) => path.join(folder, files[n - 1]));
  for (const b of BANNERS) {
    await retry(() =>
      db.banner.updateMany({
        where: { title: b.title, placement: BannerPlacement.HERO },
        data: { image: heroes.get(b.key)! },
      }),
    );
  }
  console.log("Hero pictures updated.");
}

async function apply(folder: string, files: string[]) {
  const file = (n: number) => path.join(folder, files[n - 1]);
  console.log(`Backup written to ${await backup()}`);

  configureCloudinary();

  console.log("Uploading photos...");
  const photos = new Map<number, { url: string; publicId: string }>();
  const wanted = files.map((_, i) => i + 1).filter((n) => !EXCLUDED.includes(n));
  for (let i = 0; i < wanted.length; i += 4) {
    await Promise.all(
      wanted.slice(i, i + 4).map(async (n) => {
        photos.set(
          n,
          await upload(file(n), "ym-textiles/catalogue", `photo-${String(n).padStart(2, "0")}`),
        );
      }),
    );
    console.log(`  ${Math.min(i + 4, wanted.length)}/${wanted.length}`);
  }
  const heroes = await uploadHeroes(file);

  console.log("Creating categories and products (hidden until everything is ready)...");
  const sizeIds = new Map<string, string>();
  for (const [i, label] of [...KIDS, ...ADULT].entries()) {
    const adult = ADULT.indexOf(label);
    const size = await db.size.upsert({
      where: { label },
      update: {},
      create: { label, sortOrder: adult >= 0 ? 101 + adult : i + 1 },
    });
    sizeIds.set(label, size.id);
  }
  const colourIds = new Map<string, string>();
  for (const [name, hex] of Object.entries(COLOURS)) {
    const colour = await db.colour.upsert({ where: { name }, update: {}, create: { name, hex } });
    colourIds.set(name, colour.id);
  }

  const categoryIds = new Map<string, string>();
  for (const [i, c] of CATEGORIES.entries()) {
    const data = {
      name: c.name,
      description: c.text || null,
      image: photos.get(c.cover)!.url,
      parentId: c.parent ? categoryIds.get(c.parent)! : null,
      sortOrder: i + 1,
    };
    const row = await db.category.upsert({
      where: { slug: c.slug },
      update: data,
      create: { ...data, slug: c.slug, isActive: false },
    });
    categoryIds.set(c.slug, row.id);
  }

  const now = Date.now();
  for (const [i, item] of PRODUCTS.entries()) {
    const sku = productSku(i);
    const data = {
      name: productName(item),
      slug: slugify(productName(item)),
      description: DESCRIPTION,
      basePrice: item.price,
      salePrice: null,
      categoryId: categoryIds.get(item.category)!,
      tags: [item.category.replace(/-/g, " ")],
      isNew: item.isNew ?? false,
      isFeatured: item.isFeatured ?? false,
    };
    const images = [
      ...item.colours.flatMap(([colour, numbers]) => numbers.map((n) => ({ n, colour }))),
      ...(item.shared ?? []).map((n) => ({ n, colour: null })),
    ].map(({ n, colour }, sortOrder) => ({
      ...photos.get(n)!,
      alt: `${productName(item)}${colour ? `, ${colour}` : ""}`,
      colourId: colour ? colourIds.get(colour)! : null,
      sortOrder,
    }));

    await retry(async () => {
      const product = await db.product.upsert({
        where: { sku },
        update: data,
        // Newest first on listing pages follows the order of this list.
        create: { ...data, sku, isActive: false, createdAt: new Date(now - i * 1000) },
      });
      await db.productImage.deleteMany({ where: { productId: product.id } });
      await db.productImage.createMany({
        data: images.map((img) => ({ ...img, productId: product.id })),
      });
      await db.variant.createMany({
        skipDuplicates: true,
        data: item.colours.flatMap(([colour], c) =>
          (item.sizes ?? ADULT).map((size) => ({
            productId: product.id,
            sizeId: sizeIds.get(size)!,
            colourId: colourIds.get(colour)!,
            sku: `${sku}-${size.replace(/[^A-Z0-9]/gi, "")}-C${c + 1}`,
            stock: SAMPLE_STOCK,
          })),
        ),
      });
    });
    console.log(`  ${sku} ${data.name} (${images.length} photos)`);
  }

  console.log("Switching the shop over...");
  const newSkus = PRODUCTS.map((_, i) => productSku(i));
  const newSlugs = CATEGORIES.map((c) => c.slug);
  const existingHeroes = await db.banner.findMany({ where: { placement: BannerPlacement.HERO } });
  const pages = await db.page.findMany({ where: { slug: { in: PAGES_TO_REFRESH } } });
  await retry(() =>
    db.$transaction([
      db.product.updateMany({
        where: { sku: { startsWith: "YMJ-SMP-" } },
        data: { isActive: false },
      }),
      db.product.updateMany({ where: { sku: { in: newSkus } }, data: { isActive: true } }),
      db.category.updateMany({ where: { slug: { notIn: newSlugs } }, data: { isActive: false } }),
      db.category.updateMany({ where: { slug: { in: newSlugs } }, data: { isActive: true } }),
      db.banner.updateMany({
        where: { placement: BannerPlacement.HERO },
        data: { isActive: false },
      }),
      ...BANNERS.map((b, i) => {
        const data = {
          title: b.title,
          subtitle: b.subtitle,
          ctaText: b.ctaText,
          ctaUrl: b.ctaUrl,
          image: heroes.get(b.key)!,
          placement: BannerPlacement.HERO,
          isActive: true,
          sortOrder: i + 1,
        };
        const old = existingHeroes.find((h) => h.title === b.title);
        return old ? db.banner.update({ where: { id: old.id }, data }) : db.banner.create({ data });
      }),
      db.settings.update({ where: { id: 1 }, data: SETTINGS }),
      ...pages
        .filter((p) => p.updatedAt < LAST_SCRIPTED_EDIT)
        .map((p) => {
          const next = SYSTEM_PAGES.find((s) => s.slug === p.slug)!;
          return db.page.update({
            where: { id: p.id },
            data: { body: next.body, metaDescription: next.metaDescription },
          });
        }),
    ]),
  );
  console.log("Done.");
}

async function restore(backupFile: string) {
  const state = JSON.parse(readFileSync(backupFile, "utf8")) as Awaited<
    ReturnType<typeof snapshot>
  >;
  const oldProducts = new Set(state.products.map((p) => p.id));
  const oldCategories = new Set(state.categories.map((c) => c.id));
  const oldBanners = new Set(state.banners.map((b) => b.id));
  await db.$transaction([
    db.product.updateMany({
      where: { id: { notIn: [...oldProducts] } },
      data: { isActive: false },
    }),
    db.category.updateMany({
      where: { id: { notIn: [...oldCategories] } },
      data: { isActive: false },
    }),
    db.banner.updateMany({ where: { id: { notIn: [...oldBanners] } }, data: { isActive: false } }),
    ...state.products.map((p) =>
      db.product.updateMany({ where: { id: p.id }, data: { isActive: p.isActive } }),
    ),
    ...state.categories.map((c) =>
      db.category.updateMany({ where: { id: c.id }, data: { isActive: c.isActive } }),
    ),
    ...state.banners.map((b) =>
      db.banner.updateMany({ where: { id: b.id }, data: { isActive: b.isActive } }),
    ),
    db.settings.update({
      where: { id: 1 },
      data: {
        footerTagline: state.settings.footerTagline,
        seoTitle: state.settings.seoTitle,
        seoDescription: state.settings.seoDescription,
        menuShowBestSellers: state.settings.menuShowBestSellers,
        menuShowSale: state.settings.menuShowSale,
      },
    }),
    ...state.pages
      .filter((p) => PAGES_TO_REFRESH.includes(p.slug))
      .map((p) =>
        db.page.updateMany({
          where: { id: p.id },
          data: { body: p.body, metaDescription: p.metaDescription },
        }),
      ),
  ]);
  console.log("Restored. Refresh the live site cache (redeploy, or save something in admin).");
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--restore") {
    if (!args[1]) throw new Error("Give the backup file to restore.");
    await restore(args[1]);
    return;
  }
  const folder = args[0];
  if (!folder) throw new Error("Give the photo folder.");
  const files = readdirSync(folder)
    .filter((f) => /\.jpe?g$/i.test(f))
    .sort();
  const used = checkPlan(files);
  console.log(
    `${PRODUCTS.length} products in ${CATEGORIES.length} categories, ${used} photos, ${EXCLUDED.length} left out.`,
  );
  if (args.includes("--banners")) {
    await redrawBanners(folder, files);
    return;
  }
  if (!args.includes("--apply")) {
    console.log("Preview only. Add --apply to upload and switch the shop over.");
    return;
  }
  await apply(folder, files);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
