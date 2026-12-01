import Link from "next/link";
import { ProductGrid } from "@/features/catalog/components/product-card";
import { getActiveBanners, getCatalogIndex, getCategoryTree } from "@/features/catalog/queries";
import { facetOptions, sortProducts } from "@/features/catalog/filters";
import { FaqList, parseFaqs } from "@/features/content/faq";
import { getPage } from "@/features/content/queries";
import { parseWhyUs } from "@/features/content/why-us";
import { HelpCards } from "@/features/home/help-cards";
import {
  CategoryCards,
  CategoryTiles,
  ChooseGuide,
  ImageBand,
  Intro,
  WashTiles,
  WhyUs,
} from "@/features/home/sections";
import { HeroCarousel } from "@/features/layout/hero-carousel";
import { getSettings } from "@/lib/settings";
import { JsonLd, organizationJsonLd } from "@/lib/seo";

const GUIDE_SLUGS = ["size-guide", "delivery-returns", "about"];

export default async function HomePage() {
  const [banners, index, tree, settings, faqPage, guidePages] = await Promise.all([
    getActiveBanners(),
    getCatalogIndex(),
    getCategoryTree(),
    getSettings(),
    getPage("faqs"),
    Promise.all(GUIDE_SLUGS.map((slug) => getPage(slug))),
  ]);

  const hero = banners.filter((b) => b.placement === "HERO");
  const bannerImages = hero.flatMap((b) => (b.image ? [b.image] : []));
  const categoryImages = tree.flatMap((c) => (c.image ? [c.image] : []));
  // Reuse the owner's banner and category pictures for the sections further down.
  const picture = (i: number) => bannerImages[i] ?? categoryImages[i] ?? bannerImages[0] ?? null;

  const newIn = sortProducts(
    index.products.filter((p) => p.isNew),
    "newest",
  ).slice(0, 4);
  const bestSellers = index.products.filter((p) => p.isBestSeller).slice(0, 4);
  const facets = facetOptions(index.products, index);
  const productImage =
    [...bestSellers, ...index.products].find((p) => p.images.length)?.images[0]?.url ?? null;
  const faqs = faqPage ? parseFaqs(faqPage.body).slice(0, 5) : [];
  const guides = guidePages.filter((p) => p !== null);
  const points = parseWhyUs(settings.whyUs);
  const aboutHref = guides.some((p) => p.slug === "about") ? "/pages/about" : "/collections/all";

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
          <Link href="/collections/all" className="btn-accent mt-7">
            Shop all jeans
          </Link>
        </section>
      )}

      <CategoryCards categories={tree} overlap={hero.length > 0} />

      <Intro
        storeName={settings.storeName}
        tagline={settings.footerTagline}
        image={categoryImages[1] ?? picture(1)}
        highlight={points[1]}
        aboutHref={aboutHref}
      />

      <CategoryTiles categories={tree} />

      <ImageBand
        title="Every wash, every fit"
        text="Browse the full range and filter by waist, length, fit and wash."
        image={picture(1)}
        href="/collections/all"
        action="Shop all jeans"
      />

      <WhyUs storeName={settings.storeName} points={points} />

      <ChooseGuide facets={facets} image={productImage} />

      {newIn.length ? (
        <section className="mx-auto max-w-6xl px-4 pt-20" aria-labelledby="new-arrivals">
          <SectionHeading id="new-arrivals" title="New arrivals" href="/collections/new-in" />
          <ProductGrid products={newIn} />
        </section>
      ) : null}

      {bestSellers.length ? (
        <section className="mx-auto max-w-6xl px-4 pt-20" aria-labelledby="best-sellers">
          <SectionHeading id="best-sellers" title="Best sellers" href="/collections/best-sellers" />
          <ProductGrid products={bestSellers} />
        </section>
      ) : null}

      <ImageBand
        eyebrow="About us"
        title="Denim for the whole family"
        text={settings.footerTagline}
        image={picture(2)}
        href={aboutHref}
        action="Read more"
      />

      {facets.colours.length || faqs.length ? (
        <div className="mx-auto grid max-w-6xl items-start gap-12 px-4 pt-20 lg:grid-cols-2">
          {facets.colours.length ? (
            <section aria-labelledby="shop-by-wash">
              <h2 id="shop-by-wash" className="mb-6 text-center text-3xl text-brand-azure-dark">
                Shop by Wash
              </h2>
              <WashTiles colours={facets.colours} />
            </section>
          ) : null}
          {faqs.length ? (
            <section aria-labelledby="home-faqs">
              <h2 id="home-faqs" className="mb-6 text-center text-3xl text-brand-azure-dark">
                FAQs
              </h2>
              <FaqList faqs={faqs} />
            </section>
          ) : null}
        </div>
      ) : null}

      {guides.length ? (
        <section className="mx-auto max-w-6xl px-4 pt-20 text-center" aria-labelledby="guides">
          <h2 id="guides" className="text-3xl">
            Helpful Guides
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {guides.map((p) => (
              <li
                key={p.slug}
                className="flex flex-col items-start rounded-xl bg-white p-6 text-left shadow-sm"
              >
                <h3 className="text-xl font-bold">{p.title}</h3>
                <p className="mt-2 mb-5 text-sm">{p.metaDescription}</p>
                <Link href={`/pages/${p.slug}`} className="btn-accent mt-auto min-h-11">
                  Read more<span className="sr-only">: {p.title}</span>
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

function SectionHeading({ id, title, href }: { id: string; title: string; href: string }) {
  return (
    <div className="mb-8 text-center">
      <h2 id={id} className="text-3xl md:text-4xl">
        {title}
      </h2>
      <Link
        href={href}
        className="mt-1 inline-flex min-h-11 items-center text-sm text-primary underline-offset-4 hover:underline"
      >
        View all
      </Link>
    </div>
  );
}
