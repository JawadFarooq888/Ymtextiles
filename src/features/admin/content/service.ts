import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { UserError } from "@/features/admin/action-result";
import {
  CONTENT_GROUPS,
  asStored,
  type ContentGroup,
  type ContentValue,
  type GroupId,
} from "@/features/content/site-content";

export async function getStoredContent() {
  const row = await db.settings.findUnique({ where: { id: 1 }, select: { content: true } });
  return asStored(row?.content);
}

/**
 * Save one group. Values equal to the default are not stored, so those fields keep
 * following the default.
 */
export async function saveContentGroup(groupId: GroupId, values: Record<string, ContentValue>) {
  const group: ContentGroup = CONTENT_GROUPS[groupId];
  const changed = Object.fromEntries(
    Object.entries(values).filter(
      ([key, value]) => JSON.stringify(value) !== JSON.stringify(group.fields[key]?.default),
    ),
  );
  await db.$transaction(async (tx) => {
    const row = await tx.settings.findUnique({ where: { id: 1 }, select: { content: true } });
    if (!row) throw new UserError("Save the Settings page first.");
    const stored = asStored(row.content);
    if (Object.keys(changed).length) stored[groupId] = changed;
    else delete stored[groupId];
    await tx.settings.update({
      where: { id: 1 },
      data: {
        content: Object.keys(stored).length ? (stored as Prisma.InputJsonValue) : Prisma.DbNull,
      },
    });
  });
}
