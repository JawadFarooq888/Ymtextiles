import { z } from "zod";

/**
 * Everything on the storefront that the owner can change in Admin → Website content.
 *
 * Each field has a default here. Only values the owner has changed are stored
 * (Settings.content), so "reset" simply removes the stored value. To make a new
 * piece of text editable, add a field here and read it where it is shown.
 *
 * In any text, {store} becomes the store name and {tagline} the footer tagline.
 */

export interface NavItem {
  label: string;
  href: string;
}

export interface CardItem {
  title: string;
  text: string;
  button: string;
  href: string;
}

interface Base {
  label: string;
  hint?: string;
}
type TextField = Base & { type: "text" | "textarea"; default: string; optional: boolean };
type LinkField = Base & { type: "link"; default: string; optional: boolean };
type ImageField = Base & { type: "image"; default: string };
type VideoField = Base & { type: "video"; default: string };
type ToggleField = Base & { type: "toggle"; default: boolean };
type LinksField = Base & { type: "links"; default: NavItem[] };
type CardsField = Base & { type: "cards"; default: CardItem[] };

export type ContentField =
  TextField | LinkField | ImageField | VideoField | ToggleField | LinksField | CardsField;

export interface ContentGroup {
  title: string;
  description: string;
  fields: Record<string, ContentField>;
}

type Options = { hint?: string; optional?: boolean };

const text = (label: string, value: string, o: Options = {}): TextField => ({
  type: "text",
  label,
  default: value,
  hint: o.hint,
  optional: o.optional ?? false,
});
const area = (label: string, value: string, o: Options = {}): TextField => ({
  ...text(label, value, o),
  type: "textarea",
});
const link = (label: string, value: string, o: Options = {}): LinkField => ({
  type: "link",
  label,
  default: value,
  hint: o.hint,
  optional: o.optional ?? false,
});
const image = (label: string, hint: string, value = ""): ImageField => ({
  type: "image",
  label,
  hint,
  default: value,
});
const video = (label: string, hint: string, value = ""): VideoField => ({
  type: "video",
  label,
  hint,
  default: value,
});
const toggle = (label: string, value = true, hint?: string): ToggleField => ({
  type: "toggle",
  label,
  default: value,
  hint,
});
const links = (label: string, value: NavItem[], hint?: string): LinksField => ({
  type: "links",
  label,
  default: value,
  hint,
});
const cards = (label: string, value: CardItem[], hint?: string): CardsField => ({
  type: "cards",
  label,
  default: value,
  hint,
});

const EMPTY_HIDES = "Leave empty to hide.";
const PHOTO_HINT = "Replace it with your own photo, or remove it to hide.";
const AUTO_IMAGE = "Leave empty to use a banner or category picture automatically.";

