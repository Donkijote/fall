import { cn } from "cn";
import gsap from "gsap";
import { useEffect, useImperativeHandle, useRef } from "react";
import type { ComponentProps } from "react";

import outlineArtwork from "@/assets/ui/actions/outline.webp";
import primaryArtwork from "@/assets/ui/actions/primary.webp";
import { Button } from "@/components/ui/button";
import { artworkLoader } from "@/infrastructure/adapters/assets/artworkLoader";
import { useReducedMotion } from "@/infrastructure/ui/hooks/useGamePreferences";

import { useGSAP } from "@gsap/react";

import { useBorderGlint } from "../surfaces/useBorderGlint";
import "./ActionButton.css";

export type ActionButtonProps = Omit<ComponentProps<typeof Button>, "variant" | "size"> & {
  tone?: "primary" | "quiet" | "outline";
  iconOnly?: boolean;
};

const buttonVariants = { primary: "default", quiet: "ghost", outline: "outline" } as const;

export function ActionButton({
  className,
  tone = "quiet",
  iconOnly = false,
  ref,
  ...props
}: ActionButtonProps) {
  const animateSurface = iconOnly || tone === "quiet";
  const button = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  useImperativeHandle(ref, () => button.current!);

  useGSAP(
    () => {
      const element = button.current;
      if (!element || !animateSurface || reducedMotion) return;

      const reveal = gsap.fromTo(
        element,
        { "--action-reveal": 0 },
        { "--action-reveal": 1, duration: 0.24, ease: "power2.out", paused: true },
      );
      const navigation = element.classList.contains("game-navigation-item");
      const light = navigation
        ? gsap
            .timeline({ paused: true })
            .fromTo(
              element,
              { "--navigation-light": 0, "--navigation-pass": "0%" },
              {
                "--navigation-light": 1,
                "--navigation-pass": "100%",
                duration: 0.38,
                ease: "power1.inOut",
              },
            )
            .to(element, { "--navigation-light": 0, duration: 0.12 })
        : null;
      let wasActive = false;
      const sync = () => {
        const active =
          !element.matches(':disabled, [aria-disabled="true"]') &&
          element.matches(':hover, :focus-visible, [aria-expanded="true"], [aria-current="page"]');
        if (active && !wasActive) light?.restart();
        if (!active) light?.pause(0);
        wasActive = active;
        if (active) reveal.play();
        else reveal.reverse();
      };
      const observer = new MutationObserver(sync);
      observer.observe(element, {
        attributeFilter: ["aria-expanded", "aria-current", "disabled", "aria-disabled"],
      });
      const events = ["pointerenter", "pointerleave", "focus", "blur"];
      events.forEach((event) => element.addEventListener(event, sync));
      sync();
      return () => {
        observer.disconnect();
        events.forEach((event) => element.removeEventListener(event, sync));
      };
    },
    { dependencies: [animateSurface, reducedMotion], revertOnUpdate: true },
  );

  useEffect(() => {
    const element = button.current;
    if (!element || iconOnly) return;
    let cancelled = false;
    element.style.setProperty("--action-art", "none");
    element.removeAttribute("data-artwork-ready");
    void artworkLoader
      .load(tone === "primary" ? primaryArtwork : outlineArtwork)
      .then((image) => {
        if (!cancelled && image.src) {
          element.style.setProperty("--action-art", `url("${image.src}")`);
          element.setAttribute("data-artwork-ready", "");
        }
      })
      .catch(() => {}); // Solid semantic colors remain usable without decoration.
    return () => {
      cancelled = true;
      element.style.removeProperty("--action-art");
      element.removeAttribute("data-artwork-ready");
    };
  }, [tone, iconOnly]);

  const glint = !iconOnly;
  useBorderGlint(button, glint);

  return (
    <Button
      {...props}
      ref={button}
      variant={iconOnly ? "ghost" : buttonVariants[tone]}
      size={iconOnly ? "icon" : "default"}
      data-tone={tone}
      data-icon-ornament={iconOnly ? "" : undefined}
      data-glint={glint ? "" : undefined}
      data-frame={!iconOnly ? "" : undefined}
      className={cn(
        "game-button h-auto min-h-11 min-w-11 gap-2.5 rounded-md px-4 py-2.5 transition-none active:not-aria-[haspopup]:translate-y-0 text-sm",
        !iconOnly &&
          "relative border-transparent px-6 bg-transparent! hover:bg-transparent! aria-expanded:bg-transparent!",
        !iconOnly &&
          tone === "primary" &&
          "title-type text-primary-foreground uppercase tracking-wide hover:text-primary-foreground text-sm lg:text-base",
        tone === "primary" && "min-h-11 lg:min-h-12",
        !iconOnly &&
          tone === "outline" &&
          "text-artwork-foreground hover:text-artwork-foreground aria-expanded:text-artwork-foreground",
        !iconOnly &&
          tone === "quiet" &&
          "enabled:hover:text-artwork-foreground focus-visible:text-artwork-foreground aria-expanded:text-artwork-foreground",
        iconOnly &&
          "relative border-transparent bg-transparent! text-foreground hover:bg-transparent!",
        iconOnly &&
          "game-button-icon p-2.5 [&_svg:not([class*='size-'])]:size-[clamp(22px,1.9vw,30px)] [&_svg]:stroke-[1.5]",
        className,
      )}
    />
  );
}
