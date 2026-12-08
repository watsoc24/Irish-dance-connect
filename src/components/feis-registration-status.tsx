// Registration status line for a feis, rendered on the calendar cards,
// the feis detail page and the state pages.
//
// The data comes from public sources only (see the migrations
// 20261201000000_feis_registration_status.sql and
// 20261209000000_feis_registration_deadline.sql): no platform publishes
// entry counts, so there is deliberately no percent-full figure here.
// What a family sees is the confirmed close date, an amber nudge when
// that date is close, and a badge when a platform has flagged the feis
// as full or closed. Every feis also carries a deadline state, and
// where no date is held the line says so plainly, in one of two ways:
// the organizer does not publish a closing date, or the closing date
// has not been verified yet. It never guesses a date.

import { deriveDeadlineState } from "@/lib/feis-deadline";

export type FeisRegistrationFields = {
  registration_closes_on?: string | null;
  registration_status?: string | null;
  registration_deadline_state?: string | null;
  dancer_cap?: number | null;
};

/** Today's date (YYYY-MM-DD) in America/New_York. */
function todayInNewYork(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Whole days from today (New York) until the given YYYY-MM-DD date. */
function daysUntil(isoDate: string): number {
  const ms = Date.parse(`${isoDate}T00:00:00Z`) - Date.parse(`${todayInNewYork()}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export function FeisRegistrationStatus({ feis }: { feis: FeisRegistrationFields }) {
  const status = feis.registration_status ?? null;
  const closesOn = feis.registration_closes_on ?? null;
  const cap = feis.dancer_cap ?? null;
  const days = closesOn ? daysUntil(closesOn) : null;

  if (status === "at_capacity") {
    return (
      <p>
        <span className="inline-flex items-center rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-semibold text-white">
          At capacity
        </span>
      </p>
    );
  }

  if (status === "closed" || (days !== null && days < 0)) {
    return (
      <p>
        <span className="inline-flex items-center rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-semibold text-muted">
          Entries closed
        </span>
      </p>
    );
  }

  if (!closesOn || days === null) {
    const deadlineState = deriveDeadlineState(feis);
    const lines = [
      cap ? (
        <p key="cap" className="text-sm text-gray-500">
          Capped at {cap} dancers
        </p>
      ) : null,
      deadlineState === "not_published" ? (
        <p key="deadline" className="text-sm text-gray-600">
          The organizer does not publish a registration closing date.
        </p>
      ) : null,
      deadlineState === "not_verified" ? (
        <p key="deadline" className="text-sm text-gray-600">
          Registration closing date not yet verified.
        </p>
      ) : null,
    ].filter(Boolean);
    return lines.length ? <div className="space-y-1">{lines}</div> : null;
  }

  const closesSoon = days <= 10;
  const urgency =
    days === 0 ? "Closes today" : days === 1 ? "Closes in 1 day" : `Closes in ${days} days`;

  return (
    <div className="space-y-1">
      <p className="text-sm text-gray-600">
        Registration closes {formatDate(closesOn)}
        {closesSoon ? (
          <>
            {" · "}
            <span className="font-semibold text-gold">{urgency}</span>
          </>
        ) : null}
      </p>
      {cap ? <p className="text-sm text-gray-500">Capped at {cap} dancers</p> : null}
    </div>
  );
}
