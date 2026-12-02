import "server-only";

import { createHash } from "crypto";

import {
  createServiceSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

/**
 * Brute-force protection for the admin login.
 *
 * - Per client: after MAX_FAILS_PER_CLIENT bad attempts inside WINDOW, that
 *   client is locked out until the oldest failure ages out of the window.
 * - Global: after MAX_FAILS_GLOBAL bad attempts from anyone inside GLOBAL_WINDOW
 *   (a distributed guessing attack), logins pause for everybody until it eases.
 *
 * Attempts are stored in Supabase (public.admin_login_attempts) so the limit is
 * real across serverless instances. The client IP is stored only as a salted
 * hash. If the table is missing or the database is unreachable, we fall back to
 * a per-instance in-memory counter instead of locking the owner out.
 */

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_CLIENT = 5;
const GLOBAL_WINDOW_MS = 60 * 60 * 1000;
const MAX_FAILS_GLOBAL = 30;

export interface LockoutStatus {
  locked: boolean;
  retryAfterSec: number;
}

const OPEN: LockoutStatus = { locked: false, retryAfterSec: 0 };

export function hashClient(ip: string): string {
  const salt =
    process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
  return createHash("sha256").update(`admin-ip:v1:${salt}:${ip}`).digest("hex");
}

// --- In-memory fallback ----------------------------------------------------

const memoryFails = new Map<string, number[]>();

function memoryStatus(client: string, now: number): LockoutStatus {
  const recent = (memoryFails.get(client) ?? []).filter((t) => t > now - WINDOW_MS);
  memoryFails.set(client, recent);
  if (recent.length >= MAX_FAILS_PER_CLIENT) {
    return {
      locked: true,
      retryAfterSec: Math.max(1, Math.ceil((recent[0] + WINDOW_MS - now) / 1000)),
    };
  }
  let globalCount = 0;
  for (const times of memoryFails.values()) {
    globalCount += times.filter((t) => t > now - GLOBAL_WINDOW_MS).length;
  }
  if (globalCount >= MAX_FAILS_GLOBAL) {
    return { locked: true, retryAfterSec: 15 * 60 };
  }
  return OPEN;
}

function memoryRecord(client: string, success: boolean, now: number): void {
  if (success) return;
  const recent = (memoryFails.get(client) ?? []).filter((t) => t > now - GLOBAL_WINDOW_MS);
  recent.push(now);
  memoryFails.set(client, recent);
  if (memoryFails.size > 2000) {
    for (const [key, times] of memoryFails) {
      if (!times.some((t) => t > now - GLOBAL_WINDOW_MS)) memoryFails.delete(key);
    }
  }
}

// --- Public API ------------------------------------------------------------

export async function lockoutStatus(ip: string): Promise<LockoutStatus> {
  const client = hashClient(ip);
  const now = Date.now();

  if (!isSupabaseConfigured()) return memoryStatus(client, now);

  try {
    const supabase = createServiceSupabaseClient();

    const clientSince = new Date(now - WINDOW_MS).toISOString();
    const { data: clientRows, error: clientError } = await supabase
      .from("admin_login_attempts")
      .select("created_at")
      .eq("ip_hash", client)
      .eq("success", false)
      .gte("created_at", clientSince)
      .order("created_at", { ascending: true })
      .limit(50);
    if (clientError) throw clientError;

    if ((clientRows?.length ?? 0) >= MAX_FAILS_PER_CLIENT) {
      const oldest = new Date(clientRows![0].created_at as string).getTime();
      return {
        locked: true,
        retryAfterSec: Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000)),
      };
    }

    const globalSince = new Date(now - GLOBAL_WINDOW_MS).toISOString();
    const { count, error: globalError } = await supabase
      .from("admin_login_attempts")
      .select("id", { count: "exact", head: true })
      .eq("success", false)
      .gte("created_at", globalSince);
    if (globalError) throw globalError;

    if ((count ?? 0) >= MAX_FAILS_GLOBAL) {
      return { locked: true, retryAfterSec: 15 * 60 };
    }
    return OPEN;
  } catch (error) {
    console.error("Admin lockout: database check failed, using memory", error);
    return memoryStatus(client, now);
  }
}

export async function recordLogin(ip: string, success: boolean): Promise<void> {
  const client = hashClient(ip);
  const now = Date.now();
  // Always mirror into memory so a database outage can't disable the limit.
  memoryRecord(client, success, now);

  if (!isSupabaseConfigured()) return;

  try {
    const supabase = createServiceSupabaseClient();
    const { error } = await supabase
      .from("admin_login_attempts")
      .insert({ ip_hash: client, success });
    if (error) throw error;

    // Housekeeping: drop rows older than a week.
    await supabase
      .from("admin_login_attempts")
      .delete()
      .lt("created_at", new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString());
  } catch (error) {
    console.error("Admin lockout: failed to record attempt", error);
  }
}

export function formatRetry(seconds: number): string {
  const minutes = Math.ceil(seconds / 60);
  return minutes <= 1 ? "a minute" : `${minutes} minutes`;
}
