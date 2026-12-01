import { getSiteContent } from "@/features/content/get-site-content";
import Image from "next/image";
import Link from "next/link";
import type { CatalogProduct, NavCategory } from "@/features/catalog/types";
import { Price } from "@/features/catalog/components/price";
import { ImagePlaceholder } from "@/features/catalog/components/image-placeholder";
import { getCategoryTree } from "@/features/catalog/queries";
import { animate } from "@/features/motion/animate";
import { cloudinaryUrl } from "@/lib/image";
import { percentOff } from "@/lib/money";

export function ProductCard({
  product,
  categoryName,
  buttonLabel,
  priority = false,
}: {
  product: CatalogProduct;
  categoryName?: string;
  buttonLabel: string;
  priority?: boolean;
}) {
  const [first, second] = product.images;
  const onSale = product.salePrice !== null;

  return (
    <article className="group relative h-full">
      <Link
        href={`/products/${product.slug}`}
        className="flex h-full flex-col rounded-xl text-center focus-visible:outline-2"
      >
        <div className="hover-lift rounded-xl bg-white p-2 shadow-sm">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-white">
            {first ? (
              <>
                <Image
                  src={cloudinaryUrl(first.url, 600)}
                  alt=""
                  fill
                  priority={priority}
                  sizes="(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw"
                  className="object-contain transition duration-500 group-hover:scale-110"
                />
                {second ? (
                  <Image
                    src={cloudinaryUrl(second.url, 600)}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw"
                    className="bg-white object-contain opacity-0 transition duration-500 group-hover:opacity-100"
                  />
                ) : null}
              </>
            ) : (
              <ImagePlaceholder decorative />
            )}
            <div aria-hidden className="absolute top-2 left-2 flex flex-col items-start gap-1">
              {onSale ? (
                <span className="rounded-full bg-brand-sale px-2 py-0.5 font-sans text-[11px] font-bold text-white">
                  -{percentOff(product.basePrice, product.salePrice!)}%
                </span>
              ) : null}
              {product.isNew ? (
                <span className="rounded-full bg-primary px-2 py-0.5 font-sans text-[11px] font-bold text-primary-foreground">
                  New
                </span>
              ) : null}
            </div>
            {!product.inStock ? (
              <span className="absolute inset-x-2 bottom-2 rounded-lg bg-white/95 py-1 text-xs font-bold text-brand-ink">
                Sold out
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex flex-1 flex-col items-center gap-1 px-1 pt-3">
          {categoryName ? (
            <p aria-hidden className="text-xs tracking-wide text-muted-foreground uppercase">
              {categoryName}
            </p>
          ) : null}
          <h3 className="line-clamp-2 font-serif text-base leading-snug text-brand-ink group-hover:text-primary">
            {product.name}
          </h3>
          <div className="[&>p]:justify-center">
            <Price basePrice={product.basePrice} salePrice={product.salePrice} />
          </div>
          {onSale || product.isNew ? (
            <span className="sr-only">
              {[
                onSale ? `${percentOff(product.basePrice, product.salePrice!)}% off` : null,
                product.isNew ? "New in" : null,
              ]
                .filter(Boolean)
                .join(", ")}
            </span>
          ) : null}
          {/* Looks like a button; the whole card is the link. */}
          <span aria-hidden className="mt-auto pt-2">
            <span className="btn-accent min-h-10 px-5 text-sm">{buttonLabel}</span>
          </span>
        </div>
      </Link>
    </article>
  );
}

function categoryNames(nodes: NavCategory[]): [string, string][] {
  return nodes.flatMap((n) => [[n.id, n.name] as [string, string], ...categoryNames(n.children)]);
}

export async function ProductGrid({
  products,
  priorityCount = 0,
}: {
  products: CatalogProduct[];
  priorityCount?: number;
}) {
  const [tree, content] = await Promise.all([getCategoryTree(), getSiteContent()]);
  const names = new Map(categoryNames(tree));
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((p, i) => (
        <li key={p.id} {...animate("up", (i % 4) * 150)}>
          <ProductCard
            product={p}
            categoryName={names.get(p.categoryId)}
            buttonLabel={content.product.cardButton}
            priority={i < priorityCount}
          />
        </li>
      ))}
    </ul>
  );
}