export const CONTENT_GROUPS = {
  header: {
    title: "Header and menu",
    description: "Logo, menu words, menu links and the top-right button.",
    fields: {
      logo: image("Logo", "Leave empty to use the built-in YM logo. A wide PNG works best."),
      homeLabel: text('Word for "Home"', "Home"),
      shopLabel: text('Word for "Shop"', "Shop", {
        hint: "The drop-down under it lists your categories (Admin → Categories).",
      }),
      menuLinks: links(
        "Menu links after Shop",
        [
          { label: "About Us", href: "/pages/about" },
          { label: "Contact us", href: "/pages/contact" },
          { label: "FAQs", href: "/pages/faqs" },
        ],
        "Add, remove or reorder. Links to hidden pages are left out.",
      ),
      buttonLabel: text("Button on the right", "Contact Us", {
        optional: true,
        hint: EMPTY_HIDES,
      }),
      buttonLink: link("Button link", "/pages/contact"),
    },
  },
  homeIntro: {
    title: "Home: top cards and introduction",
    description: "The three cards under the slider and the introduction with a picture.",
    fields: {
      showCards: toggle("Show the three category cards", true, "Your first three categories."),
      cardText: text(
        "Card text when a category has no description",
        "Browse every colour and size.",
      ),
      cardLink: text("Card link words", "Discover more"),
      show: toggle("Show the introduction"),
      eyebrow: text("Small heading", "{store}", { optional: true }),
      heading: text("Heading", "Your style, your colour, your size."),
      text: area(
        "Text",
        "{tagline} Choose your colour and size, then order online or on WhatsApp.",
        {
          optional: true,
        },
      ),
      button: text("Button", "Discover more", { optional: true, hint: EMPTY_HIDES }),
      buttonLink: link("Button link", "/pages/about"),
      image: image("Picture", AUTO_IMAGE),
    },
  },
  homeVideo: {
    title: "Home: company video",
    description: "A video that plays by itself without sound and repeats. Visitors can pause it.",
    fields: {
      show: toggle("Show the video"),
      eyebrow: text("Small heading", "Our story", { optional: true }),
      heading: text("Heading", "From fabric to your door"),
      text: area(
        "Text",
        "From the cotton field to your door: how clothing is made, stored, shipped and delivered.",
        { optional: true },
      ),
      video: video(
        "Video",
        "MP4 or WebM, up to 60 MB. It plays without sound and repeats. Remove it to hide the section.",
        "https://res.cloudinary.com/v8zxnaci/video/upload/v1796155628/ym-textiles/video/ym-textiles-story.mp4",
      ),
      poster: image(
        "Picture shown before the video plays",
        "Leave empty to show the first frame.",
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796155630/ym-textiles/video/ym-textiles-story-poster.jpg",
      ),
    },
  },
  homeCategories: {
    title: "Home: categories and wide picture",
    description: "Category tiles and the wide picture below them.",
    fields: {
      showTiles: toggle("Show category tiles"),
      tilesHeading: text("Tiles heading", "Our Categories"),
      showBand: toggle("Show the wide picture"),
      bandEyebrow: text("Wide picture: small heading", "", { optional: true }),
      bandTitle: text("Wide picture: heading", "Browse the whole range"),
      bandText: area(
        "Wide picture: text",
        "Filter by size, colour and price to find what you need.",
        {
          optional: true,
        },
      ),
      bandButton: text("Wide picture: button", "Shop all products"),
      bandLink: link("Wide picture: button link", "/collections/all"),
      bandImage: image("Wide picture: image", AUTO_IMAGE),
    },
  },
  homeWhy: {
    title: "Home: Why us and how to choose",
    description: "The four points are edited in Admin → Settings. Everything else is here.",
    fields: {
      showWhy: toggle('Show "Why choose us"'),
      whyEyebrow: text("Why us: small heading", "Why choose us", { optional: true }),
      whyHeading: text("Why us: heading", "Why {store}"),
      showGuide: toggle("Show the four-step guide"),
      eyebrow: text("Guide: small heading", "How to choose", { optional: true }),
      heading: text("Guide: heading", "Find Your Style"),
      intro: text("Guide: introduction", "Four quick steps to the right piece for you.", {
        optional: true,
      }),
      step1Title: text("Step 1 title", "Pick a category"),
      step1Text: area("Step 1 text", "Shop {categories}.", {
        hint: "{categories}, {colourCount} and {sizes} are filled in from your catalogue.",
      }),
      step2Title: text("Step 2 title", "Choose your colour"),
      step2Text: area(
        "Step 2 text",
        "{colourCount} colours to filter by. Photos change with the colour you pick.",
      ),
      step3Title: text("Step 3 title", "Select your size"),
      step3Text: area("Step 3 text", "Sizes listed: {sizes}."),
      step4Title: text("Step 4 title", "Ask before you order"),
      step4Text: area("Step 4 text", "Unsure about size or colour? Message us on WhatsApp."),
      button: text("Guide button", "Open the size guide", { optional: true, hint: EMPTY_HIDES }),
      buttonLink: link("Guide button link", "/pages/size-guide"),
      image: image("Guide picture", "Leave empty to use a product photo."),
    },
  },
  homeProducts: {
    title: "Home: product sections",
    description:
      "Choose which products appear using New, Best seller and Featured on each product.",
    fields: {
      showNew: toggle("Show new arrivals"),
      newHeading: text("New arrivals heading", "New arrivals"),
      showBest: toggle("Show best sellers"),
      bestHeading: text("Best sellers heading", "Best sellers"),
      showFeatured: toggle("Show featured products"),
      featuredHeading: text("Featured heading", "Featured products"),
      viewAll: text('"View all" words', "View all"),
      showCollection: toggle("Show the sliding product row"),
      collectionHeading: text("Sliding row heading", "Our Collection"),
    },
  },
  homeBottom: {
    title: "Home: lower sections",
    description: "Second wide picture, questions and guide cards.",
    fields: {
      showBand: toggle("Show the second wide picture"),
      bandEyebrow: text("Wide picture: small heading", "About us", { optional: true }),
      bandTitle: text("Wide picture: heading", "Clothing for work, sport and every day"),
      bandText: area("Wide picture: text", "{tagline}", { optional: true }),
      bandButton: text("Wide picture: button", "Read more"),
      bandLink: link("Wide picture: button link", "/pages/about"),
      bandImage: image("Wide picture: image", AUTO_IMAGE),
      showFaqs: toggle("Show questions and answers", true, "Edit them in Admin → Pages → FAQs."),
      faqHeading: text("Questions heading", "FAQs"),
      showGuides: toggle("Show guide cards"),
      guidesHeading: text("Guide cards heading", "Helpful Guides"),
      guides: cards("Guide cards", [
        {
          title: "Size Guide",
          text: "How to measure yourself and choose a clothing size.",
          button: "Read more",
          href: "/pages/size-guide",
        },
        {
          title: "Delivery & Returns",
          text: "UK delivery options and our returns policy.",
          button: "Read more",
          href: "/pages/delivery-returns",
        },
        {
          title: "About {store}",
          text: "{tagline}",
          button: "Read more",
          href: "/pages/about",
        },
      ]),
    },
  },
  help: {
    title: '"Need more help?" cards',
    description: "Shown at the bottom of the home page, listings and information pages.",
    fields: {
      show: toggle("Show this section"),
      heading: text("Heading", "Need more help?"),
      text: text("Text", "We are happy to help you find the right item.", { optional: true }),
      cards: cards(
        "Cards",
        [
          {
            title: "Customer Service",
            text: "For a quick answer about fit, size or delivery, chat with us on WhatsApp.",
            button: "Chat now",
            href: "whatsapp",
          },
          {
            title: "Send Message",
            text: "Have a question about your order or a product? Write to us.",
            button: "Contact us",
            href: "/pages/contact",
          },
          { title: "About", text: "{tagline}", button: "Discover more", href: "/pages/about" },
        ],
        'Use the link "whatsapp" to open a WhatsApp chat.',
      ),
    },
  },
  footer: {
    title: "Footer",
    description: "Contact details and social links come from Admin → Settings.",
    fields: {
      contactHeading: text("Contact column heading", "Get in touch"),
      linksHeading: text("Links column heading", "Quick Links"),
      extraLinks: links("Extra footer links", [], "Added after the automatic links."),
      newsletterHeading: text("Newsletter heading", "Newsletter"),
      newsletterText: text(
        "Newsletter text",
        "Be the first to hear about new arrivals and offers. No spam.",
        { optional: true },
      ),
      newsletterButton: text("Newsletter button", "Sign up"),
      newsletterConsent: area(
        "Newsletter consent wording",
        "I'd like to receive emails about new arrivals and offers. Unsubscribe at any time.",
        { hint: "A link to the privacy policy is added after it." },
      ),
      newsletterThanks: text("Thank-you message", "Thank you! You're on the list."),
      bottomNote: text("Bottom line", "All prices in GBP and include VAT.", { optional: true }),
    },
  },
  product: {
    title: "Product pages and cards",
    description: "Buttons and headings used around products.",
    fields: {
      cardButton: text("Button on product cards", "View options"),
      priceNote: text("Note under the price", "Price includes VAT.", { optional: true }),
      addToBasket: text('"Add to basket" button', "Add to basket"),
      whatsappButton: text("WhatsApp button", "Order on WhatsApp"),
      soldOut: text(
        "Sold out message",
        "This product is sold out. Message us on WhatsApp to ask about restocks.",
      ),
      showShare: toggle("Show share buttons"),
      descriptionTab: text("First tab", "Description"),
      detailsTab: text("Second tab", "Fit, fabric and care"),
      deliveryTab: text("Third tab", "Delivery and returns"),
      relatedHeading: text("Related products heading", "Related products"),
    },
  },
  listing: {
    title: "Shop, search and basket pages",
    description:
      "Headings and messages. Category names and descriptions are in Admin → Categories.",
    fields: {
      eyebrow: text("Small word above category titles", "Shop", { optional: true }),
      bannerImage: image(
        "Picture behind page titles",
        "Used on information, search and basket pages. Leave empty to use a banner picture.",
      ),
      newTitle: text("New In: title", "New In"),
      newText: text("New In: text", "The latest arrivals, freshly stocked in the UK.", {
        optional: true,
      }),
      saleTitle: text("Sale: title", "Sale"),
      saleText: text("Sale: text", "Reduced prices while stock lasts.", { optional: true }),
      bestTitle: text("Best Sellers: title", "Best Sellers"),
      bestText: text("Best Sellers: text", "Customer favourites.", { optional: true }),
      allTitle: text("All products: title", "All products"),
      allText: text("All products: text", "Everything currently in stock and on its way.", {
        optional: true,
      }),
      emptyTitle: text("No results: heading", "No products match these filters"),
      emptyText: text("No results: text", "Try removing a filter, or browse everything."),
      searchTitle: text("Search page title", "Search"),
      searchPlaceholder: text("Search box hint", "Try hoodie, jacket, black..."),
      searchEmpty: text(
        "Nothing found message",
        "Nothing found. Try another word, such as a product (hoodie, jacket, scrubs) or a colour (black, navy).",
      ),
      basketTitle: text("Basket page title", "Your basket"),
    },
  },
  contact: {
    title: "Contact page",
    description: "Page text is in Admin → Pages; contact details in Admin → Settings.",
    fields: {
      formHeading: text("Form heading", "Send us a Message"),
      sendButton: text("Send button", "Send"),
      thanks: text(
        "Message sent",
        "Thank you! Your message has been sent. We will reply by email.",
      ),
      privacyNote: text("Privacy note", "We use these details only to reply to you.", {
        optional: true,
      }),
      mapButton: text("Map button", "Show map"),
      mapNote: text("Map note", "The map is provided by Google, which may set cookies.", {
        optional: true,
      }),
    },
  },
  aboutPage: {
    title: "About page: pictures",
    description:
      "The picture sections on the About page. The text above them is in Admin → Pages → About.",
    fields: {
      show: toggle("Show the picture sections"),
      bannerImage: image(
        "Picture behind the page title",
        "Remove it to use the same picture as other information pages.",
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151246/ym-textiles/about/about-banner.jpg",
      ),
      photoLabel: text("Words written on each photo", "{store}", {
        optional: true,
        hint: EMPTY_HIDES,
      }),
      button: text("Button under each section", "Contact us", {
        optional: true,
        hint: EMPTY_HIDES,
      }),
      buttonLink: link("Button link", "/pages/contact"),
      note: text("Note under the sections", "Photos are for illustration.", {
        optional: true,
        hint: "Keep a note like this while the photos are not of your own premises.",
      }),
      section1Heading: text("Section 1: heading", "Production", {
        optional: true,
        hint: "Leave empty to hide this section.",
      }),
      section1Text: area(
        "Section 1: text",
        "Good clothing starts with good cloth. Yarn is knitted or woven into fabric, then finished so it is ready to be cut.",
        { optional: true },
      ),
      section1Image1: image(
        "Section 1: photo 1",
        PHOTO_HINT,
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151252/ym-textiles/about/about-production-1.jpg",
      ),
      section1Image2: image(
        "Section 1: photo 2",
        PHOTO_HINT,
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151257/ym-textiles/about/about-production-2.jpg",
      ),
      section2Heading: text("Section 2: heading", "Fabric and cutting", {
        optional: true,
        hint: "Leave empty to hide this section.",
      }),
      section2Text: area(
        "Section 2: text",
        "Fabric is chosen for the job it has to do, then laid out and cut to pattern so that each size comes out consistent.",
        { optional: true },
      ),
      section2Image1: image(
        "Section 2: photo 1",
        PHOTO_HINT,
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151264/ym-textiles/about/about-cutting-1.jpg",
      ),
      section2Image2: image(
        "Section 2: photo 2",
        PHOTO_HINT,
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151267/ym-textiles/about/about-cutting-2.jpg",
      ),
      section3Heading: text("Section 3: heading", "Stitching", {
        optional: true,
        hint: "Leave empty to hide this section.",
      }),
      section3Text: area(
        "Section 3: text",
        "The cut pieces are sewn together. Neat, strong seams help a garment keep its shape through wear and washing.",
        { optional: true },
      ),
      section3Image1: image(
        "Section 3: photo 1",
        PHOTO_HINT,
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151272/ym-textiles/about/about-stitching-1.jpg",
      ),
      section3Image2: image(
        "Section 3: photo 2",
        PHOTO_HINT,
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151276/ym-textiles/about/about-stitching-2.jpg",
      ),
      section4Heading: text("Section 4: heading", "Printing", {
        optional: true,
        hint: "Leave empty to hide this section.",
      }),
      section4Text: area(
        "Section 4: text",
        "Screen printing is a common way to add names, logos and designs to clothing, giving a team a matching look.",
        { optional: true },
      ),
      section4Image1: image(
        "Section 4: photo 1",
        PHOTO_HINT,
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151279/ym-textiles/about/about-printing-1.jpg",
      ),
      section4Image2: image(
        "Section 4: photo 2",
        PHOTO_HINT,
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151283/ym-textiles/about/about-printing-2.jpg",
      ),
      section5Heading: text("Section 5: heading", "Warehouse and dispatch", {
        optional: true,
        hint: "Leave empty to hide this section.",
      }),
      section5Text: area(
        "Section 5: text",
        "Finished items are stored by style, colour and size, ready to be picked, packed and sent to you.",
        { optional: true },
      ),
      section5Image1: image(
        "Section 5: photo 1",
        PHOTO_HINT,
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151285/ym-textiles/about/about-warehouse-1.jpg",
      ),
      section5Image2: image(
        "Section 5: photo 2",
        PHOTO_HINT,
        "https://res.cloudinary.com/v8zxnaci/image/upload/v1796151287/ym-textiles/about/about-warehouse-2.jpg",
      ),
    },
  },
  messages: {
    title: "Messages and sharing",
    description: "Cookie banner, missing-page message, WhatsApp message and sharing picture.",
    fields: {
      cookieTitle: text("Cookie banner title", "Cookies"),
      cookieText: area(
        "Cookie banner text",
        "We use essential storage to run the shop (for example your basket). With your permission we also use analytics cookies to see which pages are useful.",
        { hint: "A link to the cookie policy is added after it." },
      ),
      whatsappQuestion: text("WhatsApp button message", "Hi {store}, I have a question."),
      notFoundTitle: text("Missing page: heading", "We couldn't find that page"),
      notFoundText: text(
        "Missing page: text",
        "It may have moved, or the product may no longer be available.",
      ),
      shareLine: text("Sharing picture: line", "Clothing for work, sport and every day"),
      shareTags: text("Sharing picture: label", "Hoodies · Jackets · Tracksuits · Work wear", {
        optional: true,
      }),
    },
  },
} satisfies Record<string, ContentGroup>;

