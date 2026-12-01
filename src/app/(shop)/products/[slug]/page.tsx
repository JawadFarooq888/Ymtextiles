import { getSiteContent } from "@/features/content/get-site-content";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/features/catalog/components/breadcrumbs";
import { ProductGrid } from "@/features/catalog/components/product-card";
import { getCatalogIndex, getProductBySlug } from "@/features/catalog/queries";
import { ProductPurchase } from "@/features/product/components/product-purchase";
import { ProductMeta } from "@/features/product/components/product-meta";
import { ProductTabs, type ProductTab } from "@/features/product/components/product-tabs";
import { SetFloatingWhatsAppMessage } from "@/features/whatsapp/floating-whatsapp";
import { getSiteUrl } from "@/lib/site";
import { parseSizeChart } from "@/features/size-charts/chart";
import { JsonLd, breadcrumbJsonLd, productJsonLd } from "@/lib/seo";
import { SizeChartDialog } from "@/features/product/components/size-chart-dialog";
import { formatPence } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { cloudinaryUrl } from "@/lib/image";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const description =
    product.seoDescription ??
    (product.description.slice(0, 155) || `${product.name} at ${(await getSettings()).storeName}.`);
  const image = product.images[0];
  return {
    title: product.seoTitle ?? product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      type: "website",
      images: image
        ? [{ url: cloudinaryUrl(image.url, 1200), alt: image.alt || product.name }]
        : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [product, settings, index, content] = await Promise.all([
    getProductBySlug(slug),
    getSettings(),
    getCatalogIndex(),
    getSiteContent(),
  ]);
  const text = content.product;
  if (!product) notFound();

  const chart = product.sizeChart
    ? parseSizeChart(product.sizeChart.columns, product.sizeChart.rows)
    : null;
  const related = [
    ...index.products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id),
    ...index.products.filter((p) => p.categoryId !== product.categoryId && p.fit === product.fit),
  ]
    .filter((p, i, all) => all.findIndex((x) => x.id === p.id) === i)
    .slice(0, 4);

  const crumbs = [
    { name: "Home", href: "/" },
    ...(product.category.parent
      ? [
          {
            name: product.category.parent.name,
            href: `/collections/${product.category.parent.slug}`,
          },
        ]
      : []),
    { name: product.category.name, href: `/collections/${product.category.slug}` },
    { name: product.name },
  ];

  const eyebrow = [
    product.fit ? `${product.fit} fit` : null,
    product.rise ? `${product.rise} rise` : null,
    product.stretch,
  ]
    .filter(Boolean)
    .join(" · ");

  const tabs: ProductTab[] = [
    ...(product.description
      ? [
          {
            id: "description",
            label: text.descriptionTab,
            content: <p className="whitespace-pre-line">{product.description}</p>,
          },
        ]
      : []),
    {
      id: "details",
      label: text.detailsTab,
      content: (
        <>
          <ul className="grid list-disc gap-1 pl-5">
            {product.fit ? <li>Fit: {product.fit}</li> : null}
            {product.rise ? <li>Rise: {product.rise}</li> : null}
            {product.stretch ? <li>Stretch: {product.stretch}</li> : null}
            {product.fabric ? <li>Fabric: {product.fabric}</li> : null}
            <li>SKU: {product.sku}</li>
          </ul>
          {product.careDetails ? (
            <p className="mt-4 whitespace-pre-line">{product.careDetails}</p>
          ) : null}
        </>
      ),
    },
    {
      id: "delivery",
      label: text.deliveryTab,
      content: (
        <>
          <ul className="grid list-disc gap-1 pl-5">
            <li>
              UK standard delivery: {formatPence(settings.standardDeliveryFee)}
              {settings.freeDeliveryThreshold > 0
                ? `, free on orders over ${formatPence(settings.freeDeliveryThreshold)}`
                : ""}
            </li>
            <li>UK express delivery: {formatPence(settings.expressDeliveryFee)}</li>
            {settings.dispatchInfo ? <li>{settings.dispatchInfo}</li> : null}
            <li>
              You have {settings.returnsDays} days from delivery to cancel and return your order (UK
              Consumer Contracts Regulations).
            </li>
          </ul>
          <Link
            href="/pages/delivery-returns"
            className="mt-4 inline-block text-primary underline underline-offset-4"
          >
            Delivery and returns details
          </Link>
        </>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <JsonLd
        data={productJsonLd({
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          description: product.description,
          brand: settings.storeName,
          fabric: product.fabric,
          images: product.images.map((i) => cloudinaryUrl(i.url, 1200)),
          variants: product.variants.map((v) => ({
            sku: v.sku,
            stock: v.stock,
            size: v.size.label,
            colour: v.colour.name,
            price: v.priceOverride ?? product.salePrice ?? product.basePrice,
          })),
        })}
      />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <SetFloatingWhatsAppMessage
        message={`Hi, I have a question about ${product.name} (${getSiteUrl()}/products/${product.slug})`}
      />
      <div className="mb-4">
        <Breadcrumbs items={crumbs} />
      </div>

      <ProductPurchase
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          basePrice: product.basePrice,
          salePrice: product.salePrice,
          images: product.images,
          variants: product.variants,
          image: product.images[0]?.url ?? null,
        }}
        lowStockThreshold={settings.lowStockThreshold}
        priceNote={text.priceNote}
        labels={{
          addToBasket: text.addToBasket,
          whatsappButton: text.whatsappButton,
          soldOut: text.soldOut,
        }}
        header={
          <>
            <p className="eyebrow">{eyebrow || product.category.name}</p>
            <h1 className="mt-2 text-3xl leading-tight font-bold md:text-4xl">{product.name}</h1>
          </>
        }
        sizeChartTrigger={
          product.sizeChart && chart ? (
            <SizeChartDialog
              name={product.sizeChart.name}
              chart={chart}
              notes={product.sizeChart.notes}
            />
          ) : (
            <Link
              href="/pages/size-guide"
              className="text-sm text-primary underline underline-offset-4"
            >
              Size guide
            </Link>
          )
        }
      >
        <ProductMeta
          name={product.name}
          url={`${getSiteUrl()}/products/${product.slug}`}
          categories={[
            product.category,
            ...(product.category.parent ? [product.category.parent] : []),
          ]}
          tags={product.tags}
          showShare={text.showShare}
        />
      </ProductPurchase>

      <div className="mt-16">
        <ProductTabs tabs={tabs} />
      </div>

      {related.length ? (
        <section className="mt-16" aria-labelledby="related">
          <h2 id="related" className="mb-6 text-2xl font-bold">
            {text.relatedHeading}
          </h2>
          <ProductGrid products={related} />
        </section>
      ) : null}
    </div>
  );
}
