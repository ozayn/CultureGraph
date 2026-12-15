import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ProgressiveArtworkForm } from "@/components/artworks/progressive-artwork-form";

const postMock = vi.fn();
const putMock = vi.fn();
const uploadMock = vi.fn();
const pushMock = vi.fn();
const prepareMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: vi.fn() }),
}));

const getMock = vi.fn();

vi.mock("@/lib/api", () => ({
  api: {
    post: (...args: unknown[]) => postMock(...args),
    put: (...args: unknown[]) => putMock(...args),
    get: (...args: unknown[]) => getMock(...args),
    upload: (...args: unknown[]) => uploadMock(...args),
  },
}));

vi.mock("@/lib/prepare-artwork-upload", () => ({
  prepareArtworkUploadFile: (...args: unknown[]) => prepareMock(...args),
}));

describe("ProgressiveArtworkForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: vi.fn(() => "blob:preview"),
      revokeObjectURL: vi.fn(),
    });
    postMock.mockReset();
    putMock.mockReset();
    uploadMock.mockReset();
    pushMock.mockReset();
    prepareMock.mockReset();
    getMock.mockReset();
    prepareMock.mockImplementation(async (file: File) => ({
      file,
      wasNormalized: false,
      originalSize: file.size,
      outputSize: file.size,
      capturedAt: "2026-05-23T14:30:00Z",
    }));
  });

  it("opens artwork detail with enrichment after draft save", async () => {
    postMock.mockResolvedValueOnce({ id: 42, title: null, captured_date_source: "none" });
    uploadMock.mockResolvedValueOnce({
      id: 42,
      title: null,
      captured_date_source: "none",
    });

    render(<ProgressiveArtworkForm visitId={1} />);

    const file = new File(["pixels"], "photo.png", { type: "image/png" });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    fireEvent.click(screen.getByTestId("save-draft"));

    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith("/api/artworks", {
        title: null,
        artist: null,
        year_period: null,
        medium: null,
        museum_gallery: null,
        personal_notes: null,
        tour_notes: null,
        tour_learning: [],
        visit_id: 1,
      });
      expect(prepareMock).toHaveBeenCalled();
      expect(uploadMock).toHaveBeenCalled();
      expect(pushMock).toHaveBeenCalledWith("/artworks/42?enrich=1");
    });
  });

  it("can still return to visit when configured", async () => {
    postMock.mockResolvedValueOnce({ id: 42, title: null, captured_date_source: "none" });
    uploadMock.mockResolvedValueOnce({
      id: 42,
      title: null,
      captured_date_source: "none",
    });

    render(<ProgressiveArtworkForm visitId={1} returnToVisitAfterDraft />);

    const file = new File(["pixels"], "photo.png", { type: "image/png" });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    fireEvent.click(screen.getByTestId("save-draft"));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/visits/1");
    });
  });

  it("shows photo date prompt after quick draft save without redirect", async () => {
    postMock.mockResolvedValueOnce({ id: 42, title: null, visit_id: 1, captured_date_source: "none" });
    uploadMock.mockResolvedValueOnce({
      id: 42,
      title: null,
      visit_id: 1,
      captured_at: "2026-05-23T14:30:00Z",
      captured_date_source: "exif",
    });
    getMock.mockResolvedValueOnce({ id: 1, visit_date: "2026-05-25" });

    render(
      <ProgressiveArtworkForm
        visitId={1}
        redirectOnSave={false}
        openEnrichmentAfterSave={false}
      />
    );

    const file = new File(["pixels"], "photo.jpg", { type: "image/jpeg" });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });
    fireEvent.click(screen.getByTestId("save-draft"));

    expect(
      await screen.findByText(/This photo appears to have been taken on/i)
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it("shows friendly message instead of raw Failed to fetch", async () => {
    postMock.mockResolvedValueOnce({ id: 42, title: null, captured_date_source: "none" });
    uploadMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    render(<ProgressiveArtworkForm visitId={1} redirectOnSave={false} openEnrichmentAfterSave={false} />);

    const file = new File(["pixels"], "photo.png", { type: "image/png" });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    fireEvent.click(screen.getByTestId("save-draft"));

    await waitFor(() => {
      expect(screen.getByText("Connection issue — try again.")).toBeInTheDocument();
      expect(screen.queryByText("Failed to fetch")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    });
  });
});


it("completes a note-only edit even when the existing photo has an EXIF date", async () => {
  const existing = { id: 22, title: "Four Dancers", captured_date_source: "exif", captured_at: "2025-12-09T20:00:00Z", tour_notes: "Cropping", tour_learning: [] };
  putMock.mockResolvedValueOnce(existing);
  const onComplete = vi.fn();
  render(<ProgressiveArtworkForm artwork={existing as import("@/lib/types").Artwork} onComplete={onComplete} />);
  fireEvent.click(screen.getByRole("button", { name: "Add details first" }));
  fireEvent.click(screen.getByRole("button", { name: "Save with details" }));
  await waitFor(() => expect(onComplete).toHaveBeenCalledWith(existing));
  cleanup();
});
