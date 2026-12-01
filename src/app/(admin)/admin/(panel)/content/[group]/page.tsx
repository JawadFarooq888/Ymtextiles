import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/features/admin/components/page-header";
import { ContentForm } from "@/features/admin/content/content-form";
import { getStoredContent } from "@/features/admin/content/service";
import { CONTENT_GROUPS, isGroupId, resolveContent } from "@/features/content/site-content";
import { requireAdmin } from "@/features/auth/guard";

export const metadata: Metadata = { title: "Website content" };
export const dynamic = "force-dynamic";

export default async function ContentGroupPage({ params }: { params: Promise<{ group: string }> }) {
  await requireAdmin();
  const { group: groupId } = await params;
  if (!isGroupId(groupId)) notFound();
  // Shown as written, with {store} and other placeholders not yet filled in.
  const values = resolveContent(await getStoredContent())[groupId];
  const group = CONTENT_GROUPS[groupId];

  return (
    <>
      <PageHeader
        title={group.title}
        description={`${group.description} {store} shows your store name and {tagline} your footer tagline.`}
        actions={
          <Button asChild variant="outline">
            <Link href="/" target="_blank">
              <ExternalLinkIcon /> View website
            </Link>
          </Button>
        }
      />
      <ContentForm key={groupId} groupId={groupId} initial={values} />
    </>
  );
}
