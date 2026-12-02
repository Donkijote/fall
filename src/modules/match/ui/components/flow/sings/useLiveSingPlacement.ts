import { useEffect, useState, type CSSProperties, type RefObject } from "react";

import { singPlacement } from "../../../../application/singPlacement";

/** Retarget beside a live portrait/nameplate without restarting its animation. */
export function useLiveSingPlacement(
  board: RefObject<HTMLDivElement | null>,
  player: string,
  result: boolean,
  study: { maxWidth: number; aspectRatio: number },
) {
  const [placement, setPlacement] = useState<CSSProperties>();
  useEffect(() => {
    const element = board.current;
    const seat = [...(element?.querySelectorAll<HTMLElement>("[data-match-seat]") ?? [])].find(
      (seat) => seat.dataset.matchSeat === player,
    );
    const anchor = seat?.querySelector<HTMLElement>("[data-sing-seat-anchor]") ?? seat;
    if (!element) return;
    const measure = () => {
      const bounds = element.getBoundingClientRect();
      if (result) {
        const width = Math.min(
          study.maxWidth,
          bounds.width * 0.56,
          bounds.height * 0.8 * study.aspectRatio,
        );
        setPlacement({
          width,
          height: width / study.aspectRatio,
          left: (bounds.width - width) / 2,
          top: (bounds.height - width / study.aspectRatio) / 2,
        });
      } else if (anchor) {
        const rect = anchor.getBoundingClientRect();
        const label = seat?.querySelector("[data-sing-seat-label]")?.getBoundingClientRect();
        setPlacement(
          singPlacement(
            bounds,
            {
              left: Math.min(rect.left, label?.left ?? rect.left) - bounds.left,
              right: Math.max(rect.right, label?.right ?? rect.right) - bounds.left,
              top: rect.top - bounds.top,
              bottom: rect.bottom - bounds.top,
            },
            study,
          ),
        );
      } else {
        const width = Math.min(
          study.maxWidth,
          bounds.width * 0.36,
          bounds.height * 0.7 * study.aspectRatio,
        );
        setPlacement({ width, left: (bounds.width - width) / 2, top: bounds.height * 0.1 });
      }
    };
    measure();
    let nextFrame = 0;
    const remeasure = () => {
      measure();
      cancelAnimationFrame(nextFrame);
      nextFrame = requestAnimationFrame(measure);
    };
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(remeasure);
    observer?.observe(element);
    if (anchor) observer?.observe(anchor);
    if (seat) observer?.observe(seat);
    const label = seat?.querySelector("[data-sing-seat-label]");
    if (label) observer?.observe(label);
    window.addEventListener("resize", remeasure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", remeasure);
      cancelAnimationFrame(nextFrame);
    };
  }, [board, player, result, study]);

  return placement;
}
