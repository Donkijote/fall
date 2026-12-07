import { Copy, Minus, Square, X } from "lucide-react";

type WindowControlsProps = {
  maximized: boolean;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
};

/** Platform caption actions deliberately keep Windows' compact square targets. */
export function WindowControls({
  maximized,
  onMinimize,
  onToggleMaximize,
  onClose,
}: WindowControlsProps) {
  const control =
    "grid h-10 w-12 place-items-center text-white outline-none hover:bg-artwork-shadow/45 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
  return (
    <div
      role="group"
      aria-label="Window controls"
      aria-live="off"
      className="fixed top-0 right-0 z-[110] flex select-none"
      onPointerDown={(event) => {
        // Caption actions do not steal focus from an app dialog or dismiss it.
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <button type="button" className={control} aria-label="Minimize window" onClick={onMinimize}>
        <Minus aria-hidden="true" className="size-3" strokeWidth={1.5} />
      </button>
      <button
        type="button"
        className={control}
        aria-label={maximized ? "Restore window" : "Maximize window"}
        onClick={onToggleMaximize}
      >
        {maximized ? (
          <Copy aria-hidden="true" className="size-3" strokeWidth={1.5} />
        ) : (
          <Square aria-hidden="true" className="size-3" strokeWidth={1.5} />
        )}
      </button>
      <button
        type="button"
        className={`${control} hover:bg-red-600 hover:text-white`}
        aria-label="Close window"
        onClick={onClose}
      >
        <X aria-hidden="true" className="size-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
