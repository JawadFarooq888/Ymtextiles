"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDownIcon, MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { MenuItem } from "@/features/catalog/collections";
import { cn } from "@/lib/utils";

type NavLink = { label: string; href: string };

const ROW = "flex min-h-12 items-center";
const SUMMARY =
  "flex min-h-12 cursor-pointer list-none items-center justify-between px-5 uppercase";

export function MobileMenu({
  storeName,
  shop,
  links,
  helpLinks,
  homeLabel,
  shopLabel,
}: {
  storeName: string;
  shop: MenuItem[];
  links: NavLink[];
  helpLinks: NavLink[];
  homeLabel: string;
  shopLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const row = (l: NavLink, className?: string) => (
    <li key={`${l.href}-${l.label}`}>
      <Link
        href={l.href}
        onClick={close}
        className={cn(ROW, "px-5 text-brand-ink uppercase", className)}
      >
        {l.label}
      </Link>
    </li>
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-11 text-primary lg:hidden"
          aria-label="Open menu"
        >
          <MenuIcon className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[85vw] max-w-sm overflow-y-auto bg-white p-0 font-serif"
      >
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="font-heading text-xl tracking-widest uppercase">
            {storeName}
          </SheetTitle>
          <SheetDescription className="sr-only">Shop menu</SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile">
          <ul className="divide-y">
            {row({ label: homeLabel, href: "/" })}
            <li>
              <details className="group/shop">
                <summary className={cn(SUMMARY, "text-brand-ink")}>
                  <span>{shopLabel}</span>
                  <ChevronDownIcon
                    className="size-4 transition group-open/shop:rotate-180"
                    aria-hidden
                  />
                </summary>
                <ul className="divide-y border-t bg-brand-mist">
                  {row({ label: "All products", href: "/collections/all" })}
                  {shop.map((item) =>
                    item.children.length ? (
                      <li key={item.href}>
                        <details className="group/category">
                          <summary className={cn(SUMMARY, "text-brand-ink")}>
                            <span>{item.label}</span>
                            <ChevronDownIcon
                              className="size-4 transition group-open/category:rotate-180"
                              aria-hidden
                            />
                          </summary>
                          <ul className="bg-white pb-2">
                            <li>
                              <Link
                                href={item.href}
                                onClick={close}
                                className={cn(ROW, "px-8 font-bold text-primary")}
                              >
                                Shop all {item.label}
                              </Link>
                            </li>
                            {item.children.map((child) => (
                              <li key={child.href}>
                                <Link href={child.href} onClick={close} className={cn(ROW, "px-8")}>
                                  {child.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </details>
                      </li>
                    ) : (
                      row(item, item.highlight ? "text-brand-sale" : undefined)
                    ),
                  )}
                </ul>
              </details>
            </li>
            {links.map((l) => row(l))}
          </ul>
          <ul className="border-t px-5 py-4">
            {helpLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={close} className="flex min-h-11 items-center">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
