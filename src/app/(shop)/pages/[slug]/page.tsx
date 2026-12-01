import { getSiteContent } from "@/features/content/get-site-content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/features/catalog/components/breadcrumbs";
import { getActiveBanners } from "@/features/catalog/queries";
import { ContactSection } from "@/features/contact/contact-section";
import { AboutSections } from "@/features/content/about-sections";
import { SYSTEM_PAGES } from "@/features/content/defaults";
import { FaqList, parseFaqs } from "@/features/content/faq";
import { LiveInfoAfter, LiveInfoBefore } from "@/features/content/pages";
import { getPage, getSizeChartsForGuide } from "@/features/content/queries";
import { HelpCards } from "@/features/home/help-cards";
import { PageBanner } from "@/features/layout/page-banner";
import { getSettings } from "@/lib/settings";
import { SimpleText } from "@/lib/simple-text";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return SYSTEM_PAGES.map((p) => ({ slug: p.slug }));
}

// Pages added in admin are rendered on first request; edits refresh via the "pages" tag.
export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.metaDescription ?? undefined,
    alternates: { canonical: `/pages/${slug}` },
  };
}

export default async function ContentPage({ params }: { params: Params }) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) notFound();
  const [settings, sizeCharts, banners, content] = await Promise.all([
    getSettings(),
    slug === "size-guide" ? getSizeChartsForGuide() : Promise.resolve([]),
    getActiveBanners(),
    getSiteContent(),
  ]);
  const ctx = { settings, sizeCharts };
  const faqs = slug === "faqs" ? parseFaqs(page.body) : [];
  const about = slug === "about" ? content.aboutPage : null;
  const image =
    about?.bannerImage ||
    content.listing.bannerImage ||
    banners.find((b) => b.placement === "HERO" && b.image)?.image;

  const text = (
    <div className="prose-ym rounded-xl bg-white p-6 shadow-sm md:p-10">
      <LiveInfoBefore slug={slug} ctx={ctx} />
      <SimpleText text={page.body} />
      <LiveInfoAfter slug={slug} ctx={ctx} />
    </div>
  );

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <PageBanner title={page.title} image={image} />
        <div className="mt-4 mb-8">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: page.title }]} />
        </div>
        {slug === "contact" ? (
          <div className="grid gap-10">
            <ContactSection settings={settings} text={content.contact} />
            {page.body.trim() ? text : null}
          </div>
        ) : (
          <div className="mx-auto max-w-3xl">{faqs.length ? <FaqList faqs={faqs} /> : text}</div>
        )}
        {about ? <AboutSections content={about} /> : null}
      </div>
      {slug === "contact" ? null : <HelpCards />}
    </>
  );
}
