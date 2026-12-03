import Link from "next/link";
import { rotatingFeaturedVendor, vendorCategoryName } from "@/lib/vendors";

/** Badge shown on the directory card and profile of a gated featured vendor. */
export function FeaturedBadge() {
  return <span className="badge bg-gold/15 text-brand-900">Featured</span>;
}

/**
 * The rotating Featured vendor slot, used on the homepage and the
 * marketplace page. Renders nothing at all while no vendor is both claimed
 * and featured, so the slot stays hidden until the first featured vendor
 * exists.
 */
export function FeaturedVendorSlot() {
  const vendor = rotatingFeaturedVendor();
  if (!vendor) return null;
  return (
    <section className="card space-y-1" aria-label="Featured vendor">
      <p>
        <FeaturedBadge />
      </p>
      <h2 className="text-lg font-semibold">
        <Link href={`/vendors/${vendor.slug}`} className="link">
          {vendor.name}
        </Link>
      </h2>
      <p className="text-sm text-muted">
        {vendorCategoryName(vendor.category)} · {vendor.location}
      </p>
      <p className="text-muted">{vendor.blurb}</p>
    </section>
  );
}
