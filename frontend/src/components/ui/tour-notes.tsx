import type { TourLearningCard } from "@/lib/types";

interface TourNotesProps {
  notes?: string | null;
  learning?: TourLearningCard[];
}

/** Keep original shorthand and explanations visibly separate. */
export function TourNotes({ notes, learning = [] }: TourNotesProps) {
  if (!notes?.trim() && !learning.length) return null;
  const lines = notes?.trim().split("\n") ?? [];

  return (
    <section aria-label="From the tour" className="space-y-4">
      {lines.length > 0 ? (
        <div className="rounded-xl border border-[#d9cdb9] bg-[#fbf6ec] p-5 text-[#453b30] sm:p-6">
          <h2 className="mb-1 font-sans text-xs uppercase tracking-[0.14em] text-[#756653]">From the tour</h2>
          <p className="mb-4 font-sans text-xs text-[#756653]">My notes, taken along the way</p>
          <p dir="auto" className="whitespace-pre-wrap break-words font-handwriting text-[1.625rem] leading-relaxed">{lines.slice(0, 8).join("\n")}</p>
          {lines.length > 8 ? (
            <details className="mt-3">
              <summary className="cursor-pointer py-2 font-sans text-sm text-[#756653]">Read all handwritten notes</summary>
              <p dir="auto" className="whitespace-pre-wrap break-words font-handwriting text-[1.625rem] leading-relaxed">{lines.slice(8).join("\n")}</p>
            </details>
          ) : null}
        </div>
      ) : null}
      {learning.length > 0 ? (
        <div aria-label="Tour learning cards" className="space-y-3">
          <div>
            <h3 className="font-heading text-xl">A little more context</h3>
            <p className="mt-1 text-xs text-muted-foreground">Learning excerpts from my ChatGPT discussions, connected to the notes above.</p>
          </div>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            {learning.map((card, index) => (
              <details key={`${index}-${card.title}`} open={index === 0} className="group rounded-xl border border-border bg-card p-4">
                <summary className="cursor-pointer font-heading text-lg">{card.title}</summary>
                {card.note_excerpt ? (
                  <blockquote dir="auto" className="mt-3 border-l-2 border-[#d9cdb9] pl-3 font-handwriting text-2xl leading-snug text-[#756653]">{card.note_excerpt}</blockquote>
                ) : null}
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{card.body}</p>
                <p className="mt-3 text-[11px] text-muted-foreground">ChatGPT explanation · not a guide quotation</p>
              </details>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
