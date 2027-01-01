import { level, type Day } from "@/lib/activity";

export const number = new Intl.NumberFormat("en-GB");
export const total = (week: Day[]) => week.reduce((sum, d) => sum + d.requests, 0);
const dayName = (date: string, weekday: "short" | "long") =>
  new Intl.DateTimeFormat("en-GB", { weekday, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

/** Small version for the list. The row's text already gives the total. */
export function MiniWeek({ week }: { week: Day[] }) {
  return (
    <span className="mini" aria-hidden="true">
      {week.map((d) => (
        <i key={d.date} data-level={level(d.requests)} />
      ))}
    </span>
  );
}

const compact = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });

export function WeekChart({ week }: { week: Day[] }) {
  return (
    <ul className="chart" aria-label="Requests per day">
      {week.map((d, i) => (
        <li key={d.date} data-today={i === 6}>
          <span className="sr">{`${dayName(d.date, "long")}: ${number.format(d.requests)}`}</span>
          <span aria-hidden="true">{compact.format(d.requests)}</span>
          <i data-level={level(d.requests)} aria-hidden="true" />
          <span aria-hidden="true">{dayName(d.date, "short")}</span>
        </li>
      ))}
    </ul>
  );
}
