"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "./ui";

/** Scales fixed-size content (a screen or a diagram) to the width of its frame. */
export default function FitBox({
  width,
  height,
  children,
  className,
  label,
}: {
  width: number;
  height: number;
  children: ReactNode;
  className?: string;
  /** When set, the box is an image for assistive technology. */
  label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / width);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div
      ref={ref}
      {...(label ? { role: "img", "aria-label": label } : {})}
      className={cx("relative w-full overflow-hidden", className)}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <div
        aria-hidden={label ? true : undefined}
        className="absolute top-0 left-0 origin-top-left"
        style={{ width, height, transform: `scale(${scale})`, visibility: scale ? "visible" : "hidden" }}
      >
        {children}
      </div>
    </div>
  );
}
