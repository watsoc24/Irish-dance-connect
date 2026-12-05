import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Guides for Irish Dance Parents",
  description:
    "Plain-language guides for Irish dance families: your first feis, a feis day checklist of what to pack, and how Irish dance scoring, Irish points and moving up the levels work.",
  alternates: { canonical: "/guides" },
};

// Evergreen guides for parents. Public, no sign-in, original content
// from src/lib/guides.ts.
export default function GuidesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Guides for parents</h1>
        <p className="text-gray-600">
          The things experienced dance parents explain to new families in the hallway, written down. Start with the
          first feis guide if you are new, and keep the checklist on your phone for feis mornings.
        </p>
      </div>
      <ul className="space-y-3">
        {GUIDES.map((guide) => (
          <li key={guide.slug}>
            <Link href={`/guides/${guide.slug}`} className="card block">
              <h2 className="text-lg font-semibold">{guide.title}</h2>
              <p className="text-muted">{guide.description}</p>
            </Link>
          </li>
        ))}
      </ul>
      <section className="card text-sm text-ink/80">
        <h2 className="mb-1 font-semibold text-ink">Looking for something practical?</h2>
        <p>
          Find an upcoming competition on the{" "}
          <Link href="/feis" className="link">
            feis calendar
          </Link>
          , look up a school in the{" "}
          <Link href="/schools" className="link">
            school directory
          </Link>
          , or practise at feis tempo on the{" "}
          <Link href="/practice" className="link">
            practice page
          </Link>
          . Questions other parents can answer live in{" "}
          <Link href="/parents" className="link">
            Ask a Parent
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
