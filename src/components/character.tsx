import type { State } from "@/lib/activity";
import { CREW, type CrewMember } from "@/lib/crew";

type Props = { who: CrewMember; state: State; size?: number };

/** Decorative: the status is always written next to it. */
export function Character({ who, state, size }: Props) {
  const asleep = state === "paused" || state === "dozing";
  return (
    <span
      className="character"
      data-state={state}
      style={{ width: size, height: size, "--delay": `${-CREW.indexOf(who) * 0.37}s` } as React.CSSProperties}
      aria-hidden="true"
    >
      <img src={`/crew/${who}${asleep ? "-asleep" : ""}.webp`} alt="" width={192} height={192} />
    </span>
  );
}
