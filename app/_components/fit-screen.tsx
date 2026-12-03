import { Screen } from "../_screens/screen";
import { SCREEN_H, SCREEN_W } from "../_screens/tokens";
import FitBox from "./fit-box";
import { cx } from "./ui";

/** A flat, scaled copy of the laptop screen for static previews and the gallery. */
export default function FitScreen({
  chapter,
  step,
  label,
  className,
}: {
  chapter: number;
  step: number;
  label: string;
  className?: string;
}) {
  return (
    <FitBox
      width={SCREEN_W}
      height={SCREEN_H}
      label={label}
      className={cx(
        "rounded-[clamp(0.75rem,1.6vw,1.25rem)] bg-graphite shadow-[0_30px_60px_-36px_rgba(34,34,32,0.55)]",
        className,
      )}
    >
      <Screen chapter={chapter} step={step} />
    </FitBox>
  );
}
