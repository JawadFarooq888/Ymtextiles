/**
 * Starting text for the information pages. Seeded into the Page table, where the
 * owner edits it in Admin → Pages. Also used as a fallback if a row is missing.
 * Live values (fees, returns days, WhatsApp, email, size charts) are added by the
 * page itself, so they never go out of date.
 */
export interface DefaultPage {
  slug: string;
  title: string;
  metaDescription: string;
  body: string;
  sortOrder: number;
}

const REVIEW = "**[TO BE REVIEWED BY OWNER]**";

export const SYSTEM_PAGES: DefaultPage[] = [
  {
    slug: "size-guide",
    title: "Size Guide",
    metaDescription: "How to measure yourself and choose a clothing size.",
    sortOrder: 1,
    body: `Adult clothing is listed in sizes **S to XXL** and children's clothing by **age**. Sizes differ between styles, so if you are between sizes or unsure, message us on WhatsApp and we will help you choose.

## How to measure

- **Chest:** around the fullest part, with the tape level under your arms.
- **Waist:** around your natural waist, snug but not tight.
- **Hips:** around the fullest part of your hips.
- **Easiest way:** lay a garment that fits you well flat and compare its measurements.`,
  },
  {
    slug: "delivery-returns",
    title: "Delivery & Returns",
    metaDescription: "UK delivery options and our 14-day returns policy.",
    sortOrder: 2,
    body: `## Returns

Under the UK Consumer Contracts Regulations you can cancel your order within the returns period shown above, without giving a reason. You then have a further 14 days to send the items back. We will refund you within 14 days of receiving the items, including the standard delivery cost you paid.

To start a return, contact us on WhatsApp or by email with your order number.

Return address, who pays return postage, and any conditions on items: ${REVIEW}

Faulty or incorrect items: your statutory rights under the Consumer Rights Act 2015 are not affected.`,
  },
  {
    slug: "about",
    title: "About YM Textiles",
    metaDescription: "Hoodies, jackets, tracksuits, sportswear and work wear, stocked in the UK.",
    sortOrder: 3,
    body: `YM Textiles sells hoodies, jackets, tracksuits, T-shirts, sportswear, work wear and medical wear to customers in the United Kingdom.

Our story, who we are and how we choose our clothing: **[TO BE REVIEWED BY OWNER]**`,
  },
  {
    slug: "contact",
    title: "Contact Us",
    metaDescription: "Get in touch with YM Textiles on WhatsApp or by email.",
    sortOrder: 4,
    body: `The quickest way to reach us is WhatsApp. We can help with sizing, colours, orders and delivery.

Opening hours for replies: **[TO BE REVIEWED BY OWNER]**`,
  },
  {
    slug: "faqs",
    title: "FAQs",
    metaDescription: "Answers about sizing, ordering, delivery and returns.",
    sortOrder: 5,
    body: `## How do I choose my size?
Adult clothing is listed in sizes **S to XXL** and children's clothing by **age**. See the [size guide](/pages/size-guide).

## Can I order on WhatsApp?
Yes. Choose a colour and size on a product page, then press **Order on WhatsApp**. Your order is confirmed when we reply to confirm availability and payment.

## How do I pay on the website?
Add your items to the basket and go to checkout. Card payments are processed by Stripe; we do not see or store your full card details.

## What does delivery cost?
Current delivery options and prices are on the [Delivery & Returns](/pages/delivery-returns) page.

## Can I return my order?
Yes. The time limit and how to start a return are on the [Delivery & Returns](/pages/delivery-returns) page.`,
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    metaDescription: "How YM Textiles collects and uses your personal data.",
    sortOrder: 6,
    body: `${REVIEW} This is placeholder text and must be reviewed before the site goes live.

## What we collect

When you order we collect your name, contact details and delivery address. Card payments are processed by Stripe; we do not see or store your full card details. If you order on WhatsApp, your messages are handled by WhatsApp (Meta). If you join our newsletter we store your email address and when you agreed to receive emails.

## Why we use it

To process and deliver your order, to reply to your questions, and (only with your consent) to send marketing emails.

## Cookies

See our [Cookie Policy](/pages/cookie-policy).

## Your rights

Under UK GDPR you can ask for a copy of your data, ask us to correct or delete it, and unsubscribe from marketing at any time. You can also complain to the Information Commissioner's Office ([ico.org.uk](https://ico.org.uk)).

Data controller name, address, contact and retention periods: ${REVIEW}`,
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    metaDescription: "The terms that apply when you buy from YM Textiles.",
    sortOrder: 7,
    body: `${REVIEW} This is placeholder text and must be reviewed before the site goes live.

## Prices

All prices are in pounds sterling (GBP) and include VAT. Delivery charges are shown before you pay.

## Orders

Website orders are confirmed when payment succeeds. WhatsApp orders are confirmed when we reply to confirm availability and payment.

## Cancellations and returns

See [Delivery & Returns](/pages/delivery-returns).

Business name, address and company details: ${REVIEW}`,
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    metaDescription: "How YM Textiles uses cookies.",
    sortOrder: 8,
    body: `${REVIEW} This is placeholder text and must be reviewed before the site goes live.

## Essential

Needed for the site to work, such as remembering your basket (stored in your browser) and keeping staff signed in to the admin area.

## Analytics (optional)

Only used if you accept them in the cookie banner. They help us understand which pages are useful.`,
  },
];

export const SYSTEM_PAGE_SLUGS = new Set(SYSTEM_PAGES.map((p) => p.slug));

export const DEFAULT_WHY_US = [
  { title: "Wide range", text: "Hoodies, jackets, tracksuits, sportswear and work wear." },
  { title: "Stocked in the UK", text: "Already here, so it reaches you quickly." },
  { title: "Choose your size", text: "Pick your colour and size on every product." },
  { title: "Help on WhatsApp", text: "Ask about size, colour or delivery and get a real reply." },
];
