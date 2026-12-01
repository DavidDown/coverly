/**
 * Site-wide constants. Coverly is a fictional brand built as a portfolio demo.
 *
 * The canonical URL comes from NEXT_PUBLIC_SITE_URL. On Vercel, the production
 * URL Vercel provides at build time is used when that is unset, and local
 * builds fall back to localhost.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const site = {
  name: "Coverly",
  url: resolveSiteUrl(),
  tagline: "Car insurance quotes, compared in minutes",
  description:
    "Compare car insurance quotes from six insurers in about three minutes. Choose comprehensive, third party fire and theft, or third party only cover, then sort by price or excess. Coverly is a fictional portfolio demo.",
  locale: "en_GB",
} as const;
