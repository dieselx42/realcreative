import type { Metadata } from "next";
import Link from "next/link";

import { listScanRequests } from "@/lib/store";

import { logoutAction } from "./login/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin · Scan requests",
  robots: { index: false, follow: false },
};

// Access is gated by the login page + signed session cookie (src/middleware.ts,
// src/app/admin/login, ADMIN_PASSWORD).
export default async function AdminPage() {
  let scans: Awaited<ReturnType<typeof listScanRequests>> = [];
  let loadError: string | null = null;
  try {
    scans = await listScanRequests();
  } catch (error) {
    console.error("Admin: failed to load scan requests", error);
    loadError = error instanceof Error ? error.message : "Unknown error";
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container-page flex h-16 items-center justify-between">
          <span className="text-lg font-bold text-ink">
            Admin · Scan requests
          </span>
          <div className="flex items-center gap-3">
            <Link href="/" className="btn-secondary">
              Back to site
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="btn-secondary">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="container-page py-10">
        {loadError ? (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Couldn&apos;t load scans from the database: {loadError}
          </div>
        ) : null}

        {scans.length > 0 ? (
          <div className="mb-4 flex gap-6 text-sm text-ink-soft">
            <span>
              <span className="font-semibold text-ink">{scans.length}</span>{" "}
              {scans.length === 1 ? "scan" : "scans"}
            </span>
            <span>
              <span className="font-semibold text-ink">
                {scans.filter((s) => s.leadId).length}
              </span>{" "}
              lead{scans.filter((s) => s.leadId).length === 1 ? "" : "s"} captured
            </span>
          </div>
        ) : null}

        {scans.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-ink-muted">
            No scans yet. Run one from the{" "}
            <Link href="/" className="font-medium text-brand-600 underline">
              landing page
            </Link>{" "}
            and it&apos;ll show up here.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Created</th>
                  <th className="px-4 py-3 font-semibold">Restaurant</th>
                  <th className="px-4 py-3 font-semibold">Website</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Lead</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3 text-ink-soft">
                      {new Date(scan.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-ink">
                      {scan.businessName ?? (
                        <span className="text-ink-muted">—</span>
                      )}
                      {scan.city ? (
                        <span className="block text-xs text-ink-muted">
                          {scan.city}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{scan.websiteUrl}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-ink-soft">
                        {scan.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {scan.leadId ? (
                        <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                          Lead captured
                        </span>
                      ) : (
                        <span className="text-xs text-ink-muted">Anonymous</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/results/${scan.id}`}
                        className="font-medium text-brand-600 hover:underline"
                      >
                        View result
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
