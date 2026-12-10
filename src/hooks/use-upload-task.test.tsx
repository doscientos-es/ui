import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useUploadTask } from "./use-upload-task";

describe("useUploadTask", () => {
  it("tracks progress and completes successfully", async () => {
    const action = vi.fn(async ({ onProgress }: { onProgress: (percentage: number) => void }) => {
      onProgress(125);
      return "stored";
    });
    const { result } = renderHook(() => useUploadTask(action));
    let uploaded: string | null = null;

    await act(async () => {
      uploaded = await result.current.run();
    });

    expect(uploaded).toBe("stored");
    expect(result.current.status).toBe("success");
    expect(result.current.progress).toBe(100);
    expect(result.current.isUploading).toBe(false);
  });

  it("aborts the active action and exposes the cancelled state", async () => {
    const action = vi.fn(
      ({ signal, onProgress }: { signal: AbortSignal; onProgress: (percentage: number) => void }) =>
        new Promise<string>((_resolve, reject) => {
          onProgress(34);
          signal.addEventListener(
            "abort",
            () => reject(new DOMException("Upload cancelled.", "AbortError")),
            { once: true },
          );
        }),
    );
    const { result } = renderHook(() => useUploadTask(action));
    let upload!: Promise<string | null>;

    act(() => {
      upload = result.current.run();
    });
    act(() => result.current.cancel());

    await act(async () => {
      await expect(upload).rejects.toMatchObject({ name: "AbortError" });
    });
    expect(action.mock.calls[0]?.[0].signal.aborted).toBe(true);
    expect(result.current.status).toBe("cancelled");
    expect(result.current.error).toBeNull();
  });

  it("prevents a second upload while one is already active", async () => {
    let finish!: (value: number) => void;
    const action = vi.fn(() => new Promise<number>((resolve) => (finish = resolve)));
    const { result } = renderHook(() => useUploadTask(action));
    let first!: Promise<number | null>;

    act(() => {
      first = result.current.run();
    });
    await expect(result.current.run()).resolves.toBeNull();
    await act(async () => {
      finish(1);
      await expect(first).resolves.toBe(1);
    });
    expect(action).toHaveBeenCalledOnce();
  });
});
