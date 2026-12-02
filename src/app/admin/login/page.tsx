import type { Metadata } from "next";

import { isTotpEnabled } from "@/lib/totp";
import { safeNextPath } from "@/lib/admin-session";

import { loginAction } from "./actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

interface PageProps {
  searchParams: { error?: string; wait?: string; next?: string };
}

function errorMessage(error?: string, wait?: string): string | null {
  switch (error) {
    case "invalid":
      return "That didn’t work. Check the password and try again.";
    case "locked":
      return `Too many failed attempts. Try again in ${
        wait && wait.length < 40 ? wait : "a few minutes"
      }.`;
    case "disabled":
      return "Admin is disabled until ADMIN_PASSWORD is set.";
    default:
      return null;
  }
}

export default function AdminLoginPage({ searchParams }: PageProps) {
  const message = errorMessage(searchParams.error, searchParams.wait);
  const next = safeNextPath(searchParams.next);
  const needsCode = isTotpEnabled();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-bold text-ink">Admin sign in</h1>
        <p className="mt-1 text-sm text-ink-muted">
          My Restaurant Score · scan requests
        </p>

        {message ? (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {message}
          </div>
        ) : null}

        <form action={loginAction} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next} />

          <div>
            <label htmlFor="password" className="field-label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
              maxLength={256}
              className="field-input"
            />
          </div>

          {needsCode ? (
            <div>
              <label htmlFor="code" className="field-label">
                Authenticator code
              </label>
              <input
                id="code"
                name="code"
                type="text"
                inputMode="numeric"
                pattern="[0-9 ]*"
                required
                autoComplete="one-time-code"
                maxLength={7}
                placeholder="123456"
                className="field-input"
              />
            </div>
          ) : null}

          <button type="submit" className="btn-primary w-full">
            Sign in
          </button>
        </form>
      </div>
    </main>
  );
}
