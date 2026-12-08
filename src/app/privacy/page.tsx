export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="space-y-4 text-gray-800">
      <h1 className="page-title">Privacy notice</h1>
      <p>Last updated: December 8, 2026</p>
      <p>
        Irish Dance Connect is operated by Sevenfold Holdings LLC, an Ohio limited liability company. Contact:
        hello@irishdanceconnect.com
      </p>
      <h2 className="font-semibold">Who can have an account</h2>
      <p>
        Accounts are for adults (18+): parents and guardians, and dance school staff. Children cannot create accounts.
        If you believe a child has created an account, contact us at the address above and we will remove it.
      </p>
      <h2 className="font-semibold">What we collect</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>Your email, password (stored hashed by our authentication provider), and a display name you choose.</li>
        <li>
          Optional dancer profiles you add for a child in your care: a nickname, birth year, level, and school. These
          are visible only to you. We do not collect dancers&apos; photos, full names, or contact details. You can edit
          or delete a dancer profile at any time from your Account page.
        </li>
        <li>Marketplace listings, photos of items, and messages you exchange with other members.</li>
        <li>Ask a Parent questions and answers you post. The board is public, see &quot;Who can see what&quot; below.</li>
        <li>
          School and vendor claim submissions: your name, role, contact details, and what you send us to show you are
          affiliated with the school or business, plus any profile content you manage after a claim is approved.
        </li>
        <li>
          School inquiries you send: your name, email address, and the message you write to a school. We store the
          inquiry and show it to that school&apos;s admins.
        </li>
        <li>
          Order records (item, amount, status). Card and bank details are handled by Stripe, not us. If you sell,
          Stripe collects information from you directly, including identity, tax, and bank information, to verify you
          and pay you, under Stripe&apos;s own privacy policy. We receive your payout status and limited account
          details from Stripe.
        </li>
        <li>Short-lived, hashed network identifiers used only to prevent abuse (rate limiting).</li>
        <li>
          Daily counts of how many times each school profile is viewed and appears in directory results, kept as
          totals per school. These counts do not say who viewed a page: for these counts we do not store your
          identity, IP address, or browser details.
        </li>
      </ul>
      <h2 className="font-semibold">How we use what we collect</h2>
      <p>
        To run your account, operate the feis calendar, school directory, practice tools, Ask a Parent board, and
        marketplace, send account and order email, prevent abuse, and meet our accounting obligations. We do not sell
        your personal information, and we do not use dancer profiles for advertising.
      </p>
      <h2 className="font-semibold">Who can see what</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          The feis calendar, school directory, and Ask a Parent board are public. Anyone can read them, including
          people without an account. Do not post personal information about yourself or your child on the board.
        </li>
        <li>Listings and item photos are visible to signed-in members only.</li>
        <li>
          Messages are visible only to the two people in the conversation, except that we may access a conversation you
          report to us, or one we need to investigate for abuse or a safety concern.
        </li>
        <li>
          A school inquiry is visible to you and to the admins of the school you sent it to. We may also send it to
          the school&apos;s public email address, and the school keeps the copy it receives.
        </li>
        <li>
          A school can see the daily totals for its own profile. The totals do not identify any visitor.
        </li>
        <li>Dancer profiles are visible only to the parent or guardian who created them.</li>
      </ul>
      <h2 className="font-semibold">Photos</h2>
      <p>
        Item photos must not show people. Hidden metadata such as GPS location is removed from every uploaded photo
        when it is uploaded.
      </p>
      <h2 className="font-semibold">Deleting your data</h2>
      <p>
        You can delete your account at any time from your Account page. This removes your profile, dancer profiles,
        listings, photos, and messages. Order records are kept without your name where required for accounting, for as
        long as tax and accounting law requires. Stripe keeps its own records under its policy, and deleting your
        account here does not delete Stripe&apos;s records. Deleting your account does not recall an inquiry a school
        has already received. You can view and edit your information from your Account
        page, and you can ask us for a copy or a correction at hello@irishdanceconnect.com.
      </p>
      <h2 className="font-semibold">Service providers</h2>
      <p>
        We use Supabase (database, login, file storage), Stripe (payments and seller payouts), Vercel (hosting and
        site analytics, which counts page views and records browser and device information), and Resend (email
        delivery) to run the service. Each provider handles information under its own terms. Some pages load video
        thumbnails from YouTube, and links to YouTube and Spotify open those services, which have their own privacy
        policies.
      </p>
      <h2 className="font-semibold">Cookies</h2>
      <p>
        We use cookies that are needed to keep you signed in and to keep the service secure. We do not use cookies for
        cross-site advertising tracking.
      </p>
      <h2 className="font-semibold">Changes to this notice</h2>
      <p>
        If we change this notice in a way that matters, we will update the date above and note the change on this page
        before it takes effect.
      </p>
    </article>
  );
}
