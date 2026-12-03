/**
 * Delivery-app commission math for the report. This is pure arithmetic on a
 * figure the owner types in; we never guess their sales.
 *
 * Marketplace delivery commissions commonly run about 15%-30% depending on the
 * plan (DoorDash lists 15%, 25% and 30% tiers; Uber Eats lists 20%-30%), the
 * same range the guide calculator uses. The direct-order cost is card
 * processing. The share moved is a labelled scenario, not a prediction.
 */
export const COMMISSION_RATE_LOW = 0.15;
export const COMMISSION_RATE_HIGH = 0.3;
export const DIRECT_PAYMENT_COST = 0.03;
export const SHIFT_SHARE = 0.2;
export const MAX_MONTHLY_SALES = 10_000_000;

/**
 * Parse what the owner typed ("$12,500", "12.5k", "1m") into dollars. Anything
 * that is not clearly a positive number returns 0, so a typo never produces a
 * misleading figure.
 */
export function parseSales(input: string): number {
  const cleaned = input.trim().replace(/^\$/, "").replace(/[,\s]/g, "");
  const m = /^(\d+(?:\.\d+)?|\.\d+)([km])?$/i.exec(cleaned);
  if (!m) return 0;
  const base = parseFloat(m[1]);
  const mult = m[2] ? (m[2].toLowerCase() === "k" ? 1_000 : 1_000_000) : 1;
  const n = base * mult;
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(n, MAX_MONTHLY_SALES);
}

export interface CommissionEstimate {
  /** Commissions paid each month at the low and high end of the range. */
  paidLow: number;
  paidHigh: number;
  /** Sales moved to direct ordering in the scenario. */
  movedSales: number;
  /** Commissions kept each month after direct payment costs. */
  keptLow: number;
  keptHigh: number;
}

/** Null when there is no figure to work from. */
export function estimateCommissions(monthlySales: number): CommissionEstimate | null {
  if (!(monthlySales > 0)) return null;
  const sales = Math.min(monthlySales, MAX_MONTHLY_SALES);
  const moved = sales * SHIFT_SHARE;
  return {
    paidLow: sales * COMMISSION_RATE_LOW,
    paidHigh: sales * COMMISSION_RATE_HIGH,
    movedSales: moved,
    keptLow: Math.max(0, moved * (COMMISSION_RATE_LOW - DIRECT_PAYMENT_COST)),
    keptHigh: Math.max(0, moved * (COMMISSION_RATE_HIGH - DIRECT_PAYMENT_COST)),
  };
}
