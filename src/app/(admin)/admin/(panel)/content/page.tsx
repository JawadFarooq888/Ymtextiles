import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/features/admin/components/page-header";
import { getStoredContent } from "@/features/admin/content/service";
import { CONTENT_GROUPS } from "@/features/content/site-content";
import { requireAdmin } from "@/features/auth/guard";

export const metadata: Metadata = { title: "Website content" };
export const dynamic = "force-dynamic";

/** Where each other part of the website is edited. */
const ELSEWHERE = [
  { href: "/admin/banners", label: "Banners", text: "Home page slider and the top announcement" },
  { href: "/admin/categories", label: "Categories", text: "Add categories, pictures, menu order" },
  { href: "/admin/products", label: "Products", text: "Products, photos, prices and stock" },
  { href: "/admin/attributes", label: "Sizes & colours", text: "The choices products can have" },
  { href: "/admin/pages", label: "Pages", text: "About, Contact, FAQs, policies and new pages" },
  {
    href: "/admin/settings",
    label: "Settings",
    text: "Store name, WhatsApp, delivery fees, address, social links, Google text, Why us points",
  },
];

export default async function ContentPage() {
  await requireAdmin();
  const stored = await getStoredContent();

  return (
    <>
      <PageHeader
        title="Website content"
        description="Change the words, pictures, links and sections shown on the website."
      />
      <ul className="grid gap-3 md:grid-cols-2">
        {Object.entries(CONTENT_GROUPS).map(([id, group]) => (
          <li key={id}>
            <Link
              href={`/admin/content/${id}`}
              className="flex h-full items-center gap-3 rounded-2xl border bg-card p-4 hover:border-primary"
            >
              <span className="flex-1">
                <span className="block font-medium text-brand-ink">{group.title}</span>
                <span className="block text-xs text-muted-foreground">{group.description}</span>
              </span>
              {stored[id] ? <Badge variant="secondary">Edited</Badge> : null}
              <ChevronRightIcon className="size-4 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 mb-3 text-xl font-semibold">Edited in other places</h2>
      <ul className="divide-y rounded-2xl border bg-card">
        {ELSEWHERE.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="flex flex-wrap gap-x-3 p-4 hover:bg-secondary">
              <span className="w-36 font-medium text-brand-ink">{item.label}</span>
              <span className="text-sm text-muted-foreground">{item.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
