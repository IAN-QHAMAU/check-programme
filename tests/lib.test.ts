import assert from "node:assert/strict";
import { test } from "node:test";
import { findAccounts } from "../src/lib/accounts.ts";
import { level, toState, toWeek } from "../src/lib/activity.ts";
import { createToken, verifyToken } from "../src/lib/session-token.ts";

const now = new Date("2027-01-01T08:00:00Z");

test("silent days are filled with zeros across a year boundary", () => {
  const week = toWeek([{ timestamp: "2026-12-31T00:00:00", total_rest_requests: 5, total_auth_requests: 1 }], now);
  assert.equal(week.length, 7);
  assert.equal(week[0].date, "2026-12-26");
  assert.deepEqual(week[5], { date: "2026-12-31", requests: 6 });
  assert.deepEqual(week[6], { date: "2027-01-01", requests: 0 });
});

test("states", () => {
  const silent = toWeek([], now);
  assert.equal(toState("INACTIVE", null), "paused");
  assert.equal(toState("ACTIVE_HEALTHY", silent), "quiet");
  assert.equal(toState("ACTIVE_HEALTHY", null), "awake");
  assert.equal(toState("RESTORING", null), "waking");
  assert.equal(toState("PAUSING", null), "dozing");
  assert.equal(toState("ACTIVE_UNHEALTHY", silent), "trouble");
});

test("levels", () => assert.deepEqual([0, 1, 10, 100, 57710].map(level), [0, 1, 2, 3, 4]));

test("accounts come from any SUPABASE_TOKEN variable", () => {
  const found = findAccounts({
    SUPABASE_TOKEN: "a",
    SUPABASE_TOKEN_MY_SHOP: " b ",
    SUPABASE_TOKEN_COPY: "a",
    SUPABASE_TOKEN_EMPTY: "",
    SUPABASE_TOKENS: "c",
    OTHER: "d",
  });
  assert.deepEqual(found, [
    { id: "SUPABASE_TOKEN", name: "My account", token: "a" },
    { id: "SUPABASE_TOKEN_MY_SHOP", name: "My shop", token: "b" },
  ]);
});

test("sessions expire and cannot be forged", () => {
  const password = "a-long-test-password";
  const token = createToken(password, 0);
  assert.equal(verifyToken(token, password, 1), true);
  assert.equal(verifyToken(token, password, 31 * 86_400_000), false);
  assert.equal(verifyToken(token, "another-long-password", 1), false);
  assert.equal(verifyToken(`9${token}`, password, 1), false);
  assert.equal(verifyToken(undefined, password), false);
});
