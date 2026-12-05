export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="space-y-4 text-gray-800">
      <h1 className="page-title">Terms of use</h1>
      <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
        Draft: to be reviewed by a qualified lawyer before public launch.
      </p>
      <p>Last updated: December 4, 2026</p>
      <p>
        Irish Dance Connect is operated by Sevenfold Holdings LLC, an Ohio limited liability company. Contact:
        hello@irishdanceconnect.com
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          You must be 18 or older to create an account. By creating an account you confirm that you meet this
          requirement, and that any dancer profile you add is for a child in your care.
        </li>
        <li>
          Marketplace sales are between members. Sellers are responsible for describing items accurately, for the
          photos they post, and for shipping sold items as described. Sellers must have the right to sell an item and
          to post its photos.
        </li>
        <li>
          Listing fee: during the marketplace seeding phase, a listing costs a flat $8, charged at listing, and the
          listing stays up until the item sells. No fee is charged as a share of a sale. Any charges Stripe itself
          makes are under Stripe&apos;s terms. Marketplace checkout is currently in test mode, and no real payment or
          fee is charged. The listing fee applies when paid listings launch, and we will update these terms and the
          date above at that time.
        </li>
        <li>
          If an item does not arrive, or is materially not as described, contact us at the address above. We may refund
          a buyer through Stripe where an item never arrived or was materially misdescribed, and a seller payout may be
          reversed if a payment is charged back. Sellers are responsible for their own tax reporting on their sales.
        </li>
        <li>Item photos must not include people. Listings that break this rule are removed.</li>
        <li>
          Do not post anyone else&apos;s personal information, including a child&apos;s full name, photo, home address,
          exact location, school schedule, or contact details, in a listing, a message, or an Ask a Parent post, unless
          you are that child&apos;s parent or guardian and sharing it is necessary. Harassment and scams are not
          allowed. We may remove content or suspend accounts that break these terms.
        </li>
        <li>
          Feis information links to organizers&apos; own websites. We do not process registrations, and dates, venues,
          and capacity information can change, so always confirm details with the organizer.
        </li>
        <li>
          School listings marked &quot;Verified&quot; have been claimed by someone our team confirmed was affiliated
          with the school when the claim was approved. Verified is not an endorsement of the school. To report an
          out-of-date claim, contact us at the address above.
        </li>
        <li>
          You keep ownership of what you post. By posting, you give us permission to display it as part of the service.
          If you believe content on the site infringes your copyright, contact us at the address above with the content
          and your claim, and we will review and remove infringing content. Accounts that repeatedly infringe may be
          closed.
        </li>
        <li>
          Do not use the service unlawfully, impersonate a school or another person, scrape or bulk-collect the
          directory or member information, or interfere with the service.
        </li>
        <li>
          We may suspend or close an account that breaks these terms. Closing an account removes listings and dancer
          profiles as described in the Privacy notice.
        </li>
        <li>
          Changes: if we change these terms in a way that matters, including any change to fees, we will update the
          date above and note the change on this page before it takes effect.
        </li>
      </ul>
    </article>
  );
}
