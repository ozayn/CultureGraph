import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { TourNotes } from "./tour-notes";

afterEach(cleanup);

it("keeps learning attribution separate and makes long original notes expandable", () => {
  render(<TourNotes notes={"Cropping\nImmediacy\nAsymmetry\n4\n5\n6\n7\n8\nOriginal last note"} learning={[{note_excerpt:"Cropping", title:"A snapshot-like frame", body:"Figures can extend beyond the frame."}]} />);
  expect(screen.getByText("ChatGPT explanation · not a guide quotation")).toBeVisible();
  expect(screen.getByText("Original last note")).not.toBeVisible();
  fireEvent.click(screen.getByText("Read all handwritten notes"));
  expect(screen.getByText("Original last note")).toBeVisible();
  expect(screen.getByText("Figures can extend beyond the frame.")).toBeVisible();
});

it("does not display an empty section", () => {
  const { container } = render(<TourNotes notes=" " learning={[]} />);
  expect(container).toBeEmptyDOMElement();
});
