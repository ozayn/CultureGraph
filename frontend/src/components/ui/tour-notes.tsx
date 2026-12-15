interface TourNotesProps {
  notes?: string | null;
}

/** Original shorthand stays distinct from polished personal notes and AI research. */
export function TourNotes({ notes }: TourNotesProps) {
  if (!notes?.trim()) return null;

  return (
    <section aria-label="From the tour" className="rounded-xl border border-[#d9cdb9] bg-[#fbf6ec] p-5 text-[#453b30] sm:p-6">
      <h2 className="mb-1 font-sans text-xs uppercase tracking-[0.14em] text-[#756653]">
        From the tour
      </h2>
      <p className="mb-4 font-sans text-xs text-[#756653]">My notes, taken along the way</p>
      <p dir="auto" className="whitespace-pre-wrap break-words font-handwriting text-[1.625rem] leading-relaxed">
        {notes}
      </p>
    </section>
  );
}
