import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/features/catalog/components/product-card";
import { getActiveBanners, getCatalogIndex, getCategoryTree } from "@/features/catalog/queries";
import { facetOptions, sortProducts } from "@/features/catalog/filters";
import { FaqList, parseFaqs } from "@/features/content/faq";
import { getSiteContent } from "@/features/content/get-site-content";
import { getPage } from "@/features/content/queries";
import { parseWhyUs } from "@/features/content/why-us";
import { HelpCards } from "@/features/home/help-cards";
import {
  CategoryCards,
  CategoryTiles,
  ChooseGuide,
  ImageBand,
  Intro,
  WhyUs,
} from "@/features/home/sections";
import { Showcase } from "@/features/home/showcase";
import { StoryVideo } from "@/features/home/story-video";
import { HeroCarousel } from "@/features/layout/hero-carousel";
import { onlyVisible } from "@/features/layout/links";
import { animate } from "@/features/motion/animate";
import { buildWhatsAppUrl } from "@/features/whatsapp/url";
import { getSettings } from "@/lib/settings";
import { JsonLd, organizationJsonLd } from "@/lib/seo";

// Title and description come from Settings (root layout); the home page only adds its canonical address.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [banners, index, tree, settings, content, faqPage] = await Promise.all([
    getActiveBanners(),
    getCatalogIndex(),
    getCategoryTree(),
    getSettings(),
    getSiteContent(),
    getPage("faqs"),
  ]);
  const { homeIntro, homeVideo, homeCategories, homeWhy, homeProducts, homeBottom } = content;

  const hero = banners.filter((b) => b.placement === "HERO");
  const bannerImages = hero.flatMap((b) => (b.image ? [b.image] : []));
  const categoryImages = tree.flatMap((c) => (c.image ? [c.image] : []));
  // Used where the owner has not chosen a picture of their own.
  const picture = (i: number) => bannerImages[i] ?? categoryImages[i] ?? bannerImages[0] ?? null;

  const newIn = sortProducts(
    index.products.filter((p) => p.isNew),
    "newest",
  ).slice(0, 4);
  const bestSellers = index.products.filter((p) => p.isBestSeller).slice(0, 4);
  // Featured products that are not already shown under New arrivals.
  const featured = index.products
    .filter((p) => p.isFeatured && !(homeProducts.showNew && newIn.some((n) => n.id === p.id)))
    .slice(0, 4);
  // One picture from each product for the sliding row.
  const showcase = index.products
    .flatMap((p) => (p.images[0] ? [{ slug: p.slug, name: p.name, image: p.images[0].url }] : []))
    .slice(0, 16);
  const facets = facetOptions(index.products, index);
  const productImage =
    [...featured, ...index.products].find((p) => p.images.length)?.images[0]?.url ?? null;
  const faqs = faqPage ? parseFaqs(faqPage.body).slice(0, 5) : [];
  const guides = homeBottom.showGuides ? await onlyVisible(homeBottom.guides) : [];
  const points = parseWhyUs(settings.whyUs);

  return (
    <>
      <JsonLd data={organizationJsonLd(settings)} />
      <h1 className="sr-only">{settings.seoTitle}</h1>

      {hero.length ? (
        <HeroCarousel slides={hero} eyebrow={settings.storeName} />
      ) : (
        <section className="bg-brand-navy px-4 py-32 text-center text-white">
          <p className="font-serif text-5xl">{settings.storeName}</p>
          <p className="mt-3">{settings.footerTagline}</p>
          <Link href={homeCategories.bandLink} className="btn-accent mt-7">
            {homeCategories.bandButton}
          </Link>
        </section>
      )}

      {homeIntro.showCards ? (
        <CategoryCards
          categories={tree}
          overlap={hero.length > 0}
          fallbackText={homeIntro.cardText}
          linkLabel={homeIntro.cardLink}
        />
      ) : null}

      {homeIntro.show ? (
        <Intro
          text={homeIntro}
          image={homeIntro.image || (categoryImages[1] ?? picture(1))}
          highlight={points[1]}
        />
      ) : null}

      {homeVideo.show && homeVideo.video ? (
        <section
          {...animate("up")}
          className="mx-auto max-w-6xl px-4 pt-20"
          aria-labelledby="story"
        >
          <div className="mb-8 text-center">
            {homeVideo.eyebrow ? <p className="eyebrow">{homeVideo.eyebrow}</p> : null}
            <h2 id="story" className="text-3xl md:text-4xl">
              {homeVideo.heading}
            </h2>
            {homeVideo.text ? <p className="mx-auto mt-3 max-w-2xl">{homeVideo.text}</p> : null}
          </div>
          <StoryVideo src={homeVideo.video} poster={homeVideo.poster} title={homeVideo.heading} />
        </section>
      ) : null}

      {homeCategories.showTiles ? (
        <CategoryTiles categories={tree} heading={homeCategories.tilesHeading} />
      ) : null}

      {homeCategories.showBand ? (
        <ImageBand
          eyebrow={homeCategories.bandEyebrow}
          title={homeCategories.bandTitle}
          text={homeCategories.bandText}
          image={homeCategories.bandImage || picture(1)}
          href={homeCategories.bandLink}
          action={homeCategories.bandButton}
        />
      ) : null}

      {homeWhy.showWhy ? (
        <WhyUs eyebrow={homeWhy.whyEyebrow} heading={homeWhy.whyHeading} points={points} />
      ) : null}

      {homeWhy.showGuide ? (
        <ChooseGuide
          text={homeWhy}
          categories={tree}
          facets={facets}
          image={homeWhy.image || productImage}
        />
      ) : null}

      {homeProducts.showNew && newIn.length ? (
        <section className="mx-auto max-w-6xl px-4 pt-20" aria-labelledby="new-arrivals">
          <SectionHeading
            id="new-arrivals"
            title={homeProducts.newHeading}
            href="/collections/new-in"
            viewAll={homeProducts.viewAll}
          />
          <ProductGrid products={newIn} />
        </section>
      ) : null}

      {homeProducts.showBest && bestSellers.length ? (
        <section className="mx-auto max-w-6xl px-4 pt-20" aria-labelledby="best-sellers">
          <SectionHeading
            id="best-sellers"
            title={homeProducts.bestHeading}
            href="/collections/best-sellers"
            viewAll={homeProducts.viewAll}
          />
          <ProductGrid products={bestSellers} />
        </section>
      ) : null}

      {homeProducts.showFeatured && featured.length ? (
        <section className="mx-auto max-w-6xl px-4 pt-20" aria-labelledby="featured">
          <SectionHeading
            id="featured"
            title={homeProducts.featuredHeading}
            href="/collections/all"
            viewAll={homeProducts.viewAll}
          />
          <ProductGrid products={featured} />
        </section>
      ) : null}

      {homeBottom.showBand ? (
        <ImageBand
          eyebrow={homeBottom.bandEyebrow}
          title={homeBottom.bandTitle}
          text={homeBottom.bandText}
          image={homeBottom.bandImage || picture(2)}
          href={homeBottom.bandLink}
          action={homeBottom.bandButton}
        />
      ) : null}

      {homeProducts.showCollection && showcase.length ? (
        <section
          {...animate("right")}
          className="mx-auto max-w-6xl px-4 pt-20"
          aria-labelledby="our-collection"
        >
          <h2 id="our-collection" className="mb-6 text-center text-3xl text-brand-azure-dark">
            {homeProducts.collectionHeading}
          </h2>
          <Showcase items={showcase} />
        </section>
      ) : null}

      {homeBottom.showFaqs && faqs.length ? (
        <section {...animate("up")} className="mx-auto max-w-3xl px-4 pt-20" aria-labelledby="faqs">
          <h2 id="faqs" className="mb-6 text-center text-3xl text-brand-azure-dark">
            {homeBottom.faqHeading}
          </h2>
          <FaqList faqs={faqs} />
        </section>
      ) : null}

      {guides.length ? (
        <section className="mx-auto max-w-6xl px-4 pt-20 text-center" aria-labelledby="guides">
          <h2 id="guides" className="text-3xl">
            {homeBottom.guidesHeading}
          </h2>
          <ul className="mt-8 flex flex-wrap justify-center gap-4">
            {guides.map((card, i) => (
              <li
                key={`${i}-${card.title}`}
                {...animate("up", (i % 3) * 200)}
                className="hover-lift flex w-full flex-col items-start rounded-xl bg-white p-6 text-left shadow-sm md:w-[calc(33.333%-0.7rem)]"
              >
                <h3 className="text-xl font-bold">{card.title}</h3>
                <p className="mt-2 mb-5 text-sm">{card.text}</p>
                <Link
                  href={
                    card.href === "whatsapp"
                      ? buildWhatsAppUrl(settings.whatsappNumber, content.messages.whatsappQuestion)
                      : card.href
                  }
                  className="btn-accent mt-auto min-h-11"
                >
                  {card.button}
                  <span className="sr-only">: {card.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <HelpCards />
    </>
  );
}

function SectionHeading({
  id,
  title,
  href,
  viewAll,
}: {
  id: string;
  title: string;
  href: string;
  viewAll: string;
}) {
  return (
    <div {...animate("down")} className="mb-8 text-center">
      <h2 id={id} className="text-3xl md:text-4xl">
        {title}
      </h2>
      <Link
        href={href}
        className="mt-1 inline-flex min-h-11 items-center text-sm text-primary underline-offset-4 hover:underline"
      >
        {viewAll}
      </Link>
    </div>
  );
}
