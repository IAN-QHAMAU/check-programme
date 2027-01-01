import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CHECK_HOURS, formatCheck, nextCheck } from "../src/lib/schedule.ts";

test("next check, including after the last one of the day", () => {
  assert.equal(nextCheck(new Date("2027-01-01T01:00:00Z")), 3);
  assert.equal(nextCheck(new Date("2027-01-01T03:30:00Z")), 10);
  assert.equal(nextCheck(new Date("2027-01-01T20:00:00Z")), 3);
});

test("times follow the time zone", () => {
  const now = new Date("2027-01-01T01:00:00Z");
  assert.equal(formatCheck(3, "Africa/Nairobi", now), "6 am");
  assert.equal(formatCheck(3, "Asia/Kolkata", now), "8:30 am");
  assert.equal(formatCheck(3, "America/New_York", now), "10 pm");
});

test("hours match the cron jobs", () => {
  const { crons } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.deepEqual(crons.map((c: { schedule: string }) => Number(c.schedule.split(" ")[1])), CHECK_HOURS);
});
