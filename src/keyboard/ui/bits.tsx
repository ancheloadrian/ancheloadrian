import type { ReactNode } from "react";
import type { Said } from "../words";

/* Small pieces that the whole keyboard page uses. */

/** Draws the [keys] in a sentence. */
export function Keys({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\])/).map((part, i) => (part.startsWith("[") ? <kbd key={i}>{part.slice(1, -1)}</kbd> : part));
}

/** A sentence that reads differently on a touch screen. Both are in the page and CSS shows the right one, so
    that it is right in the prerendered page too, before any script has run. */
export function Both({ said }: { said: Said }) {
  if (typeof said === "string") return <Keys text={said} />;
  return (
    <>
      <span className="kb-for-keys"><Keys text={said.keys} /></span>
      <span className="kb-for-touch"><Keys text={said.touch} /></span>
    </>
  );
}

const Icon = ({ children }: { children: ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const speaker = <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" />;

export const UpIcon = () => <Icon><path d="M12 20V5M6 11l6-6 6 6" /></Icon>;
export const MusicIcon = ({ on }: { on: boolean }) => (
  <Icon>
    <path d="M9 18V6l10-2v12" />
    <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
    <circle cx="16.5" cy="16" r="2.5" fill="currentColor" />
    {!on && <path d="M4 4l16 16" />}
  </Icon>
);
export const SoundIcon = ({ on }: { on: boolean }) => (
  <Icon>
    {speaker}
    {on ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
  </Icon>
);
export const HelpIcon = () => <Icon><path d="M9 9.2a3.1 3.1 0 1 1 4.6 2.7c-1 .6-1.6 1.2-1.6 2.4M12 18.2v.2" /></Icon>;
export const CloseIcon = () => <Icon><path d="M7 7l10 10M17 7L7 17" /></Icon>;
