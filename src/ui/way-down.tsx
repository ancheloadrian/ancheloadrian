import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LAST_HIT, handover, loadWorld, type WayDown } from "../keyboard/handover";
import { KEYBOARD_PATH } from "../keyboard/words";

/* The way down to the keyboard page. Hit Thock five times and the fifth knocks him off his feet: he falls
   out of the bottom of the screen, a blue curtain comes up as if the page were following him down, and the
   visitor is at /keyboard, where he comes in at the top (src/keyboard/world/arrival.ts).

   The curtain looks like the keyboard page before its 3D is there, and the change of page happens behind it
   without leaving the document, so nothing flashes, and the browser still lets his landing make a sound. */

export function useWayDown() {
  const router = useRouter();
  const [down, setDown] = useState(false);
  const hits = useRef(0);
  const voice = useRef<typeof import("../keyboard/sound").sound | null>(null);

  // Next.js keeps this page in memory while the visitor is on the keyboard: Back finds it as it was before
  useLayoutEffect(
    () => () => {
      hits.current = 0;
      setDown(false);
    },
    [],
  );

  const way: WayDown = useMemo(
    () => ({
      hit() {
        const n = ++hits.current;
        // whoever hits him once may go on: fetch the next page now, so that it is there when he falls
        if (n === 1) {
          router.prefetch(KEYBOARD_PATH);
          loadWorld().catch(() => {});
          import("../keyboard/sound").then((m) => { voice.current = m.sound; }, () => {});
        }
        // browsers only let a page make a sound from inside a click: this is the last one before he lands
        if (n === LAST_HIT) voice.current?.unlock();
        return n;
      },
      follow: () => setDown(true),
    }),
    [router],
  );

  const go = useCallback(() => {
    handover.falling = true;
    // a #section left in the address would win over the visitor's place when they come back up
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
    router.push(KEYBOARD_PATH, { scroll: false });
  }, [router]);
  return { way, curtain: down ? <Curtain onClosed={go} /> : null };
}

/** Comes up from the bottom of the screen, faster and faster, and stays. */
function Curtain({ onClosed }: { onClosed: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { onClosed(); return; }
    const rise = el.animate({ transform: ["translateY(100%)", "none"] }, { duration: 420, easing: "cubic-bezier(0.5, 0, 0.6, 1)" });
    rise.finished.then(onClosed, () => {});
    return () => rise.cancel();
  }, [onClosed]);
  return (
    <div ref={box} className="curtain" aria-hidden="true">
      <div className="rush" />
    </div>
  );
}

/** Without the live 3D (still loading, or no WebGL) there is only his picture on the headline. It takes hits
    as well: it rocks, and at the fifth it falls. */
export function hitPicture(slot: HTMLElement, way: WayDown) {
  if (document.documentElement.dataset.scene === "live") return; // the stage listens for itself (src/scene/stage.ts)
  const n = way.hit(), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (n > LAST_HIT) return;
  if (n === LAST_HIT) {
    if (calm) { way.follow(); return; }
    slot
      .animate({ transform: ["none", "rotate(-12deg)", "translateY(110vh) rotate(-250deg)"], offset: [0, 0.35, 1], zIndex: [9, 9, 9] }, { duration: 1000, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)", fill: "forwards" })
      .finished.then((fall) => { way.follow(); window.setTimeout(() => fall.cancel(), 2000); }, () => {});
    return;
  }
  if (calm) return;
  const a = 2 + n * 2.5;
  slot.animate({ transform: [0, -a, a * 0.7, -a * 0.4, a * 0.2, 0].map((d) => `rotate(${d}deg)`) }, { duration: 900, easing: "ease-out" });
}
