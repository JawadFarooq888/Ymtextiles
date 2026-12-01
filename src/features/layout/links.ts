import { getPage } from "@/features/content/queries";

const LEGAL_SLUGS = new Set(["privacy-policy", "terms", "cookie-policy"]);

type PageLink = { slug: string; title: string };

/** Information pages shown in the main menu, in this order. Hidden pages are left out. */
const MAIN_PAGES = [
  { slug: "about", label: "About Us" },
  { slug: "contact", label: "Contact us" },
  { slug: "faqs", label: "FAQs" },
];

export async function mainPageLinks() {
  const pages = await Promise.all(MAIN_PAGES.map((p) => getPage(p.slug)));
  return MAIN_PAGES.filter((_, i) => pages[i]).map((p) => ({
    label: p.label,
    href: `/pages/${p.slug}`,
  }));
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
