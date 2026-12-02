/**
 * Guards for the user-supplied website URL. The scanner fetches this URL from
 * our servers, so it must only ever point at the public internet — never at
 * localhost, private networks, or cloud metadata endpoints (SSRF).
 *
 * This checks the literal host. It does not resolve DNS, so it won't catch a
 * public hostname that resolves to a private address; the scanner's outbound
 * requests are additionally time-limited and only read public HTML.
 */

const BLOCKED_SUFFIXES = [
  ".localhost",
  ".local",
  ".internal",
  ".lan",
  ".home",
  ".corp",
  ".intranet",
];

function isPrivateIPv4(a: number, b: number): boolean {
  return (
    a === 0 || // "this" network
    a === 10 || // private
    a === 127 || // loopback
    (a === 100 && b >= 64 && b <= 127) || // carrier-grade NAT
    (a === 169 && b === 254) || // link-local / cloud metadata
    (a === 172 && b >= 16 && b <= 31) || // private
    (a === 192 && b === 168) || // private
    a >= 224 // multicast / reserved
  );
}

export function isPublicHttpUrl(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (url.username || url.password) return false;

  // WHATWG URL parsing already normalizes odd IPv4 forms (e.g. 2130706433 or
  // 0x7f.1) to dotted-quad, so the checks below see the real address.
  const host = url.hostname.toLowerCase();
  if (!host) return false;

  // IPv6 literals: restaurants don't use them; rejecting them all is simplest.
  if (host.includes(":") || host.startsWith("[")) return false;

  if (host === "localhost") return false;
  if (BLOCKED_SUFFIXES.some((suffix) => host.endsWith(suffix))) return false;

  const v4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    return !isPrivateIPv4(Number(v4[1]), Number(v4[2]));
  }

  // Real public sites have a dot (single-label hosts are intranet names).
  return host.includes(".");
}
