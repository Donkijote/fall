/** Board-relative layout. The declaring seat remains visible beside its scroll. */
export function pairPlacement(
  board: { width: number; height: number },
  seat: { left: number; right: number; top: number; bottom: number },
) {
  const inset = 8;
  const width = Math.max(0, Math.min(304, board.width * 0.36, (board.height - inset * 2) * 0.64));
  const height = width * 1.25;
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
