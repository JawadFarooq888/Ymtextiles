"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";
import type { MenuItem } from "@/features/catalog/collections";
import { cn } from "@/lib/utils";

type NavLink = { label: string; href: string };

/**
 * Desktop navigation: Home, a "Shop" drop-down whose categories fly out to the
 * side, then the information pages. Menus open on hover or from their buttons.
 */
export function DesktopNav({
  shop,
  links,
  homeLabel,
  shopLabel,
}: {
  shop: MenuItem[];
  links: NavLink[];
  homeLabel: string;
  shopLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [flyout, setFlyout] = useState<string | null>(null);
  const pathname = usePathname();
  const itemRef = useRef<HTMLLIElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const close = useCallback(() => {
    clearTimeout(closeTimer.current);
    setOpen(false);
    setFlyout(null);
  }, []);

  useEffect(close, [pathname, close]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (itemRef.current?.contains(document.activeElement)) toggleRef.current?.focus();
      close();
    };
    const onClick = (e: MouseEvent) => {
      if (!itemRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open, close]);

  const show = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hideSoon = () => {
    closeTimer.current = setTimeout(close, 150);
  };

  const isShop = pathname.startsWith("/collections") || pathname.startsWith("/products");
  const topLink = (active: boolean) =>
    cn(
      "flex min-h-11 items-center px-2.5 whitespace-nowrap transition-colors hover:text-primary xl:px-3.5",
      active ? "text-primary" : "text-brand-ink",
    );

  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center">
        <li>
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={topLink(pathname === "/")}
          >
            {homeLabel}
          </Link>
        </li>
        <li
          ref={itemRef}
          className="relative flex items-center"
          onMouseEnter={show}
          onMouseLeave={hideSoon}
          onBlur={(e) => {
            // Close when the keyboard moves focus somewhere else.
            const next = e.relatedTarget as Node | null;
            if (next && !e.currentTarget.contains(next)) close();
          }}
        >
          <Link href="/collections/all" className={cn(topLink(isShop), "pr-0 xl:pr-0")}>
            {shopLabel}
          </Link>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-label="Show Shop menu"
            onClick={(e) => {
              // A mouse click arrives after hover has already opened the menu: keep it open.
              if (open && e.detail === 0) close();
              else show();
            }}
            className="flex size-8 items-center justify-center text-brand-ink hover:text-primary"
          >
            <ChevronDownIcon className={cn("size-4 transition", open && "rotate-180")} />
          </button>
          {open ? (
            <ul
              data-animate="up"
              className="anim-load absolute top-full left-0 z-50 w-64 border-t-2 border-primary bg-white py-1 shadow-xl [--duration:0.25s]"
            >
              {shop.map((item) => {
                const hasChildren = item.children.length > 0;
                const expanded = flyout === item.label;
                return (
                  <li
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setFlyout(hasChildren ? item.label : null)}
                  >
                    <div className="flex items-center">
                      <Link
                        href={item.href}
                        onClick={close}
                        className={cn(
                          "flex min-h-12 flex-1 items-center px-4 uppercase hover:text-primary",
                          item.highlight ? "text-brand-sale" : "text-brand-ink",
                        )}
                      >
                        {item.label}
                      </Link>
                      {hasChildren ? (
                        <button
                          type="button"
                          aria-expanded={expanded}
                          aria-label={`Show ${item.label} sub-categories`}
                          onClick={(e) => setFlyout(expanded && e.detail === 0 ? null : item.label)}
                          className="flex size-12 items-center justify-center text-brand-ink hover:text-primary"
                        >
                          <ChevronRightIcon className="size-4" />
                        </button>
                      ) : null}
                    </div>
                    {hasChildren && expanded ? (
                      <ul
                        data-animate="fade"
                        className="anim-load absolute top-0 left-full w-60 border-t-2 border-primary bg-white py-1 shadow-xl [--duration:0.25s]"
                      >
                        <li>
                          <Link
                            href={item.href}
                            onClick={close}
                            className="flex min-h-11 items-center px-4 font-bold text-primary hover:underline"
                          >
                            Shop all {item.label}
                          </Link>
                        </li>
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              onClick={close}
                              className="flex min-h-11 items-center px-4 text-brand-ink hover:text-primary"
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
        </li>
        {links.map((l) => (
          <li key={`${l.href}-${l.label}`}>
            <Link
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              className={topLink(pathname === l.href)}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
