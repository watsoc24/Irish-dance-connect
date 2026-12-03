import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Become a Featured Vendor",
  description:
    "Put your Irish dance business in front of the families planning their feis season. Founding Featured Vendors get a highlighted profile in the Irish Dance Connect vendor directory, free through the spring 2027 season. Featured eligibility starts with claiming your profile.",
  alternates: { canonical: "/vendors/featured" },
};

export default function FeaturedVendorPage() {
  return (
    <div className="space-y-4">
      <Link href="/vendors" className="link">
        &larr; Back to vendor directory
      </Link>
      <h1 className="page-title">Become a founding Featured Vendor</h1>
      <p>
        Irish Dance Connect is a new, free resource for Irish dance families: a feis calendar, a directory of
        810 schools, practice tools, and a dress and gear marketplace, run by a dance family in Ohio. We are
        inviting a small number of dress makers and vendors to be our founding Featured Vendors.
      </p>

      <section className="card space-y-2" aria-label="Start by claiming your profile">
        <h2 className="text-lg font-semibold">Start by claiming your profile</h2>
        <p>
          Featured is earned one way: claim your vendor profile first. Every vendor in the directory already
          has a profile page. Claiming yours, which takes a few minutes and costs nothing, puts you in control
          of it: you approve what it says, and you can ask for changes or have it taken down at any time. Only
          claimed profiles are eligible for Featured, and no profile is ever assigned Featured without being
          claimed. That is a standing condition of the program, not a launch detail: a business we cannot
          verify and whose owner has not claimed it does not get highlighted here.
        </p>
        <p>
          We build and refresh claimed profiles from the vendor&apos;s own website, and nothing new goes up
          until the vendor has approved it. Claiming is simply how we know the business on the profile is the
          business that stands behind it.
        </p>
      </section>

      <section className="card space-y-2" aria-label="What a featured profile includes">
        <h2 className="text-lg font-semibold">What a featured profile includes</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <span className="font-semibold">Your own profile page</span> in the vendor directory: what you make,
            where you are, and direct links to your website and Instagram.
          </li>
          <li>
            <span className="font-semibold">A Featured badge and top placement:</span> featured vendors are
            listed first in the directory and in their category.
          </li>
          <li>
            <span className="font-semibold">A rotating slot on our homepage,</span> rotating among the featured
            vendors.
          </li>
          <li>
            <span className="font-semibold">A rotating slot on our marketplace page,</span> launching with the
            first featured vendors.
          </li>
        </ul>
      </section>

      <section className="card space-y-2" aria-label="Founding terms">
        <h2 className="text-lg font-semibold">Founding terms</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <span className="font-semibold">Free through the spring 2027 feis season.</span> No fees, no card
            details, nothing to cancel.
          </li>
          <li>
            <span className="font-semibold">One share in return.</span> All we ask is that you share your profile
            once with your customers: a post, a story, or a link on your site.
          </li>
          <li>
            <span className="font-semibold">First refusal, locked for 12 months.</span> If featured placement
            ever becomes paid, founding vendors get first refusal at that rate, and the rate is locked for them
            for 12 months.
          </li>
          <li>
            <span className="font-semibold">No commission, ever.</span> We never take a cut of your own sales.
            Orders always go through you, on your own site, on your own terms. (The marketplace&apos;s own
            listings between families are a separate part of the site and are not your sales; nothing in this
            offer touches them.)
          </li>
        </ul>
      </section>

      <p>
        We are new and growing, and we won&apos;t pretend otherwise. There are no traffic numbers to quote yet.
        What we can promise is a genuine profile in front of dance families, built properly and kept up to date,
        for as long as you want it.
      </p>

      <section className="card space-y-2" aria-label="How to join">
        <h2 className="text-lg font-semibold">How to join</h2>
        <p>
          Claim your profile first: find your business in the vendor directory and follow the claim link on
          your profile, or email us at{" "}
          <a href="mailto:hello@irishdanceconnect.com" className="link">
            hello@irishdanceconnect.com
          </a>{" "}
          and we will walk you through it. Once your claim is approved, tell us you want Featured, and we will
          set it up and send you the result for your approval before the badge and placement go live. You can
          ask for changes, or have your profile taken down, at any time.
        </p>
        <p>
          Not for you? No hard feelings at all. Your standard directory listing stays either way, claimed or
          not, and the offer stands whenever it suits you.
        </p>
      </section>

      <p>
        <Link href="/vendors" className="link">
          See the vendor directory
        </Link>
      </p>
    </div>
  );
}
