"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";

import {
  COMMISSION_RATE_HIGH,
  COMMISSION_RATE_LOW,
  DIRECT_PAYMENT_COST,
  SHIFT_SHARE,
  estimateCommissions,
  parseSales,
} from "@/lib/commission";

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const pct = (n: number) => `${Math.round(n * 100)}%`;

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "delivery apps";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

/**
 * Shown only when the scan found orders going to delivery apps and no ordering
 * of the restaurant's own. We don't know their sales, so there is no number
 * until the owner enters one, and every figure comes from that entry.
 */
export function CommissionPanel({ marketplaces }: { marketplaces: string[] }) {
  const inputId = useId();
  const [value, setValue] = useState("");
  const estimate = useMemo(() => estimateCommissions(parseSales(value)), [value]);
  const where = marketplaces.length > 0 ? joinNames(marketplaces) : "delivery apps";

  return (
    <section className="mt-8 rounded-2xl border border-brand-200 bg-brand-50 p-6 shadow-sm print:break-inside-avoid">
      <h2 className="text-lg font-bold text-ink">
        What delivery-app commissions may cost you
      </h2>
      <p className="mt-2 text-sm text-ink-soft">
        We found ordering through {where} on your site, but no ordering of your
        own. Every order that goes through those apps carries a commission.
      </p>

      <label htmlFor={inputId} className="field-label mt-4">
        About how much do you sell through delivery apps each month?
      </label>
      <div className="relative max-w-xs">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-ink-muted">
          $
        </span>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="e.g. 10,000"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="field-input pl-7"
        />
      </div>
      <p className="mt-1 text-xs text-ink-muted">
        Your own figure, before fees. We don&rsquo;t know your sales, so we
        don&rsquo;t guess them.
      </p>

      <div aria-live="polite" aria-atomic="true" className="mt-4">
        {estimate ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-brand-100 bg-white p-4">
              <p className="text-sm font-medium text-ink-soft">
                Commissions at {pct(COMMISSION_RATE_LOW)}&ndash;
                {pct(COMMISSION_RATE_HIGH)}
              </p>
              <p className="mt-1 text-2xl font-extrabold text-ink">
                {money(estimate.paidLow)}&ndash;{money(estimate.paidHigh)}
                <span className="text-sm font-semibold text-ink-muted">
                  {" "}
                  / month
                </span>
              </p>
              <p className="text-sm text-ink-muted">
                {money(estimate.paidLow * 12)}&ndash;
                {money(estimate.paidHigh * 12)} a year
              </p>
            </div>
            <div className="rounded-xl border border-brand-100 bg-white p-4">
              <p className="text-sm font-medium text-ink-soft">
                If {pct(SHIFT_SHARE)} of that moved to your own ordering
              </p>
              <p className="mt-1 text-2xl font-extrabold text-brand-700">
                {money(estimate.keptLow)}&ndash;{money(estimate.keptHigh)}
                <span className="text-sm font-semibold text-ink-muted">
                  {" "}
                  / month kept
                </span>
              </p>
              <p className="text-sm text-ink-muted">
                {money(estimate.keptLow * 12)}&ndash;
                {money(estimate.keptHigh * 12)} a year
              </p>
            </div>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-brand-200 bg-white/60 p-4 text-sm text-ink-muted">
            {value.trim()
              ? "We couldn\u2019t read that as a number. Try something like 10,000 or 10k."
              : "Enter a number above to see what your commissions add up to."}
          </p>
        )}
      </div>

      <p className="mt-4 text-xs text-ink-muted">
        Delivery-app commissions commonly run about {pct(COMMISSION_RATE_LOW)}
        &ndash;{pct(COMMISSION_RATE_HIGH)} depending on the plan, so we show the
        range; check your own statements for your exact rate. Kept =
        sales moved &times; (commission &minus; about {pct(DIRECT_PAYMENT_COST)}{" "}
        payment cost). The {pct(SHIFT_SHARE)} is an example, not a prediction. It
        ignores promotions, delivery costs and orders you wouldn&rsquo;t get
        without the apps, and it isn&rsquo;t financial advice. To change the rate
        or the share, use the{" "}
        <Link
          href="/direct-ordering-vs-delivery-apps"
          className="font-medium text-brand-700 underline"
        >
          full commission calculator
        </Link>
        .
      </p>
    </section>
  );
}
