import { useSyncExternalStore } from "react";
import { profile } from "../content";

/** The time where Adrian is, written "9.41 am". */
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: profile.timeZone, hour: "numeric", minute: "2-digit", hour12: true });
export const timeThere = () => clock.format(new Date()).replace(":", ".");

const everyFewSeconds = (tick: () => void) => {
  const id = window.setInterval(tick, 5000);
  return () => window.clearInterval(id);
};
/** The same, kept to the minute. The pages are prerendered, so the server leaves it empty and the
    browser fills it in. */
export const useTimeThere = () => useSyncExternalStore(everyFewSeconds, timeThere, () => "");
