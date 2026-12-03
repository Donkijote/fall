import { useEffect, useState, type ReactNode } from "react";

import { ActionButton } from "@/components/actions/ActionButton";
import { FramedCard } from "@/components/surfaces/FramedCard";
import { artworkLoader } from "@/infrastructure/adapters/assets/artworkLoader";

export function ArtworkGate({
  urls,
  children,
  exit,
  onReady,
}: {
  urls: readonly string[];
  children: ReactNode;
  exit: () => void;
  onReady?: () => void;
}) {
  const signature = [...new Set(urls)].join("\n");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ signature: "", completed: 0, ready: false, failed: false });
  useEffect(() => {
    let cancelled = false;
    let completed = 0;
    let failed = false;
    const assets = signature ? signature.split("\n") : [];
    setState({ signature, completed, ready: assets.length === 0, failed });
    // The group deadline bounds slow batches as well as individual requests.
    const timer = setTimeout(() => {
      cancelled = true;
      setState({ signature, completed, ready: false, failed: true });
    }, 60000);
    let cursor = 0;
    async function worker() {
      while (!cancelled && !failed && cursor < assets.length) {
        const url = assets[cursor++];
        try {
          await artworkLoader.load(url);
          completed++;
        } catch {
          failed = true;
        }
        if (!cancelled)
          setState({ signature, completed, ready: !failed && completed === assets.length, failed });
      }
    }
    void Promise.all(Array.from({ length: Math.min(4, assets.length) }, worker)).finally(() =>
      clearTimeout(timer),
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [signature, attempt]);

  useEffect(() => {
    if (state.signature === signature && state.ready) onReady?.();
  }, [state.signature, signature, state.ready, onReady]);

  if (state.signature === signature && state.ready) return children;
  const failed = state.signature === signature && state.failed;
  return (
    <div className="relative z-30 grid size-full min-h-64 place-items-center bg-background p-4 text-foreground">
      <FramedCard className="grid max-w-md gap-4 p-6 text-center">
        <h1 className="text-xl">{failed ? "Artwork unavailable" : "Preparing artwork"}</h1>
        <p role="status" aria-live="polite">
          {failed
            ? "The artwork could not be loaded. Check your connection and try again shortly."
            : `${state.signature === signature ? state.completed : 0} of ${new Set(urls).size} images ready`}
        </p>
        {!failed && (
          <progress
            className="w-full accent-primary"
            aria-label="Artwork loading"
            value={state.signature === signature ? state.completed : 0}
            max={Math.max(1, new Set(urls).size)}
          />
        )}
        <div className="flex flex-wrap justify-center gap-2">
          {failed && (
            <ActionButton tone="primary" onClick={() => setAttempt((value) => value + 1)}>
              Retry
            </ActionButton>
          )}
          <ActionButton onClick={exit}>Back</ActionButton>
        </div>
      </FramedCard>
    </div>
  );
}
