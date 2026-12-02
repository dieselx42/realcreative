"use client";

import { useMemo, useState } from "react";

const money = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

/** Parse a user-typed number, clamped to [0, max]; anything invalid is 0. */
function num(value: string, max: number): number {
  const n = parseFloat(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, max);
}

function Field({
  id,
  label,
  hint,
  value,
  onChange,
  prefix,
  suffix,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="relative">
        {prefix ? (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-ink-muted">
            {prefix}
          </span>
        ) : null}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`field-input ${prefix ? "pl-7" : ""} ${suffix ? "pr-8" : ""}`}
        />
        {suffix ? (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-ink-muted">
            {suffix}
          </span>
        ) : null}
      </div>
      <p className="mt-1 text-xs text-ink-muted">{hint}</p>
    </div>
  );
}

/**
 * Delivery-app commission calculator. Pure arithmetic on the owner's own
 * figures; the defaults are illustrative examples, not benchmarks.
 */
export function CommissionCalculator() {
  const [sales, setSales] = useState("10000");
  const [rate, setRate] = useState("25");
  const [shift, setShift] = useState("20");
  const [processing, setProcessing] = useState("3");

  const result = useMemo(() => {
    const monthlySales = num(sales, 10_000_000);
    const commission = num(rate, 60) / 100;
    const shifted = num(shift, 100) / 100;
    const cardCost = num(processing, 15) / 100;

    const paid = monthlySales * commission;
    const movedSales = monthlySales * shifted;
    const saved = Math.max(0, movedSales * (commission - cardCost));
    return {
      paid,
      paidYear: paid * 12,
      movedSales,
      saved,
      savedYear: saved * 12,
    };
  }, [sales, rate, shift, processing]);

  return (
    <section
      aria-labelledby="calc-heading"
      className="not-prose rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <h2 id="calc-heading" className="!mt-0 text-xl font-bold text-ink">
        Delivery-app commission calculator
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        Enter your own numbers. The starting values are just an example.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field
          id="calc-sales"
          label="Monthly sales through delivery apps"
          hint="Total order value on DoorDash, Uber Eats, Grubhub, etc., before fees."
          value={sales}
          onChange={setSales}
          prefix="$"
        />
        <Field
          id="calc-rate"
          label="Average commission rate"
          hint="Check your agreement or statements. Plans commonly range from about 15% to 30%."
          value={rate}
          onChange={setRate}
          suffix="%"
        />
        <Field
          id="calc-shift"
          label="Share you could move to direct ordering"
          hint="Regulars who would order from you directly if it were easy."
          value={shift}
          onChange={setShift}
          suffix="%"
        />
        <Field
          id="calc-processing"
          label="Direct-order payment cost"
          hint="Card processing (and any ordering-software fees) as a % of each order."
          value={processing}
          onChange={setProcessing}
          suffix="%"
        />
      </div>

      <div
        className="mt-6 grid gap-3 sm:grid-cols-2"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm font-medium text-ink-soft">
            Commissions you pay now
          </p>
          <p className="mt-1 text-2xl font-extrabold text-ink">
            {money(result.paid)}
            <span className="text-sm font-semibold text-ink-muted"> / month</span>
          </p>
          <p className="text-sm text-ink-muted">{money(result.paidYear)} a year</p>
        </div>
        <div className="rounded-xl bg-brand-50 p-4">
          <p className="text-sm font-medium text-ink-soft">
            Potential savings if you move {num(shift, 100)}% of it direct
          </p>
          <p className="mt-1 text-2xl font-extrabold text-brand-700">
            {money(result.saved)}
            <span className="text-sm font-semibold text-ink-muted"> / month</span>
          </p>
          <p className="text-sm text-ink-muted">{money(result.savedYear)} a year</p>
        </div>
      </div>

      <p className="mt-4 text-xs text-ink-muted">
        Illustrative estimate only. Savings = sales moved to direct ×
        (commission rate − direct payment cost). It ignores promotions,
        delivery-driver costs and any orders you would not have received
        without the apps. It is not financial advice.
      </p>
    </section>
  );
}
