"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/features/auth/guard";
import { TAGS } from "@/lib/cache-tags";
import {
  CONTENT_GROUPS,
  fieldSchema,
  isGroupId,
  type ContentGroup,
  type ContentValue,
} from "@/features/content/site-content";
import { saveContentGroup } from "@/features/admin/content/service";
import { fail, fromUnknownError, ok, type ActionResult } from "@/features/admin/action-result";

export async function saveContentAction(groupId: unknown, input: unknown): Promise<ActionResult> {
  await requireAdmin();
  if (typeof groupId !== "string" || !isGroupId(groupId)) return fail("Unknown section");
  if (!input || typeof input !== "object") return fail("Nothing to save");

  const group: ContentGroup = CONTENT_GROUPS[groupId];
  const values: Record<string, ContentValue> = {};
  const fieldErrors: Record<string, string[]> = {};
  for (const [key, field] of Object.entries(group.fields)) {
    const parsed = fieldSchema(field).safeParse((input as Record<string, unknown>)[key]);
    if (parsed.success) values[key] = parsed.data;
    else {
      const issue = parsed.error.issues[0];
      // For lists, say which row is wrong.
      const row = typeof issue?.path[0] === "number" ? `Row ${issue.path[0] + 1}: ` : "";
      fieldErrors[key] = [`${row}${issue?.message ?? "Please check this"}`];
    }
  }
  const bad = Object.keys(fieldErrors)[0];
  if (bad) {
    return fail(`${group.fields[bad]?.label}: ${fieldErrors[bad]?.[0]}`, fieldErrors);
  }

  try {
    await saveContentGroup(groupId, values);
    revalidateTag(TAGS.settings);
    revalidatePath("/", "layout");
    return ok();
  } catch (error) {
    return fromUnknownError(error, "saveContent");
  }
}
