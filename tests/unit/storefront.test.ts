import { describe, expect, it } from "vitest";
import { SYSTEM_PAGES } from "@/features/content/defaults";
import { parseFaqs } from "@/features/content/faq";
import { formatPhone } from "@/lib/uk";
import { filledIn } from "@/lib/utils";

describe("FAQ page text", () => {
  it("splits headings into questions and answers", () => {
    expect(
      parseFaqs("Intro\r\n## One?\r\nYes.\r\n\r\nMore.\r\n## Two?\r\n- a\r\n## Empty?"),
    ).toEqual([
      { question: "One?", answer: "Yes.\n\nMore." },
      { question: "Two?", answer: "- a" },
    ]);
  });

  it("gives nothing for text without questions", () => {
    expect(parseFaqs("Just a paragraph.")).toEqual([]);
  });

  it("can read the built-in FAQ page", () => {
    const page = SYSTEM_PAGES.find((p) => p.slug === "faqs");
    expect(parseFaqs(page?.body ?? "").length).toBeGreaterThanOrEqual(5);
  });
});

describe("contact details", () => {
  it("formats UK and other WhatsApp numbers", () => {
    expect(formatPhone("447123456789")).toBe("+44 7123 456789");
    expect(formatPhone("923001234567")).toBe("+923001234567");
  });

  it("hides settings that are still placeholders", () => {
    expect(filledIn("[UK ADDRESS]")).toBeNull();
    expect(filledIn("  ")).toBeNull();
    expect(filledIn(null)).toBeNull();
    expect(filledIn("1 High Street, London")).toBe("1 High Street, London");
  });
});