export type GroupId = keyof typeof CONTENT_GROUPS;

type ValueOf<F> = F extends { type: "toggle" }
  ? boolean
  : F extends { type: "links" }
    ? NavItem[]
    : F extends { type: "cards" }
      ? CardItem[]
      : string;

export type SiteContent = {
  [G in GroupId]: {
    [K in keyof (typeof CONTENT_GROUPS)[G]["fields"]]: ValueOf<
      (typeof CONTENT_GROUPS)[G]["fields"][K]
    >;
  };
};

export type ContentValue = string | boolean | NavItem[] | CardItem[];

export const isGroupId = (value: string): value is GroupId => Object.hasOwn(CONTENT_GROUPS, value);

// ---------- validation ----------

/** Links may point inside the shop or to https, email or phone. Never "javascript:" and the like. */
const SAFE_LINK = /^(\/(?!\/)|https:\/\/|mailto:|tel:)/;
const isSafeLink = (v: string) => SAFE_LINK.test(v) && !/\s/.test(v);
const LINK_HELP = "Start with / (a shop page), https://, mailto: or tel:";
const href = z.string().trim().max(300).refine(isSafeLink, LINK_HELP);
const shortText = (max: number) =>
  z.string().trim().min(1, "Required").max(max, `Keep it under ${max} characters`);

