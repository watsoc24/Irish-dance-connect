import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePlatformAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { uuidSchema } from "@/lib/validation";
import { ActionForm } from "@/components/action-form";
import { resolveReport } from "../../actions";

export const metadata = { title: "Reported conversation" };

export default async function AdminReportPage({ params }: PageProps<"/admin/reports/[id]">) {
  const { id } = await params;
  await requirePlatformAdmin();
  if (!uuidSchema.safeParse(id).success) notFound();
  const supabase = await createClient();
  const { data: report } = await supabase
    .from("reports")
    .select("id, target_type, target_id, reason, created_at, resolved")
    .eq("id", id)
    .maybeSingle();
  if (!report) notFound();

  const backLink = (
    <p className="text-sm">
      <Link href="/admin" className="link">
        Back to admin
      </Link>
    </p>
  );

  if (report.target_type !== "message") {
    return (
      <div className="space-y-4">
        <h1 className="page-title">Report</h1>
        <div className="card space-y-2 text-sm">
          <p>
            <span className="badge">{report.target_type}</span> {report.target_id}
          </p>
          {report.target_type === "listing" ? (
            <p>
              <Link href={`/marketplace/${report.target_id}`} className="link">
                View listing
              </Link>
            </p>
          ) : null}
          <p className="whitespace-pre-line">{report.reason}</p>
          <p className="text-gray-500">{new Date(report.created_at).toLocaleString()}</p>
          <ActionForm action={resolveReport.bind(null, report.id)} submitLabel="Mark resolved" buttonClassName="btn-secondary w-full" className="" />
        </div>
        {backLink}
      </div>
    );
  }

  // Admin moderation: the service role is used here, behind the platform
  // admin gate, only to investigate a conversation a member has reported.
  // Conversation RLS stays participants-only for everyone else.
  const admin = createAdminClient();
  const { data: convo } = await admin
    .from("conversations")
    .select("id, listing_id, buyer_id, seller_id")
    .eq("id", report.target_id)
    .maybeSingle();

  if (!convo) {
    return (
      <div className="space-y-4">
        <h1 className="page-title">Report</h1>
        <div className="card space-y-2 text-sm">
          <p className="whitespace-pre-line">{report.reason}</p>
          <p className="text-gray-500">{new Date(report.created_at).toLocaleString()}</p>
          <p>This conversation no longer exists.</p>
        </div>
        {backLink}
      </div>
    );
  }

  const [{ data: listing }, { data: messages }, { data: profiles }] = await Promise.all([
    admin.from("listings").select("title").eq("id", convo.listing_id).maybeSingle(),
    admin.from("messages").select("id, sender_id, body, created_at").eq("conversation_id", convo.id).order("created_at"),
    admin.from("profiles").select("id, display_name").in("id", [convo.buyer_id, convo.seller_id]),
  ]);
  const nameFor = (userId: string) => profiles?.find((p) => p.id === userId)?.display_name ?? "Member";

  return (
    <div className="space-y-4">
      <h1 className="page-title">Reported conversation</h1>
      <div className="card space-y-2 text-sm">
        <p>
          <span className="badge">{report.target_type}</span> {report.target_id}
        </p>
        <p className="whitespace-pre-line">{report.reason}</p>
        <p className="text-gray-500">Reported {new Date(report.created_at).toLocaleString()}</p>
        <p>
          Participants: {nameFor(convo.buyer_id)} (buyer) and {nameFor(convo.seller_id)} (seller)
        </p>
        <p>
          Listing:{" "}
          <Link href={`/marketplace/${convo.listing_id}`} className="link">
            {listing?.title ?? "View listing"}
          </Link>
        </p>
        <ActionForm action={resolveReport.bind(null, report.id)} submitLabel="Mark resolved" buttonClassName="btn-secondary w-full" className="" />
      </div>

      <ul className="space-y-2">
        {(messages ?? []).map((m) => (
          <li key={m.id} className="card space-y-1 text-sm">
            <p className="font-semibold">{nameFor(m.sender_id)}</p>
            <p className="whitespace-pre-line break-words">{m.body}</p>
            <p className="text-xs text-gray-400">{new Date(m.created_at).toLocaleString()}</p>
          </li>
        ))}
      </ul>
      {backLink}
    </div>
  );
}
