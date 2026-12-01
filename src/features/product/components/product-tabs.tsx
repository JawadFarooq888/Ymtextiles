"use client";

import { Tabs } from "radix-ui";

export interface ProductTab {
  id: string;
  label: string;
  content: React.ReactNode;
}

/** Tabbed details under the product. All tabs stay in the page so search engines can read them. */
export function ProductTabs({ tabs }: { tabs: ProductTab[] }) {
  return (
    <Tabs.Root defaultValue={tabs[0]?.id} className="rounded-xl bg-white shadow-lg">
      <Tabs.List aria-label="Product information" className="flex flex-wrap border-b px-3 md:px-6">
        {tabs.map((t) => (
          <Tabs.Trigger
            key={t.id}
            value={t.id}
            className="-mb-px min-h-14 border-t-2 border-transparent px-4 font-sans text-sm font-bold text-brand-body hover:text-primary data-[state=active]:border-primary data-[state=active]:text-brand-azure-dark"
          >
            {t.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((t) => (
        <Tabs.Content
          key={t.id}
          value={t.id}
          forceMount
          className="p-6 leading-relaxed data-[state=inactive]:hidden md:p-10"
        >
          {t.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
