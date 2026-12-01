export { cn } from "cn";

/** A setting the owner has really filled in: empty and "[PLACEHOLDER]" text give null. */
export function filledIn(value: string | null | undefined): string | null {
  const text = value?.trim();
  return text && !/\[[^\]]*\]/.test(text) ? text : null;
}
