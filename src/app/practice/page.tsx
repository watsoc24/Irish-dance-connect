import type { Metadata } from "next";
import Link from "next/link";
import { Metronome } from "@/components/metronome";
import { FundamentalsList } from "@/components/fundamentals-list";
import { ConditioningVideos, TrainerLinks } from "@/components/conditioning-videos";
import { getDance, getLevel, LEVELS, PRACTICE_ENTRIES, SOFTLEY_ARTIST_URL, TEMPO_CHART } from "@/lib/practice-music";

export const metadata: Metadata = {
  title: "Irish Dance Practice Music & Feis Tempos",
  description:
    "Free Irish dance practice music at official feis tempos for every dance and level, with a built-in metronome, tap tempo, slow-down practice and the traditional set dance speeds. No sign-in needed.",
  alternates: { canonical: "/practice" },
};

// Free practice-music directory + metronome. No sign-in required, no
// audio hosted; listening is always an outbound link. Initial state
// comes from the URL: ?dance=<slug>&level=<slug>&bpm=<60-150>, which is
// how the fundamentals page pre-selects a tempo. Invalid dance/level
// values fall back to reel / beginner.
export default async function PracticePage({ searchParams }: PageProps<"/practice">) {
  const sp = await searchParams;
  const dance = getDance(typeof sp.dance === "string" ? sp.dance : undefined)?.slug ?? "reel";
  const level = getLevel(typeof sp.level === "string" ? sp.level : undefined)?.slug ?? "beginner";
  const bpmRaw = typeof sp.bpm === "string" ? Number(sp.bpm) : Number.NaN;
  const initialBpm = Number.isFinite(bpmRaw) ? Math.min(150, Math.max(60, Math.round(bpmRaw))) : undefined;

  const levelName = getLevel(level)?.name ?? "Beginner";
  const entries = PRACTICE_ENTRIES.filter((e) => e.level === level);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Practice</h1>
        <p className="text-gray-600">
          Everything for practice at home in one place, free and no sign-in needed: music at feis tempos with a
          metronome, the fundamentals every dancer works on, and conditioning and stretching videos.
        </p>
      </div>

      <h2 className="text-xl font-bold">Music</h2>

      <div id="metronome">
        <Metronome initialDance={dance} initialLevel={level} initialBpm={initialBpm} />
      </div>

      <section className="card space-y-2" aria-label="Featured practice artist">
        <h3 className="text-lg font-semibold">Recorded at feis tempo</h3>
        <p className="text-sm text-gray-600">
          Sean Softley&apos;s tracks are recorded at the exact speeds dancers compete at: beginner reels at 122,
          championship reels at 113, light jigs at 115, heavy jigs at 73, and the traditional set dances. Where one
          of his tracks matches a dance below, it&apos;s the first listen link.{" "}
          <a href={SOFTLEY_ARTIST_URL} target="_blank" rel="noreferrer" className="link">
            Sean Softley on Spotify
          </a>
        </p>
      </section>

      <section aria-label="Choose your level">
        <h3 className="mb-2 text-lg font-semibold">Your level</h3>
        <ul className="flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <li key={l.slug}>
              <Link
                href={`/practice?dance=${dance}&level=${l.slug}`}
                aria-current={l.slug === level ? "true" : undefined}
                className={
                  l.slug === level
                    ? "inline-flex min-h-11 items-center rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white"
                    : "inline-flex min-h-11 items-center rounded-lg border border-line bg-cream px-3 py-2 text-sm font-semibold text-ink"
                }
              >
                {l.name}
              </Link>
            </li>
          ))}
        </ul>
        <p className="hint">A dancer advances per dance, not as a whole, so your level can differ from dance to dance.</p>
      </section>

      <section aria-label="Tempos and tunes for your level">
        <h3 className="mb-2 text-lg font-semibold">Tempos &amp; tunes: {levelName}</h3>
        <ul className="space-y-3">
          {entries.map((entry) => {
            const danceInfo = getDance(entry.dance);
            return (
              <li key={`${entry.dance}-${entry.level}`} className="card space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold">{danceInfo?.name}</h3>
                  <span className="badge bg-brand-100 text-brand-900">{entry.bpm} BPM</span>
                  <span className="badge">{entry.timeSignature}</span>
                  <span className="badge">{entry.bars} bars</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Tunes to practise to</p>
                  <ul className="list-inside list-disc text-sm text-gray-600">
                    {entry.tunes.map((tune) => (
                      <li key={tune.name}>
                        {tune.name}
                        {tune.sessionUrl ? (
                          <>
                            {" · "}
                            <a href={tune.sessionUrl} target="_blank" rel="noreferrer" className="link">
                              Notation on TheSession.org
                            </a>
                          </>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span className="font-medium text-gray-700">Listen:</span>
                  {entry.listen.map((link) => (
                    <a key={link.label} href={link.url} target="_blank" rel="noreferrer" className="link">
                      {link.label}
                    </a>
                  ))}
                  <Link href={`/practice?dance=${entry.dance}&level=${entry.level}#metronome`} className="link">
                    Open in metronome
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Feis tempo chart">
        <h3 className="mb-2 text-lg font-semibold">Feis tempo chart</h3>
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[540px] text-sm">
            <thead>
              <tr className="text-left text-gray-500">
                <th scope="col" className="p-3 font-semibold">Dance</th>
                <th scope="col" className="p-3 font-semibold">Time</th>
                <th scope="col" className="p-3 font-semibold">Beginner</th>
                <th scope="col" className="p-3 font-semibold">Adv. Beginner</th>
                <th scope="col" className="p-3 font-semibold">Novice</th>
                <th scope="col" className="p-3 font-semibold">Prizewinner</th>
                <th scope="col" className="p-3 font-semibold">Championship</th>
              </tr>
            </thead>
            <tbody>
              {TEMPO_CHART.map((row) => (
                <tr key={row.dance} className="border-t border-gray-100">
                  <th scope="row" className="p-3 text-left font-semibold">
                    {getDance(row.dance)?.name}
                  </th>
                  <td className="p-3">{row.timeSignature}</td>
                  <td className="p-3">{row.beginner}</td>
                  <td className="p-3">{row.advancedBeginner}</td>
                  <td className="p-3">{row.novice}</td>
                  <td className="p-3">{row.prizewinner}</td>
                  <td className="p-3">{row.championship}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-gray-600">
          North America (IDTANA) speeds unless stated. Confirm with your dancer&apos;s teacher. European speeds
          differ slightly.
        </p>
        <p className="mt-1 text-sm text-gray-600">
          First Feis dancers use beginner speeds, and adult dancers generally use novice speeds. Where the chart
          shows two speeds (treble jig and hornpipe at Novice and Prizewinner), either may be used; the metronome
          above uses 92 at Novice and 73 at Prizewinner for the treble jig, and 138 at Novice and 113 at Prizewinner
          for the hornpipe. Championships add an 8-bar introduction before the 48 bars (Reel, Treble Jig, Treble
          Reel) or 40 bars (Slip Jig, Hornpipe).
        </p>
      </section>

      <section className="space-y-4" aria-label="Fundamentals">
        <h2 className="text-xl font-bold">Fundamentals</h2>
        <p className="text-gray-600">
          Four basics every Irish dancer works on: point, turn out, cross, and arms. These drills are simple,
          beginner-level, and safe to do at home. Work through them slowly. Good habits built slowly last.
        </p>
        <p className="rounded-xl bg-brand-50 p-3 text-sm text-brand-900">
          Safety note: stop if anything hurts, and ask your teacher if you are unsure about any of these. If a
          movement causes pain, don&apos;t push through it.
        </p>
        <FundamentalsList />
      </section>

      <section className="space-y-4" aria-label="Conditioning and stretching">
        <h2 className="text-xl font-bold">Conditioning &amp; stretching</h2>
        <p className="text-gray-600">
          Stronger ankles, hips and core muscles mean more height, better balance and control, and landings that
          are kinder to your joints. Learn the exercises from a trainer instead of from text: the free teaching
          videos below are from Target Training, and tapping one opens it on YouTube.
        </p>
        <p className="rounded-xl bg-brand-50 p-3 text-sm text-brand-900">
          Before you start: warm up first with two or three minutes of marching, easy jogging on the spot or
          gentle skipping, and follow the trainer&apos;s cues as you go. Stop straight away if anything hurts.
          This is general information, not medical advice. If your dancer is injured, or pain keeps coming
          back, talk to a doctor or physiotherapist, and check with your dance teacher before adding something
          new.
        </p>
        <ConditioningVideos />
        <TrainerLinks />
      </section>

      <section className="rounded-xl border border-line bg-brand-50 p-4" aria-label="Premium practice tracks">
        <p className="mb-1 flex items-center gap-2 font-semibold text-brand-900">
          Premium practice tracks
          <span className="badge bg-brand-100 text-brand-900">Premium</span>
        </p>
        <p className="text-sm text-brand-900">
          Full-length tracks at exact feis tempos, longer metronome sessions, and choreography sharing for schools
          are the Premium tier. Everything on this page stays free.{" "}
          <Link href="/premium" className="link">
            See Premium
          </Link>
        </p>
      </section>
    </div>
  );
}