export function fieldSchema(field: ContentField): z.ZodType<ContentValue> {
  switch (field.type) {
    case "toggle":
      return z.boolean();
    case "text":
    case "textarea": {
      const max = field.type === "text" ? 200 : 600;
      return field.optional
        ? z.string().trim().max(max, `Keep it under ${max} characters`)
        : shortText(max);
    }
    case "link":
      return field.optional ? z.union([z.literal(""), href]) : href;
    case "image":
      // Pictures are uploaded to Cloudinary, the only image host the shop allows.
      return z
        .string()
        .trim()
        .max(500)
        .refine((v) => v === "" || v.startsWith("https://res.cloudinary.com/"), "Upload a picture");
    case "video":
      // Videos are uploaded to Cloudinary, the only host the shop allows.
      return z
        .string()
        .trim()
        .max(500)
        .refine(
          (v) => v === "" || /^https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\//.test(v),
          "Upload a video",
        );
    case "links":
      return z.array(z.object({ label: shortText(40), href })).max(12, "12 links at most");
    case "cards":
      return z
        .array(
          z.object({
            title: shortText(60),
            text: z.string().trim().max(240, "Keep it under 240 characters"),
            button: shortText(40),
            href: z.union([z.literal("whatsapp"), href]),
          }),
        )
        .max(6, "6 cards at most");
  }
}

