import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Claim Your School Listing",
  description:
    "Your school is already listed on Irish Dance Connect. Claiming is free and gives you control of the listing, beginner and trial details, verified credentials, and a badge for your own website.",
  alternates: { canonical: "/schools/why-claim" },
};

// The school claim landing page: what claiming gives a school, in the
// order a school owner weighs it. Copy passed the Editor's gate on
// Dec 3, 2026, with the standing rule that a line publishes only when the
// feature it describes is live. On that rule: the inquiry form section
// was marked as coming until the form shipped on Dec 7, 2026 (CI-034),
// when this section took the landing copy document's present-tense text
// and the mark came off, per the mirror rule. The photos and monthly
// note sections are held until those features exist.
export default function WhyClaimPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Your school is already listed. Claim it, and it starts working for you.</h1>
        <p className="mt-2 text-gray-600">
          Parents are finding Irish dance schools on Irish Dance Connect now. In one week in late November (Nov 23 to
          30), 71 visitors used the feis calendar, the school directory, and the practice pages, and every one of the
          810 listed schools has a profile here. An unclaimed profile shows only basic information. A claimed profile
          is yours: correct, complete, and able to take an inquiry. Claiming is free.
        </p>
        <p className="mt-3">
          <Link href="/schools" className="btn w-full">
            Find and claim your school
          </Link>
        </p>
      </div>

      <section className="card space-y-2">
        <h2 className="font-semibold">1. Control of your listing</h2>
        <p>
          Your school&apos;s name, city, and basic details are already public here, put together from public sources.
          Claiming hands you the edit rights: city, region, country, website, public email, and your description in
          your own words, plus your street address, phone number, and hours or term note. A completeness meter on
          your manage page shows what your profile still lacks, in the order parents look for it, so you always know
          the next thing worth filling in.
        </p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">2. An inquiry form on your profile</h2>
        <p>
          Claimed profiles carry an &quot;Email this school&quot; form. A parent&apos;s message is relayed to the
          email address you verify with us, and you reply from your own inbox as normal. It is the difference
          between a parent finding your school and a parent contacting your school, and research on how people
          choose a local business says the details around it matter: in the BrightLocal Decisions 2026 study of
          local business searches, a quick response to an inquiry was a top three decision factor for 22% of
          searchers, and clear, complete information was the single most cited factor at the decision stage (32%).
        </p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">3. Your beginner and trial details, where new families look</h2>
        <p>
          Claimed schools can state what every prospective parent actually wants to know first: whether you accept
          beginners, your minimum age, what a trial looks like (free class, paid trial, or observe only), and a link
          to book it. Complete those fields and your school also appears in the &quot;Welcomes beginners&quot; section
          of your state page, the page parents searching for classes near them land on, ahead of the general list of
          schools that have not claimed.
        </p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">4. Verified credentials, shown as verified</h2>
        <p>
          At claim review we verify your teaching credentials once, with you, and your profile then displays them as
          verified: TCRG, ADCRG, or TMRF qualifications and your CLRG registration, as they apply. Parents comparing
          schools cannot check a credential claim on a bare listing. On a claimed profile, they do not have to take
          anyone&apos;s word for it. Your profile also carries a &quot;Verified by the school&quot; badge, and you
          receive a{" "}
          <Link href="/schools/badge" className="link">
            matching badge for your own website
          </Link>{" "}
          that links back to your profile.
        </p>
        <p>
          One boundary, stated plainly: the badge means the school claimed and verified this listing with Irish Dance
          Connect. It is not an endorsement by CLRG, IDTANA, or any governing body, and we do not describe it as one.
        </p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">5. Levels, ages, and your schedule pattern</h2>
        <p>
          Claimed profiles can show the levels you teach, the ages you take, and your weekly schedule pattern (for
          example, beginner classes on Tuesday and Thursday evenings), so a parent can judge fit before they inquire,
          and the inquiries you get are the right ones.
        </p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">6. Pricing transparency, on your terms</h2>
        <p>
          You may add one pricing line of your choosing: a starting price, a range, or &quot;contact us for
          tuition.&quot; We do not require it and we never estimate or publish a price for a school that has not
          supplied one. Parents cite unclear pricing as a top reason for not contacting a business they found (32% in
          the same BrightLocal study), which is why the option exists; whether to use it is entirely yours.
        </p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">7. Your Google reviews, one click away</h2>
        <p>
          We do not host reviews and we do not import ratings. Your claimed profile can link out to your Google
          reviews, so a parent who wants them reaches the ones you have earned, on the platform they already trust.
        </p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">What it costs</h2>
        <p>
          Nothing. Claiming is free, the profile is free, and there is no paid tier for schools. If that ever
          changes, claimed schools will hear it from us first, in writing, and nothing about a claimed profile will
          move behind a paywall without notice.
        </p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">How claiming works</h2>
        <ol className="list-inside list-decimal space-y-1">
          <li>
            Create your school administrator account. For security, school administrator accounts use two-factor
            authentication; it takes a minute to set up and it is what keeps your listing yours.
          </li>
          <li>
            Submit the claim form: your role at the school, a contact email we can verify, and simple evidence that
            you are with the school.
          </li>
          <li>
            Our team checks every claim by hand before editing opens, usually by emailing the school&apos;s public
            address. This step is deliberate: it is what makes the verified badge worth anything.
          </li>
          <li>
            Once approved, your manage page opens: edit your details, complete the fields above at your own pace, and
            copy your website badge whenever you are ready.
          </li>
        </ol>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">What we will not promise you</h2>
        <p>
          Three things, because no directory can honestly promise them and we would rather lose a claim than earn one
          on a false claim. Claiming does not guarantee a better position on Google. It does not change your ratings
          anywhere. And we will not quote you an enrollment or student figure for claiming, because no honest one
          exists. What claiming does is under our control, and it is all above: your listing becomes accurate and
          complete, parents can reach you from it, and your school shows its beginner welcome, its credentials, and
          its real face to the families already looking.
        </p>
      </section>

      <section className="card space-y-3">
        <p>
          <Link href="/schools" className="btn w-full">
            Find and claim your school
          </Link>
        </p>
        <p className="text-sm text-gray-600">
          Questions first? Email the team at{" "}
          <a href="mailto:hello@irishdanceconnect.com" className="link">
            hello@irishdanceconnect.com
          </a>{" "}
          and a person will answer.
        </p>
      </section>
    </div>
  );
}
