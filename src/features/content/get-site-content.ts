import "server-only";
import { fillPlaceholders, resolveContent } from "@/features/content/site-content";
import { getSettings } from "@/lib/settings";

/** The storefront's editable text and pictures, ready to show. Cached with Settings. */
export async function getSiteContent() {
  const settings = await getSettings();
  return fillPlaceholders(resolveContent(settings.content), {
    store: settings.storeName,
    tagline: settings.footerTagline,
  });
}
