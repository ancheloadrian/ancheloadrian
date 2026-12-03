import type { ReactNode, SVGProps } from "react";

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Shared horizontal gutter: type sits close to the edge, as in the reference. */
export const gutter = "px-gutter";

type IconProps = SVGProps<SVGSVGElement>;

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 48 16" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true" {...props}>
      <path d="M0 8h46M39 1l7 7-7 7" />
    </svg>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" {...props}>
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 24" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true" {...props}>
      <path d="M8 0v22M1 15l7 7 7-7" />
    </svg>
  );
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" {...props}>
      <path d="M8 14V2M3 7l5-5 5 5" />
    </svg>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" {...props}>
      <path d="M8 2v9M4 7.5 8 11.5l4-4M2.5 14h11" />
    </svg>
  );
}

/** Small four-point sparkle, the reference's quiet ornament. */
export function SparkleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M8 0c.5 4.2 1.8 6.7 8 8-6.2 1.3-7.5 3.8-8 8-.5-4.2-1.8-6.7-8-8 6.2-1.3 7.5-3.8 8-8Z" />
    </svg>
  );
}

/** "ABOUT →" style section label from the reference. */
export function SectionLabel({ children, id, className }: { children: ReactNode; id?: string; className?: string }) {
  return (
    <p id={id} className={cx("type-label flex items-center gap-6 text-ink", className)}>
      <span>{children}</span>
      <ArrowRightIcon className="h-3 w-12 text-ink" />
    </p>
  );
}

/** A text link that reads as a link without shouting. */
export function QuietLink({
  href,
  children,
  external,
  className,
  download,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
  download?: string;
}) {
  return (
    <a
      href={href}
      download={download}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      className={cx(
        "group inline-flex items-center gap-2 underline decoration-[0.5px] underline-offset-[0.3em] transition-[text-decoration-color] duration-300 hover:decoration-transparent",
        className,
      )}
    >
      <span>
        {children}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </span>
      {external && <ArrowUpRightIcon className="size-3.5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />}
    </a>
  );
}
