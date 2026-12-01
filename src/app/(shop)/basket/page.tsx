import type { Metadata } from "next";
import { BasketView } from "@/features/basket/components/basket-view";
import { getActiveBanners } from "@/features/catalog/queries";
import { getSiteContent } from "@/features/content/get-site-content";
import { PageBanner } from "@/features/layout/page-banner";
import { getSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return { title: content.listing.basketTitle, robots: { index: false, follow: false } };
}

export default async function BasketPage() {
  const [settings, content, banners] = await Promise.all([
    getSettings(),
    getSiteContent(),
    getActiveBanners(),
  ]);
  const image =
    content.listing.bannerImage || banners.find((b) => b.placement === "HERO" && b.image)?.image;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-8">
        <PageBanner title={content.listing.basketTitle} image={image} />
      </div>
      <BasketView
        whatsappUkOnly={settings.whatsappUkOnly}
        delivery={{
          standardDeliveryFee: settings.standardDeliveryFee,
          expressDeliveryFee: settings.expressDeliveryFee,
          freeDeliveryThreshold: settings.freeDeliveryThreshold,
        }}
      />
    </div>
  );
}
