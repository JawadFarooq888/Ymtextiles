import { describe, expect, it } from "vitest";
import { bannerPictures } from "@/features/catalog/collections";
import type { CatalogProduct } from "@/features/catalog/types";

const product = (categoryId: string, ...urls: string[]) =>
  ({ categoryId, images: urls.map((url) => ({ url, alt: "" })) }) as unknown as CatalogProduct;

describe("collection banner pictures", () => {
  it("takes one photo from each of the first three products", () => {
    const list = [product("a", "1", "1b"), product("a", "2"), product("a", "3"), product("a", "4")];
    expect(bannerPictures(list)).toEqual(["1", "2", "3"]);
  });

  it("mixes sub-categories", () => {
    const list = [product("a", "a1"), product("a", "a2"), product("b", "b1"), product("c", "c1")];
    expect(bannerPictures(list)).toEqual(["a1", "b1", "c1"]);
  });

  it("uses further photos when there are few products, without repeats", () => {
    const list = [product("a", "1", "2", "3", "4"), product("a", "1")];
    expect(bannerPictures(list)).toEqual(["1", "2", "3"]);
  });

  it("gives nothing for an empty category", () => {
    expect(bannerPictures([])).toEqual([]);
    expect(bannerPictures([product("a")])).toEqual([]);
  });
});
