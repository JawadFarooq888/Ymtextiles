import { getSiteContent } from "@/features/content/get-site-content";
import { getPage } from "@/features/content/queries";

const LEGAL_SLUGS = new Set(["privacy-policy", "terms", "cookie-policy"]);

type PageLink = { slug: string; title: string };

/** Drop links that point to a page the owner has hidden. */
export async function onlyVisible<T extends { href: string }>(items: T[]): Promise<T[]> {
  const visible = await Promise.all(
    items.map(async (item) => {
      const slug = /^\/pages\/([a-z0-9-]+)$/.exec(item.href)?.[1];
      return slug ? !!(await getPage(slug)) : true;
    }),
  );
  return items.filter((_, i) => visible[i]);
}

/** The menu links after "Shop", set in Admin → Website content. */
export async function mainPageLinks() {
  const content = await getSiteContent();
  return onlyVisible(content.header.menuLinks);
}

/** Help/information pages (everything except the legal ones), in admin order. */
export function helpPageLinks(pages: PageLink[]) {
  return pages
    .filter((p) => !LEGAL_SLUGS.has(p.slug))
    .map((p) => ({ label: p.title, href: `/pages/${p.slug}` }));
}

export function legalPageLinks(pages: PageLink[]) {
  return pages
    .filter((p) => LEGAL_SLUGS.has(p.slug))
    .map((p) => ({ label: p.title, href: `/pages/${p.slug}` }));
}
