import { useCallback, useEffect, useRef, useState } from "react";

export type UploadTaskStatus = "idle" | "uploading" | "success" | "error" | "cancelled";
export type UploadTaskOptions = {
  signal: AbortSignal;
  onProgress: (percentage: number) => void;
};

/** Owns one upload's progress and AbortController lifecycle for client components. */
export function useUploadTask<Result>(action: (options: UploadTaskOptions) => Promise<Result>) {
  const [status, setStatus] = useState<UploadTaskStatus>("idle");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      controllerRef.current?.abort();
    };
  }, []);

  const run = useCallback(async (): Promise<Result | null> => {
    if (controllerRef.current) return null;

    const controller = new AbortController();
    controllerRef.current = controller;
    setStatus("uploading");
    setProgress(0);
    setError(null);
    try {
      const result = await action({
        signal: controller.signal,
        onProgress: (percentage) => {
          if (mountedRef.current && Number.isFinite(percentage)) {
            setProgress(Math.max(0, Math.min(100, percentage)));
          }
        },
      });
      if (controller.signal.aborted) {
        throw Object.assign(new Error("Upload cancelled."), { name: "AbortError" });
      }
      if (mountedRef.current) setStatus("success");
      return result;
    } catch (cause) {
      const abortedByError =
        typeof cause === "object" &&
        cause !== null &&
        "name" in cause &&
        cause.name === "AbortError";
      const cancelled = controller.signal.aborted || abortedByError;
      const failure = cancelled
        ? cause instanceof Error
          ? cause
          : Object.assign(new Error("Upload cancelled."), { name: "AbortError" })
        : cause instanceof Error
          ? cause
          : new Error("The upload failed.");
      if (mountedRef.current) {
        setStatus(cancelled ? "cancelled" : "error");
        setError(cancelled ? null : failure);
      }
      throw failure;
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  }, [action]);

  const cancel = useCallback(() => controllerRef.current?.abort(), []);

  return { cancel, error, progress, run, status, isUploading: status === "uploading" };
}
