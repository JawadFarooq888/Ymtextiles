import { describe, expect, it } from "vitest";
import {
  CONTENT_GROUPS,
  fieldSchema,
  fillPlaceholders,
  resolveContent,
  type ContentGroup,
} from "@/features/content/site-content";

describe("website content", () => {
  it("accepts every built-in default", () => {
    for (const [groupId, group] of Object.entries(CONTENT_GROUPS as Record<string, ContentGroup>)) {
      for (const [key, field] of Object.entries(group.fields)) {
        expect(fieldSchema(field).safeParse(field.default).success, `${groupId}.${key}`).toBe(true);
      }
    }
  });

  it("shows the owner's value, and the default when nothing or something broken is stored", () => {
    const content = resolveContent({
      homeIntro: { heading: "Our own heading", show: false, button: "" },
      header: { buttonLink: "javascript:alert(1)", menuLinks: "not a list" },
    });
    expect(content.homeIntro.heading).toBe("Our own heading");
    expect(content.homeIntro.show).toBe(false);
    expect(content.homeIntro.button).toBe(""); // optional: empty hides it
    expect(content.header.buttonLink).toBe("/pages/contact");
    expect(content.header.menuLinks).toHaveLength(3);
    expect(resolveContent(null).footer.linksHeading).toBe("Quick Links");
  });

  it("only allows safe links", () => {
    const schema = fieldSchema(CONTENT_GROUPS.header.fields.menuLinks);
    for (const href of ["/pages/about", "https://example.com", "mailto:a@b.co", "tel:+441234"]) {
      expect(schema.safeParse([{ label: "x", href }]).success, href).toBe(true);
    }
    for (const href of ["javascript:alert(1)", "//evil.example", "http://x.com", "about", ""]) {
      expect(schema.safeParse([{ label: "x", href }]).success, href).toBe(false);
    }
  });

  it("only allows uploaded pictures", () => {
    const schema = fieldSchema(CONTENT_GROUPS.header.fields.logo);
    expect(schema.safeParse("").success).toBe(true);
    expect(schema.safeParse("https://res.cloudinary.com/x/image/upload/a.png").success).toBe(true);
    expect(schema.safeParse("https://example.com/a.png").success).toBe(false);
  });

  it("only allows uploaded videos", () => {
    const schema = fieldSchema(CONTENT_GROUPS.homeVideo.fields.video);
    expect(schema.safeParse("").success).toBe(true);
    expect(schema.safeParse("https://res.cloudinary.com/x/video/upload/v1/a.mp4").success).toBe(
      true,
    );
    for (const bad of [
      "https://res.cloudinary.com/x/image/upload/a.jpg",
      "https://example.com/a.mp4",
      "javascript:alert(1)",
    ]) {
      expect(schema.safeParse(bad).success, bad).toBe(false);
    }
  });

  it("requires words for required fields", () => {
    expect(fieldSchema(CONTENT_GROUPS.product.fields.addToBasket).safeParse("  ").success).toBe(
      false,
    );
  });

  it("fills placeholders everywhere and leaves unknown ones", () => {
    expect(
      fillPlaceholders({ a: "Why {store}", b: [{ c: "{store} {other}" }] }, { store: "Shop" }),
    ).toEqual({ a: "Why Shop", b: [{ c: "Shop {other}" }] });
  });
});