// ---------- reading ----------

type Stored = Record<string, Record<string, unknown>>;

export function asStored(value: unknown): Stored {
  const parsed = z.record(z.string(), z.record(z.string(), z.unknown())).safeParse(value);
  return parsed.success ? parsed.data : {};
}

/** The values to show: the owner's where valid, otherwise the default. */
export function resolveContent(stored: unknown): SiteContent {
  const saved = asStored(stored);
  return Object.fromEntries(
    Object.entries(CONTENT_GROUPS as Record<string, ContentGroup>).map(([groupId, group]) => [
      groupId,
      Object.fromEntries(
        Object.entries(group.fields).map(([key, field]) => {
          const value = saved[groupId]?.[key];
          const parsed = value === undefined ? null : fieldSchema(field).safeParse(value);
          return [key, parsed?.success ? parsed.data : field.default];
        }),
      ),
    ]),
  ) as SiteContent;
}

/** Replace {placeholders} in every string. Unknown ones are left as written. */
export function fillPlaceholders<T>(value: T, words: Record<string, string>): T {
  if (typeof value === "string") {
    return value.replace(/\{(\w+)\}/g, (all, key: string) => words[key] ?? all) as T;
  }
  if (Array.isArray(value)) return value.map((v) => fillPlaceholders(v, words)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, fillPlaceholders(v, words)]),
    ) as T;
  }
  return value;
}
