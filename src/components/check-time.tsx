"use client";

import { useSyncExternalStore } from "react";
import { formatCheck } from "@/lib/schedule";

const never = () => () => {};

/** The time of a check in the visitor's own time zone. The server cannot know it, so it says UTC first. */
export function CheckTime({ hour }: { hour: number }) {
  return useSyncExternalStore(never, () => formatCheck(hour), () => `${formatCheck(hour, "UTC")} UTC`);
}
