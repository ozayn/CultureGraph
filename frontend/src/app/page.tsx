import { MuseumIcon } from "@/components/museums/museum-icon";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button-link";
import { api } from "@/lib/api";
import { EntryThumbnail } from "@/components/ui/entry-thumbnail";
import type { Artwork, Visit } from "@/lib/types";
import { formatCalendarDate } from "@/lib/calendar-date";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const gallery = (await searchParams).view === "artworks";
  let artworks: Artwork[] = [];
  let visits: Visit[] = [];
  let error: string | null = null;

  try {
    if (gallery) {
      artworks = await api.get<Artwork[]>("/api/artworks");
    } else {
      visits = await api.get<Visit[]>("/api/visits");
    }
  } catch (e) {
    error = e instanceof Error ? e.message : "Unable to reach the API.";
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="space-y-3">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground sm:text-sm">
          Reflective exploration
        </p>
        <h2 className="font-heading text-2xl font-normal leading-tight sm:text-3xl">
          Annotate artworks, log visits, connect what you see.
        </h2>
        <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
          CultureGraph is a calm space for reflective exploration — notes, photos,
          pins, and AI-assisted research as you move through collections.
        </p>
        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:gap-3">
          <ButtonLink href="/visits" className="w-full sm:w-auto">
            View visits
          </ButtonLink>
          <ButtonLink href="/visits?new=1" variant="outline" className="w-full sm:w-auto">
            Log a visit
          </ButtonLink>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-heading text-xl">{gallery ? "All artworks" : "Recent visits"}</h3>
          <nav aria-label="Homepage view" className="flex gap-1 rounded-lg border border-border p-1">
            <Link href="/" aria-current={gallery ? undefined : "page"} className={`rounded-md px-3 py-2 text-sm ${!gallery ? "bg-muted font-medium" : "text-muted-foreground"}`}>Visits</Link>
            <Link href="/?view=artworks" aria-current={gallery ? "page" : undefined} className={`rounded-md px-3 py-2 text-sm ${gallery ? "bg-muted font-medium" : "text-muted-foreground"}`}>Artworks</Link>
          </nav>
          {!gallery && <Link
            href="/visits"
            className="min-h-11 py-2 text-sm text-muted-foreground hover:text-foreground"
          >
            See all
          </Link>}
        </div>

        {error ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
            Unable to load {gallery ? "artworks" : "visits"}. Please try again.
          </p>
        ) : gallery ? (
          artworks.length === 0 ? (
            <p className="text-muted-foreground">No artworks yet.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {artworks.map((artwork) => (
                <li key={artwork.id}>
                  <Link href={`/artworks/${artwork.id}`} className="block h-full overflow-hidden rounded-xl border border-border bg-card transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring">
                    <EntryThumbnail artwork={artwork} imageKind="detail" alt={artwork.title ?? "Untitled artwork"} className="h-56 w-full rounded-none object-contain bg-muted/30 p-2 ring-0 sm:h-64" />
                    <div className="space-y-1 p-3">
                      <p className="font-medium">{artwork.title || "Untitled artwork"}</p>
                      {artwork.artist && <p className="text-sm text-muted-foreground">{artwork.artist}</p>}
                      {artwork.year_period && <p className="text-sm text-muted-foreground">{artwork.year_period}</p>}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )
        ) : visits.length === 0 ? (
          <p className="text-muted-foreground">No visits yet.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {visits.slice(0, 6).map((visit) => (
              <li key={visit.id}>
                <Link
                  href={`/visits/${visit.id}`}
                  className="block min-h-11 rounded-xl border border-border bg-card p-4 transition-colors active:bg-muted/50"
                >
                  <div className="flex items-center gap-3"><MuseumIcon name={visit.museum_name} city={visit.city} /><p className="font-medium">{visit.museum_name}</p></div>
                  <p className="mt-1 text-sm text-muted-foreground">{visit.city}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {formatCalendarDate(visit.visit_date)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
