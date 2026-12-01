import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/features/catalog/components/breadcrumbs";
import { FilterDrawer, SortSelect } from "@/features/catalog/components/collection-filters";
import { Pagination } from "@/features/catalog/components/pagination";
import { ProductGrid } from "@/features/catalog/components/product-card";
import { resolveCollection } from "@/features/catalog/collections";
import { applyFilters, facetOptions, parseFilters } from "@/features/catalog/filters";
import { getActiveBanners, getCatalogIndex, getCategoryTree } from "@/features/catalog/queries";
import { HelpCards } from "@/features/home/help-cards";
import { PageBanner } from "@/features/layout/page-banner";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const collection = resolveCollection(slug, await getCategoryTree());
  if (!collection) return {};
  return {
    title: collection.title,
    description:
      collection.description ??
      `Shop ${collection.title} at YM Textiles. Clothing stocked in the UK.`,
    alternates: { canonical: `/collections/${slug}` },
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ slug }, sp, tree, index, banners] = await Promise.all([
    params,
    searchParams,
    getCategoryTree(),
    getCatalogIndex(),
    getActiveBanners(),
  ]);
  const collection = resolveCollection(slug, tree);
  if (!collection) notFound();

  const filters = parseFilters(sp);
  const scope = index.products.filter(collection.match);
  const facets = facetOptions(scope, index);
  const { products, total, page, pageCount } = applyFilters(scope, filters, index);
  const basePath = `/collections/${slug}`;
  const crumbs = [
    { name: "Home", href: "/" },
    ...collection.parents.map((p) => ({ name: p.name, href: `/collections/${p.slug}` })),
    { name: collection.title },
  ];
  const heroes = banners.filter((b) => b.placement === "HERO" && b.image);
  // The hero picture that links to this category (or its parent), else the first one.
  const trail = [slug, ...collection.parents.map((p) => p.slug)];
  const bannerImage = (
    heroes.find((b) => trail.some((s) => b.ctaUrl === `/collections/${s}`)) ?? heroes[0]
  )?.image;

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <JsonLd data={breadcrumbJsonLd(crumbs)} />
        <PageBanner title={collection.title} eyebrow="Shop" image={bannerImage} />
        <div className="mt-4">
          <Breadcrumbs items={crumbs} />
        </div>
        {collection.description ? <p className="mt-3 max-w-2xl">{collection.description}</p> : null}
        {collection.children.length ? (
          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {collection.children.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/collections/${c.slug}`}
                  className="flex min-h-10 items-center rounded-lg bg-brand-mist px-4 text-sm text-brand-ink uppercase hover:text-primary"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        <section aria-labelledby="products-heading" className="mt-8">
          <h2 id="products-heading" className="sr-only">
            Products
          </h2>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <FilterDrawer filters={filters} facets={facets} total={total} />
            <p className="mr-auto text-sm max-sm:hidden" aria-live="polite">
              {total} product{total === 1 ? "" : "s"}
            </p>
            <SortSelect filters={filters} />
          </div>
          {products.length ? (
            <ProductGrid products={products} priorityCount={4} />
          ) : (
            <div className="rounded-xl bg-brand-mist p-10 text-center">
              <p className="font-heading text-2xl text-brand-ink">
                No products match these filters
              </p>
              <p className="mt-2 text-sm">Try removing a filter, or browse everything.</p>
              <Link href={basePath} className="btn-solid mt-4">
                Clear filters
              </Link>
            </div>
          )}
          <Pagination basePath={basePath} filters={filters} page={page} pageCount={pageCount} />
        </section>
      </div>
      <HelpCards />
    </>
  );
}
