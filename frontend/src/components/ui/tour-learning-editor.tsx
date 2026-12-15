"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { TourLearningCard } from "@/lib/types";

export function TourLearningEditor({ value, onChange }: {
  value: TourLearningCard[];
  onChange: (value: TourLearningCard[]) => void;
}) {
  function update(index: number, field: keyof TourLearningCard, text: string) {
    onChange(value.map((card, i) => i === index ? { ...card, [field]: text } : card));
  }

  return (
    <div className="space-y-3 pt-3">
      <p className="text-sm font-medium">Tour learning cards</p>
      <p className="text-xs text-muted-foreground">Short explanations from your ChatGPT tour discussions. Leave the original notes in their own field.</p>
      {value.map((card, index) => (
        <fieldset key={index} className="space-y-2 rounded-xl border border-border p-3">
          <legend className="px-1 text-xs">Learning card {index + 1}</legend>
          <Input aria-label={`Card ${index + 1} title`} maxLength={120} placeholder="Title" value={card.title} onChange={(event) => update(index, "title", event.target.value)} />
          <Textarea aria-label={`Card ${index + 1} related note`} maxLength={600} rows={2} placeholder="The handwritten note this explains" value={card.note_excerpt} onChange={(event) => update(index, "note_excerpt", event.target.value)} />
          <Textarea aria-label={`Card ${index + 1} explanation`} maxLength={2500} rows={4} placeholder="Short learning excerpt" value={card.body} onChange={(event) => update(index, "body", event.target.value)} />
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(value.filter((_, i) => i !== index))}>Remove card {index + 1}</Button>
        </fieldset>
      ))}
      {value.length < 12 ? <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, { title: "", note_excerpt: "", body: "" }])}>Add learning card</Button> : null}
    </div>
  );
}
