import type { Metadata } from "next";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { SkulkHub } from "@/components/skulk/SkulkPages";
import { caseStudies } from "@/content/projects";
import { skulkParts } from "@/content/skulk";
import { SITE_URL } from "@/lib/site-url";
import { SKULK_FOOTER } from "./skulk-shared";

const TITLE = "Skulk — Anti-Detect Browser in Rust, C++ and Next.js (Case Study)";
const DESCRIPTION =
  "Building an anti-detect browser end to end: a Rust and Tauri desktop app, eight C++ patches on Firefox, and a Next.js server whose signed answers the app verifies itself.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "anti-detect browser",
    "browser fingerprinting",
    "Rust Tauri desktop app",
    "Firefox C++ patches",
    "Ed25519 code signing",
  ],
  alternates: { canonical: "/work/skulk" },
  openGraph: {
    type: "article",
    title: `${TITLE} · Faouzi El Bakri`,
    description: DESCRIPTION,
    url: "/work/skulk",
    images: [{ url: "/projects/skulk/home-desktop.avif", alt: "The Skulk desktop app" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function SkulkPage() {
  const index = caseStudies.findIndex((p) => p.slug === "skulk");
  const prev = caseStudies[(index - 1 + caseStudies.length) % caseStudies.length];
  const next = caseStudies[(index + 1) % caseStudies.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/#work` },
          { "@type": "ListItem", position: 3, name: "Skulk", item: `${SITE_URL}/work/skulk` },
        ],
      },
      {
        "@type": "Article",
        headline: TITLE,
        description: DESCRIPTION,
        url: `${SITE_URL}/work/skulk`,
        image: `${SITE_URL}/projects/skulk/home-desktop.avif`,
        author: { "@type": "Person", name: "Faouzi El Bakri", url: SITE_URL },
        hasPart: skulkParts.map((part) => ({
          "@type": "Article",
          headline: part.seo.title,
          url: `${SITE_URL}/work/skulk/${part.slug}`,
        })),
        about: {
          "@type": "SoftwareApplication",
          name: "Skulk",
          applicationCategory: "BrowserApplication",
          operatingSystem: "macOS",
        },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Nav tone="dark" />
      <main className="flex-1">
        <SkulkHub
          prev={{ slug: prev.slug, name: prev.name }}
          next={{ slug: next.slug, name: next.name }}
        />
      </main>
      <Footer theme={SKULK_FOOTER} />
    </>
  );
}
