/**
 * Minimal user-agent parsing for lead analytics.
 *
 * The raw UA string is already stored on every lead; this turns it into
 * queryable columns so reporting doesn't need LIKE '%iPhone%' guesswork.
 * Deliberately dependency-free and approximate — UA strings are unreliable
 * by nature, so treat the output as a strong hint, not ground truth.
 */

export interface ParsedUserAgent {
  deviceType: "mobile" | "tablet" | "desktop" | "unknown";
  browser: string;
  browserVersion: string;
  os: string;
}

/** Tablets must be tested before mobile — most tablet UAs also match mobile. */
const TABLET_REGEX = /ipad|tablet|playbook|silk|kindle|(android(?!.*mobile))/i;
const MOBILE_REGEX =
  /mobile|iphone|ipod|android|blackberry|opera mini|iemobile|wpdesktop/i;

/**
 * Ordered browser matchers. Order is load-bearing: Chromium-based browsers all
 * carry "Chrome" in their UA, so the more specific brands must win first.
 */
const BROWSERS: Array<{ name: string; regex: RegExp }> = [
  { name: "Edge", regex: /Edg(?:e|A|iOS)?\/([\d.]+)/ },
  { name: "Opera", regex: /(?:OPR|OPiOS|Opera)\/([\d.]+)/ },
  { name: "Samsung Internet", regex: /SamsungBrowser\/([\d.]+)/ },
  { name: "Chrome", regex: /(?:CriOS|Chrome)\/([\d.]+)/ },
  { name: "Firefox", regex: /(?:FxiOS|Firefox)\/([\d.]+)/ },
  { name: "Safari", regex: /Version\/([\d.]+).*Safari/ },
];

const OPERATING_SYSTEMS: Array<{ name: string; regex: RegExp }> = [
  { name: "iOS", regex: /iPhone|iPad|iPod/ },
  { name: "Android", regex: /Android/ },
  { name: "Windows", regex: /Windows NT/ },
  { name: "macOS", regex: /Macintosh|Mac OS X/ },
  { name: "ChromeOS", regex: /CrOS/ },
  { name: "Linux", regex: /Linux/ },
];

function detectDeviceType(ua: string): ParsedUserAgent["deviceType"] {
  if (TABLET_REGEX.test(ua)) return "tablet";
  if (MOBILE_REGEX.test(ua)) return "mobile";
  return "desktop";
}

/**
 * Parse a raw user-agent string into device, browser and OS fields.
 * Never throws; unrecognised input yields empty strings and "unknown".
 */
export function parseUserAgent(userAgent: string): ParsedUserAgent {
  const ua = (userAgent || "").trim();

  if (!ua) {
    return { deviceType: "unknown", browser: "", browserVersion: "", os: "" };
  }

  let browser = "";
  let browserVersion = "";
  for (const candidate of BROWSERS) {
    const match = ua.match(candidate.regex);
    if (match) {
      browser = candidate.name;
      // Major version only — full build numbers add noise without insight.
      browserVersion = (match[1] || "").split(".")[0];
      break;
    }
  }

  const os =
    OPERATING_SYSTEMS.find((entry) => entry.regex.test(ua))?.name ?? "";

  return { deviceType: detectDeviceType(ua), browser, browserVersion, os };
}
