"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MuseumIcon } from "@/components/museums/museum-icon";
import { formatCalendarDate } from "@/lib/calendar-date";
import type { Visit } from "@/lib/types";

export function MuseumVisitGroups({ visits, limit }: { visits: Visit[]; limit?: number }) {
  const [visibleCount, setVisibleCount] = useState(limit ?? 6);
  const venuesId = useId();
  const groups = new Map<string, Visit[]>();
  const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  for (const visit of visits) {
    const key = JSON.stringify([normalize(visit.museum_name), normalize(visit.city)]);
    const group = groups.get(key) ?? [];
    group.push(visit);
    groups.set(key, group);
  }
  const museums = [...groups.values()].map((group) =>
    [...group].sort((a, b) => b.visit_date.localeCompare(a.visit_date) || b.id - a.id)
  ).sort((a, b) => b[0].visit_date.localeCompare(a[0].visit_date));

  return (
    <div className="space-y-4">
    <ul id={venuesId} className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
      {museums.slice(0, limit === undefined ? museums.length : visibleCount).map((group) => {
        const latest = group[0];
        return (
          <li key={`${latest.museum_name}:${latest.city}`}>
            <details className="group rounded-xl border border-border bg-card">
              <summary className="cursor-pointer list-none rounded-xl p-4 transition-colors hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                <div className="flex items-center gap-3">
                  <MuseumIcon name={latest.museum_name} city={latest.city} />
                  <p className="flex-1 font-medium">{latest.museum_name}</p>
                  <span aria-hidden="true" className="text-muted-foreground transition-transform group-open:rotate-180">⌄</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{latest.city}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {group.length} {group.length === 1 ? "visit" : "visits"} · Latest {formatCalendarDate(latest.visit_date)}
                </p>
              </summary>
              <ul className="mx-4 mb-2 border-t border-border">
                {group.map((visit) => (
                  <li key={visit.id}>
                    <Link href={`/visits/${visit.id}`} className="block rounded-md py-3 text-sm hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-ring">
                      <span className="font-medium">{formatCalendarDate(visit.visit_date)}</span>
                      {visit.notes && <p className="mt-1 line-clamp-2 leading-relaxed text-muted-foreground">{visit.notes}</p>}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        );
      })}
    </ul>
    {limit !== undefined && visibleCount < museums.length && (
      <div className="flex justify-center">
        <Button
          variant="outline"
          aria-controls={venuesId}
          onClick={() => setVisibleCount((count) => count + Math.max(1, limit))}
        >
          Show more venues
        </Button>
      </div>
    )}
    </div>
  );
}
