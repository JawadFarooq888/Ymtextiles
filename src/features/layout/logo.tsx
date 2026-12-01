import { cloudinaryUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

/** The uploaded logo, or the YM monogram above the store name. */
export function Logo({
  name,
  image,
  className,
}: {
  name: string;
  image?: string;
  className?: string;
}) {
  if (image) {
    return (
      // The owner's own logo; its shape is unknown, so only the height is fixed.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={cloudinaryUrl(image, 400)}
        alt={name}
        className={cn("h-12 w-auto max-w-44 object-contain lg:h-16 lg:max-w-56", className)}
      />
    );
  }
  return (
    <span className={cn("flex flex-col items-center leading-none", className)}>
      <svg viewBox="0 0 54 32" aria-hidden className="h-7 w-auto lg:h-10">
        <path className="fill-[#243b7a]" d="M0 2h8l7 11 7-11h8L19 20v10h-8V20Z" />
        <path className="fill-brand-azure" d="M26 30V2h7l7 11 7-11h7v28h-7V15l-7 10-7-10v15Z" />
      </svg>
      <span className="mt-1 font-heading text-xs font-bold tracking-[0.14em] whitespace-nowrap text-[#243b7a] uppercase lg:text-base">
        {name}
      </span>
    </span>
  );
}
