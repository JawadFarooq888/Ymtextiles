import type { CatalogProduct, NavCategory } from "@/features/catalog/types";

interface VirtualCollection {
  title: string;
  description: string;
  match: (p: CatalogProduct) => boolean;
}

/** Collections that are filters rather than database categories. */
export const VIRTUAL_COLLECTIONS: Record<string, VirtualCollection> = {
  "new-in": {
    title: "New In",
    description: "The latest arrivals, freshly stocked in the UK.",
    match: (p) => p.isNew,
  },
  sale: {
    title: "Sale",
    description: "Reduced prices while stock lasts.",
    match: (p) => p.salePrice !== null,
  },
  "best-sellers": {
    title: "Best Sellers",
    description: "Customer favourites.",
    match: (p) => p.isBestSeller,
  },
  all: {
    title: "All products",
    description: "Everything currently in stock and on its way.",
    match: () => true,
  },
};

/** Titles and descriptions of the filter collections, editable in Admin → Website content. */
export interface CollectionText {
  newTitle: string;
  newText: string;
  saleTitle: string;
  saleText: string;
  bestTitle: string;
  bestText: string;
  allTitle: string;
  allText: string;
}

const TEXT_KEYS: Record<string, [keyof CollectionText, keyof CollectionText]> = {
  "new-in": ["newTitle", "newText"],
  sale: ["saleTitle", "saleText"],
  "best-sellers": ["bestTitle", "bestText"],
  all: ["allTitle", "allText"],
};

export interface ResolvedCollection {
  slug: string;
  title: string;
  description: string | null;
  /** The category's own picture (Admin -> Categories); null for filter collections */
  image: string | null;
  /** Breadcrumb trail of parent categories */
  parents: { name: string; slug: string }[];
  /** Child categories to show as quick links */
  children: { name: string; slug: string }[];
  match: (p: CatalogProduct) => boolean;
}

function flatten(
  nodes: NavCategory[],
  parents: NavCategory[] = [],
): [NavCategory, NavCategory[]][] {
  return nodes.flatMap((n) => [
    [n, parents] as [NavCategory, NavCategory[]],
    ...flatten(n.children, [...parents, n]),
  ]);
}

function descendantIds(node: NavCategory): string[] {
  return [node.id, ...node.children.flatMap(descendantIds)];
}

export function resolveCollection(
  slug: string,
  tree: NavCategory[],
  text?: CollectionText,
): ResolvedCollection | null {
  const virtual = VIRTUAL_COLLECTIONS[slug];
  if (virtual) {
    const keys = TEXT_KEYS[slug];
    const own =
      text && keys ? { title: text[keys[0]], description: text[keys[1]] || null } : undefined;
    return { slug, ...virtual, ...own, image: null, parents: [], children: [] };
  }
  const found = flatten(tree).find(([n]) => n.slug === slug);
  if (!found) return null;
  const [node, parents] = found;
  const ids = new Set(descendantIds(node));
  return {
    slug,
    title: node.name,
    description: node.description,
    image: node.image,
    parents: parents.map((p) => ({ name: p.name, slug: p.slug })),
    children: node.children.map((c) => ({ name: c.name, slug: c.slug })),
    match: (p) => ids.has(p.categoryId),
  };
}

/**
 * Photos for the banner at the top of a collection, taken from its own products.
 * Different sub-categories come first, then more products, then further photos of
 * the same products when there are only a few.
 */
export function bannerPictures(products: CatalogProduct[], max = 3): string[] {
  const groups = new Map<string, CatalogProduct[]>();
  for (const p of products) {
    if (!p.images.length) continue;
    const group = groups.get(p.categoryId);
    if (group) group.push(p);
    else groups.set(p.categoryId, [p]);
  }
  // One from each category in turn.
  const mixed: CatalogProduct[] = [];
  for (let i = 0; [...groups.values()].some((g) => i < g.length); i++) {
    for (const group of groups.values()) if (group[i]) mixed.push(group[i]!);
  }
  const urls = new Set<string>();
  for (let i = 0; mixed.some((p) => i < p.images.length); i++) {
    for (const p of mixed) {
      const url = p.images[i]?.url;
      if (url) urls.add(url);
      if (urls.size === max) return [...urls];
    }
  }
  return [...urls];
}

export interface MenuItem {
  label: string;
  href: string;
  children: { label: string; href: string }[];
  image: string | null;
  highlight?: boolean;
}

export interface MenuOptions {
  showNewIn: boolean;
  showBestSellers: boolean;
  showSale: boolean;
}

/** Header menu: New In, the top-level categories (with sub-categories), Best Sellers, Sale (each optional in Settings). */
export function buildMenu(
  tree: NavCategory[],
  options: MenuOptions = { showNewIn: true, showBestSellers: true, showSale: true },
  text?: CollectionText,
): MenuItem[] {
  const items: (MenuItem | false)[] = [
    options.showNewIn && {
      label: text?.newTitle ?? "New In",
      href: "/collections/new-in",
      children: [],
      image: null,
    },
    ...tree.map((c) => ({
      label: c.name,
      href: `/collections/${c.slug}`,
      image: c.image,
      children: c.children.map((child) => ({
        label: child.name,
        href: `/collections/${child.slug}`,
      })),
    })),
    options.showBestSellers && {
      label: text?.bestTitle ?? "Best Sellers",
      href: "/collections/best-sellers",
      children: [],
      image: null,
    },
    options.showSale && {
      label: text?.saleTitle ?? "Sale",
      href: "/collections/sale",
      children: [],
      image: null,
      highlight: true,
    },
  ];
  return items.filter((item): item is MenuItem => item !== false);
}
