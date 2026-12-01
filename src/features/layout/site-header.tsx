import { getSiteContent } from "@/features/content/get-site-content";
import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { BasketButton } from "@/features/basket/components/basket-button";
import { buildMenu } from "@/features/catalog/collections";
import { getActiveBanners, getCategoryTree } from "@/features/catalog/queries";
import { Logo } from "@/features/layout/logo";
import { MobileMenu } from "@/features/layout/mobile-menu";
import { DesktopNav } from "@/features/layout/shop-menu";
import { helpPageLinks, mainPageLinks } from "@/features/layout/links";
import { getPageLinks } from "@/features/content/queries";
import { getSettings } from "@/lib/settings";

async function AnnouncementBar() {
  const [banners, settings] = await Promise.all([getActiveBanners(), getSettings()]);
  const banner = banners.find((b) => b.placement === "ANNOUNCEMENT");
  const text = banner?.title ?? settings.announcementText;
  if (!text) return null;
  const content = <span className="line-clamp-1">{text}</span>;
  return (
    <aside
      aria-label="Announcement"
      className="bg-brand-blue-deep px-4 py-1.5 text-center text-sm font-bold text-white"
    >
      {banner?.ctaUrl ? (
        <Link href={banner.ctaUrl} className="underline-offset-4 hover:underline">
          {content}
        </Link>
      ) : (
        content
      )}
    </aside>
  );
}

export async function SiteHeader() {
  const [tree, settings, pages, links, content] = await Promise.all([
    getCategoryTree(),
    getSettings(),
    getPageLinks(),
    mainPageLinks(),
    getSiteContent(),
  ]);
  const { header } = content;
  const shop = buildMenu(
    tree,
    {
      showNewIn: settings.menuShowNewIn,
      showBestSellers: settings.menuShowBestSellers,
      showSale: settings.menuShowSale,
    },
    content.listing,
  );
  const mainHrefs = new Set(links.map((l) => l.href));
  const helpLinks = helpPageLinks(pages).filter((l) => !mainHrefs.has(l.href));

  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <header className="sticky top-0 z-40 border-b bg-white">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-3 px-4 lg:grid lg:h-24 lg:grid-cols-[1fr_auto_1fr]">
          <DesktopNav
            shop={shop}
            links={links}
            homeLabel={header.homeLabel}
            shopLabel={header.shopLabel}
          />
          <Link href="/" className="shrink-0">
            <Logo name={settings.storeName} image={header.logo} />
          </Link>
          <div className="flex items-center justify-end gap-1">
            <Link
              href="/search"
              aria-label="Search"
              className="flex size-11 items-center justify-center rounded-lg text-brand-ink hover:bg-secondary"
            >
              <SearchIcon className="size-5" />
            </Link>
            <BasketButton />
            {header.buttonLabel ? (
              <Link
                href={header.buttonLink}
                className="btn-solid ml-2 whitespace-nowrap max-lg:hidden"
              >
                {header.buttonLabel}
              </Link>
            ) : null}
            <MobileMenu
              storeName={settings.storeName}
              shop={shop}
              links={links}
              helpLinks={helpLinks}
              homeLabel={header.homeLabel}
              shopLabel={header.shopLabel}
            />
          </div>
        </div>
      </header>
    </>
  );
}
