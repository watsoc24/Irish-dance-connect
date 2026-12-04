import type { Metadata } from "next";
import Link from "next/link";
import { BADGE_HEIGHT, BADGE_IMAGE_PATH, BADGE_WIDTH } from "@/lib/badge";

export const metadata: Metadata = {
  title: "The Listed on Irish Dance Connect Badge for Schools",
  description:
    "Schools listed in the Irish Dance Connect directory can show the Listed on Irish Dance Connect badge on their own website, linking straight to their directory profile. Claim your listing to get yours.",
  alternates: { canonical: "/schools/badge" },
};

// Public explainer for the claim-and-link badge. The per-school snippet
// itself lives in the school admin area (/schools/manage), because it
// names the school's own profile URL.
export default function SchoolBadgePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">The Listed on Irish Dance Connect badge</h1>
        <p className="text-gray-600">
          A small badge for your school&apos;s own website. It tells visiting families that your school is listed in
          the Irish Dance Connect directory, and it links straight to your directory profile, where parents can
          find your location, website, and the feiseanna you host.
        </p>
      </div>

      <section className="card space-y-3">
        <h2 className="font-semibold">What it looks like</h2>
        <p>
          {/* Plain img on purpose: the badge is an SVG asset, served as-is. */}
          <img src={BADGE_IMAGE_PATH} alt="Listed on Irish Dance Connect" width={BADGE_WIDTH} height={BADGE_HEIGHT} />
        </p>
        <p className="text-sm text-gray-600">
          One image, one link. It works on any website builder (WordPress, Wix, Squarespace, or a hand-built site)
          and it never tracks your visitors: it is a plain image and a plain link, nothing more.
        </p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">How to get yours</h2>
        <ol className="list-inside list-decimal space-y-1 text-gray-700">
          <li>
            Find your school in the{" "}
            <Link href="/schools" className="link">
              directory
            </Link>{" "}
            and claim the listing. Claiming is free, and it needs a free school administrator account with two-step
            verification.
          </li>
          <li>Once your claim is approved, open your school admin page. Your badge code is waiting there, with your school&apos;s name and profile link already filled in.</li>
          <li>Paste the code into your website where families will see it, usually the homepage or the contact page.</li>
        </ol>
        <p className="pt-1">
          <Link href="/schools/claim" className="btn w-full">
            Claim your school
          </Link>
        </p>
        <p className="text-sm">
          The badge is one part of claiming.{" "}
          <Link href="/schools/why-claim" className="link">
            See everything claiming gives your school
          </Link>
          .
        </p>
      </section>

      <section className="card space-y-2 text-sm text-gray-600">
        <h2 className="font-semibold text-ink">Why bother?</h2>
        <p>
          Parents searching for Irish dance lessons near them land on directory profiles every week. A claimed,
          verified profile with a working link back from your own site is easier for search engines to trust, and
          easier for a parent to act on. The badge is the link that closes the loop.
        </p>
      </section>
    </div>
  );
}
