import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { SkulkPartPage } from "@/components/skulk/SkulkPages";
import { getSkulkPart, skulkParts } from "@/content/skulk";
import { SITE_URL } from "@/lib/site-url";
import { SKULK_FOOTER } from "../skulk-shared";

// Only the four parts exist; anything else is a 404, not a render attempt.
export const dynamicParams = false;

export function generateStaticParams() {
  return skulkParts.map((part) => ({ part: part.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/skulk/[part]">): Promise<Metadata> {
  const { part: slug } = await params;
  const part = getSkulkPart(slug);
  if (!part) return {};
  const url = `/work/skulk/${part.slug}`;
  return {
    title: part.seo.title,
    description: part.seo.description,
    keywords: part.stack,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: `${part.seo.title} · Faouzi El Bakri`,
      description: part.seo.description,
      url,
      images: [{ url: "/projects/skulk/home-desktop.avif", alt: "The Skulk desktop app" }],
    },
    twitter: { card: "summary_large_image", title: part.seo.title, description: part.seo.description },
  };
}

export default async function SkulkPart({ params }: PageProps<"/work/skulk/[part]">) {
  const { part: slug } = await params;
  const part = getSkulkPart(slug);
  if (!part) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/#work` },
          { "@type": "ListItem", position: 3, name: "Skulk", item: `${SITE_URL}/work/skulk` },
          { "@type": "ListItem", position: 4, name: part.name, item: `${SITE_URL}/work/skulk/${part.slug}` },
        ],
      },
      {
        "@type": "Article",
        headline: part.seo.title,
        description: part.seo.description,
        url: `${SITE_URL}/work/skulk/${part.slug}`,
        isPartOf: { "@type": "Article", url: `${SITE_URL}/work/skulk` },
        author: { "@type": "Person", name: "Faouzi El Bakri", url: SITE_URL },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Nav tone="dark" />
      <main className="flex-1">
        <SkulkPartPage part={part} />
      </main>
      <Footer theme={SKULK_FOOTER} />
    </>
  );
}
