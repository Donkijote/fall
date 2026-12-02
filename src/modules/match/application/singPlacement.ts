/** Board-relative layout. The declaring seat remains visible beside its illustration. */
export function singPlacement(
  board: { width: number; height: number },
  seat: { left: number; right: number; top: number; bottom: number },
  { aspectRatio, maxWidth }: { aspectRatio: number; maxWidth: number },
) {
  const inset = 8;
  const scale = board.width < 1024 ? 0.78 : 1;
  const width =
    scale *
    Math.max(
      0,
      Math.min(maxWidth, board.width * 0.36, (board.height - inset * 2) * 0.8 * aspectRatio),
    );
  const height = width / aspectRatio;
  const rightSpace = board.width - seat.right - inset;
  const leftSpace = seat.left - inset;
  const preferredLeft =
    rightSpace >= width || rightSpace >= leftSpace ? seat.right + inset : seat.left - width - inset;
  return {
    width,
    height,
    left: Math.max(inset, Math.min(preferredLeft, board.width - width - inset)),
    top: Math.max(
      inset,
      Math.min((seat.top + seat.bottom - height) / 2, board.height - height - inset),
    ),
  };
}
