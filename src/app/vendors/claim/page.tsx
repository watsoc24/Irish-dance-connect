import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { TextArea, TextField } from "@/components/fields";
import { getVendor } from "@/lib/vendors";
import { submitVendorClaim } from "../actions";

export const metadata = { title: "Claim your vendor profile" };

export default async function VendorClaimPage({ searchParams }: PageProps<"/vendors/claim">) {
  const { vendor: vendorParam } = await searchParams;
  await requireUser("/vendors/claim");
  const vendor = typeof vendorParam === "string" ? getVendor(vendorParam) : undefined;
  if (!vendor) redirect("/vendors");
  if (vendor.claimed) redirect(`/vendors/${vendor.slug}`);

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="page-title">Claim {vendor.name}</h1>
      <p className="text-sm text-gray-600">
        A member of our team checks every claim by hand before the profile is marked as claimed, usually by
        emailing the address on your business&apos;s official website. Claiming is free, and only a claimed
        profile can become a Featured Vendor.
      </p>
      <div className="card">
        <ActionForm action={submitVendorClaim} submitLabel="Submit claim">
          <input type="hidden" name="vendorSlug" value={vendor.slug} />
          <p className="text-sm">
            Business: <span className="font-semibold">{vendor.name}</span>
            <br />
            <span className="text-gray-600">{vendor.location}</span>
          </p>
          <TextField label="Your name" name="contactName" required maxLength={120} />
          <TextField
            label="Contact email for verification"
            name="contactEmail"
            type="email"
            required
            maxLength={254}
            hint="Ideally an address on your business's own website domain."
          />
          <TextField
            label="Your relationship to the business"
            name="relationship"
            required
            maxLength={80}
            hint="For example: Owner, Manager, Staff member"
          />
          <TextArea label="Anything else we should know? (optional)" name="note" maxLength={1000} />
        </ActionForm>
      </div>
      <p>
        <Link href={`/vendors/${vendor.slug}`} className="link">
          &larr; Back to {vendor.name}
        </Link>
      </p>
    </div>
  );
}
