"use client";

import { useActionState } from "react";
import { signIn } from "@/app/actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <form action={action}>
      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        aria-invalid={error ? true : undefined}
        aria-describedby="password-error"
      />
      <span id="password-error" className="note" role="alert" data-ok="false">
        {error}
      </span>
      <button className="primary" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}
