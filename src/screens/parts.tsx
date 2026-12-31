import type { CSSProperties, ReactNode } from "react";
import { cx } from "../ui/cx";
import { tool } from "./tokens";

/** A deep groove ball bearing seen face on: rings, balls and a seal lip. */
export function BearingGlyph({
  size = 160,
  ring = "#C2CCDB",
  accent = "#D4AF37",
  className,
}: {
  size?: number;
  ring?: string;
  accent?: string;
  className?: string;
}) {
  const balls = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + Math.cos(a) * 31, y: 50 + Math.sin(a) * 31 };
  });
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="none" stroke={ring} strokeWidth="5" />
      <circle cx="50" cy="50" r="41.5" fill="none" stroke={ring} strokeOpacity="0.35" strokeWidth="0.75" />
      {balls.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r="5.6" fill="none" stroke={accent} strokeWidth="1.4" />
      ))}
      <circle cx="50" cy="50" r="22" fill="none" stroke={ring} strokeWidth="5" />
      <circle cx="50" cy="50" r="15" fill="none" stroke={ring} strokeOpacity="0.5" strokeWidth="0.75" />
      <circle cx="50" cy="50" r="1.2" fill={accent} />
    </svg>
  );
}

/** The lime pointer that carries the action through every chapter. */
export function LimeCursor({ style, pressed }: { style?: CSSProperties; pressed?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-50 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={style}
    >
      <span
        className={cx(
          "absolute -top-6 -left-6 size-12 rounded-full border-[3px] border-[#e5ff00] transition-[transform,opacity] duration-500",
          pressed ? "scale-150 opacity-0" : "scale-50 opacity-0",
        )}
      />
      <svg
        width="44"
        height="44"
        viewBox="0 0 24 24"
        className={cx("drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)] transition-transform duration-200", pressed && "scale-90")}
      >
        <path d="M3 2.5 20 11l-7.2 1.8L9.6 20z" fill={tool.lime} stroke="#222220" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** Window chrome shared by the screens: dots, a context pill and the demo tag. */
export function WindowBar({ title, dark }: { title: ReactNode; dark?: boolean }) {
  return (
    <div
      className={cx(
        "flex h-[40px] shrink-0 items-center gap-4 border-b px-4 transition-colors duration-700",
        dark ? "border-white/[0.07] bg-[#0b0f16] text-[#C2CCDB]" : "border-black/[0.07] bg-[#f4f4f1] text-[#55554f]",
      )}
    >
      <div className="flex gap-[7px]" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cx("size-[12px] rounded-full", dark ? "bg-white/15" : "bg-black/12")} />
        ))}
      </div>
      <div
        className={cx(
          "mx-auto flex h-[28px] min-w-[420px] items-center justify-center truncate rounded-md px-4 text-[16px] transition-colors duration-700",
          dark ? "bg-white/[0.06]" : "bg-black/[0.05]",
        )}
      >
        {title}
      </div>
      <span
        className={cx(
          "rounded-[5px] border-[1.5px] px-2 py-[2px] font-mono text-[13px] font-semibold tracking-[0.14em] uppercase",
          dark ? "border-white/30 text-white/75" : "border-black/30 text-black/65",
        )}
      >
        Demo
      </span>
    </div>
  );
}

/** Lightweight TypeScript highlighting for the short excerpts on screen. */
export function Code({
  code,
  highlight = [],
  className,
  dim,
  fontSize = 20,
  lineNumbers = true,
  startLine = 1,
}: {
  code: string;
  highlight?: number[];
  className?: string;
  dim?: boolean;
  /** px, or a CSS length */
  fontSize?: number | string;
  lineNumbers?: boolean;
  startLine?: number;
}) {
  const lines = code.split("\n");
  return (
    <pre
      className={cx("font-mono leading-[1.62] whitespace-pre text-[#d7dce4]", className)}
      style={{ fontSize }}
    >
      {lines.map((line, i) => {
        const on = highlight.includes(i + 1);
        return (
          <span
            key={i}
            className={cx(
              "relative flex transition-[background-color,opacity] duration-500",
              on ? "bg-[#e5ff00]/[0.13]" : "",
              dim && !on && highlight.length > 0 ? "opacity-45" : "",
            )}
          >
            {on && <span className="absolute top-0 bottom-0 left-0 w-[4px] bg-[#e5ff00]" />}
            {lineNumbers && (
              <span className="w-[2.6em] shrink-0 pr-[1em] text-right text-[#5c6577] select-none">
                {i + startLine}
              </span>
            )}
            <span className="pr-4">{tokenize(line)}</span>
          </span>
        );
      })}
    </pre>
  );
}

const KEYWORDS = new Set([
  "const", "let", "await", "async", "return", "if", "function", "new", "typeof", "try", "catch", "true", "false", "null",
]);

function tokenize(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\b\d+\b)|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(line))) {
    const [tok, comment, str, num, word] = m;
    let color: string | undefined;
    if (comment) color = "#7d8799";
    else if (str) color = "#c3e88d";
    else if (num) color = "#f78c6c";
    else if (word && KEYWORDS.has(word)) color = "#c792ea";
    else if (word && /^[A-Z]/.test(word)) color = "#ffcb6b";
    else if (word && line[m.index + word.length] === "(") color = "#82aaff";
    out.push(
      color ? (
        <span key={key++} style={{ color, fontStyle: comment ? "italic" : undefined }}>
          {tok}
        </span>
      ) : (
        <span key={key++}>{tok}</span>
      ),
    );
  }
  return out;
}
