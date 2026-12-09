import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { SITE_URL } from "@/lib/site";
import { getGuide, GUIDES } from "@/lib/guides";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: "Guide" };
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.description,
      url: `/guides/${guide.slug}`,
      siteName: "Irish Dance Connect",
    },
  };
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    mainEntityOfPage: `${SITE_URL}/guides/${guide.slug}`,
    author: { "@type": "Organization", name: "Irish Dance Connect", url: SITE_URL },
    publisher: { "@type": "Organization", name: "Irish Dance Connect", url: SITE_URL },
  };

  return (
    <div className="space-y-6">
      <JsonLd data={articleJsonLd} />
      <div>
        <p className="mb-2 text-sm">
          <Link href="/guides" className="link">
            All guides
          </Link>
        </p>
        <h1 className="page-title">{guide.title}</h1>
        {guide.intro.map((p) => (
          <p key={p.slice(0, 32)} className="mt-3 text-gray-700">
            {p}
          </p>
        ))}
      </div>

      {guide.sections.map((section) => (
        <section key={section.heading} className={section.sidebar ? "card space-y-3" : "space-y-3"}>
          <h2 className="text-xl font-bold">{section.heading}</h2>
          {section.paragraphs?.map((p) => (
            <p key={p.slice(0, 32)} className="text-gray-700">
              {p}
            </p>
          ))}
          {section.bullets ? (
            <ul className={section.checklist ? "space-y-2" : "list-inside list-disc space-y-1 text-gray-700"}>
              {section.bullets.map((b) =>
                section.checklist ? (
                  <li key={b.slice(0, 40)} className="card flex items-start gap-3 p-3 text-sm">
                    <span aria-hidden className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded border border-line bg-cream" />
                    <span>{b}</span>
                  </li>
                ) : (
                  <li key={b.slice(0, 40)}>{b}</li>
                ),
              )}
            </ul>
          ) : null}
        </section>
      ))}

      <section className="card">
        <h2 className="mb-2 font-semibold">Keep going</h2>
        <ul className="space-y-1 text-sm">
          {guide.related.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="link">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
