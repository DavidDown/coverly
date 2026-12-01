import type { Metadata } from "next";
import { faqs } from "./faq";
import { site } from "./site";

/**
 * Build a page's metadata. Next.js replaces nested objects such as openGraph and
 * twitter wholesale rather than deep-merging them with the layout's, so the
 * shared fields are restated here for every page.
 */
export function pageMetadata({
  title,
  description,
  path,
  index = true,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
  absoluteTitle?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${site.name}`;
  // A page-level openGraph object replaces the one inherited from the root
  // opengraph-image file, so reference the shared image explicitly.
  const image = { url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` };
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: site.locale,
      url: path,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

/**
 * Serialise JSON-LD safely for an inline <script>. Escaping "<" stops a value
 * from closing the script tag (per the Next.js JSON-LD guide).
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Structured data for the landing page. Coverly is fictional, so this uses
 * plain Organization rather than InsuranceAgency, which implies a regulated
 * business with a real address.
 */
export function landingJsonLd() {
  const orgId = `${site.url}/#organization`;
  const websiteId = `${site.url}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: site.name,
        url: site.url,
        logo: `${site.url}/icon.svg`,
        description: site.description,
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: site.name,
        url: site.url,
        inLanguage: "en-GB",
        publisher: { "@id": orgId },
      },
      {
        "@type": "WebPage",
        "@id": `${site.url}/#webpage`,
        url: site.url,
        name: `${site.name}: ${site.tagline}`,
        description: site.description,
        inLanguage: "en-GB",
        isPartOf: { "@id": websiteId },
        about: { "@id": orgId },
        potentialAction: {
          "@type": "Action",
          name: "Get a car insurance quote",
          target: `${site.url}/quote`,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${site.url}/#faq`,
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };
}
