import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DocumentRevisionTimeline } from "./document-revisions";

describe("DocumentRevisionTimeline", () => {
  it("shows the current revision and actions for older revisions", () => {
    const onDownload = vi.fn();
    const onRestore = vi.fn();
    render(
      <DocumentRevisionTimeline
        revisions={[
          { id: "v2", version: 2, createdAt: "2026-12-08T10:00:00Z", isCurrent: true },
          { id: "v1", version: 1, createdAt: "2026-12-07T10:00:00Z" },
        ]}
        onDownload={onDownload}
        onRestore={onRestore}
      />,
    );

    expect(screen.getByText("Actual")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Descargar versión 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Restaurar versión 1" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Restaurar versión 2" })).toBeNull();
  });

  it("renders an empty state", () => {
    render(<DocumentRevisionTimeline revisions={[]} />);
    expect(screen.getByText("Todavía no hay historial de versiones.")).toBeTruthy();
  });
});
