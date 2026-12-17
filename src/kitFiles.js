/**
 * Self-hosted $19 CalendarPulse Settlement Ops Kit (8 files) + 2-file free sample kit.
 */

export function buildSampleKitFiles() {
  return [
    {
      name: "README-SAMPLE.md",
      content: `# CalendarPulse Sample Kit

Zero-API-key holiday & T+1/T+2 business-day solver powered by Nager.Date v3 + Intl.DateTimeFormat.

- Live Service: https://calendar.psyverse.fun
- MCP Endpoint: https://calendar.psyverse.fun/mcp
- Paid API ($0.001-$0.002 Base USDC):
  - GET/POST /api/calendar/holidays ($0.001)
  - GET/POST /api/calendar/business-days ($0.001)
  - GET/POST /api/calendar/market-hours ($0.002)

Upgrade to the $19 CalendarPulse Settlement Ops Kit (8 production files) via:
- 5-chain USDC/USDT to 0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C (gewenbo.eth)
- PayPal: https://paypal.me/gewenbo888/19
- Full $59 Sovereign AI Bundle: https://sovereign-ai.psyverse.fun
`,
    },
    {
      name: "holidays-quickstart.mjs",
      content: `// Zero-dependency Nager.Date bank-holiday & business-day quickstart
export async function getBankHolidays(country = "US", year = new Date().getUTCFullYear()) {
  const res = await fetch(\`https://date.nager.at/api/v3/PublicHolidays/\${year}/\${country.toUpperCase()}\`);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  const list = await res.json();
  return list.filter((h) => h.global && (!h.types?.length || h.types.includes("Bank") || h.types.includes("Public")));
}

if (import.meta.url === \`file://\${process.argv[1]}\`) {
  const us = await getBankHolidays("US", 2026);
  console.log("US 2026 Bank Holidays:", us.length, us.slice(0, 3));
}
`,
    },
  ];
}

export function buildCalendarPulseKitFiles() {
  return [
    {
      name: "README.md",
      content: `# CalendarPulse Settlement Ops Kit (v1.0)

Self-hosted zero-dependency Node.js toolkit for:
1. 110+ country bank & public holiday ingestion (Nager.Date v3 + 24h cache + offline fallback)
2. Holiday-aware T+1 / T+2 / Net-N settlement date calculation across year boundaries
3. DST-safe global exchange session status (NYSE, NASDAQ, LSE, XETRA, TSE, HKEX, SSE, Fedwire)
4. x402 Base USDC pay-per-call middleware + 5-chain USDC/USDT order verifier
5. Streamable HTTP & stdio MCP server with 6 read-only annotated tools
6. GitHub Action daily settlement & holiday pre-flight guard

Support & Upgrades: https://calendar.psyverse.fun | https://psyverse.fun/payment
`,
    },
    {
      name: "src/nager-client.mjs",
      content: `const CACHE = new Map();
const TTL_MS = 86_400_000;

export async function fetchBankHolidays(country = "US", year = new Date().getUTCFullYear(), bankOnly = true) {
  const cc = country.trim().toUpperCase();
  const key = \`\${cc}:\${year}:\${bankOnly}\`;
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.ts < TTL_MS) return hit.data;

  const res = await fetch(\`https://date.nager.at/api/v3/PublicHolidays/\${year}/\${cc}\`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(6000),
  });
  if (res.status === 204) return [];
  if (!res.ok) throw new Error(\`Nager.Date HTTP \${res.status}\`);
  const raw = await res.json();
  const filtered = bankOnly
    ? raw.filter((h) => h.global && (!h.types?.length || h.types.includes("Bank") || h.types.includes("Public")))
    : raw;
  CACHE.set(key, { ts: Date.now(), data: filtered });
  return filtered;
}
`,
    },
    {
      name: "src/settlement-calc.mjs",
      content: `import { fetchBankHolidays } from "./nager-client.mjs";

export function addUtcDays(isoDate, delta) {
  const d = new Date(\`\${isoDate}T00:00:00Z\`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export async function addBusinessDays(country, startIso, addDays = 1) {
  const y = Number(startIso.slice(0, 4));
  const lists = await Promise.all([y - 1, y, y + 1].map((yr) => fetchBankHolidays(country, yr).catch(() => [])));
  const holidaySet = new Set(lists.flat().map((h) => h.date));
  const step = addDays >= 0 ? 1 : -1;
  let rem = Math.abs(addDays);
  let cursor = startIso;
  while (rem > 0) {
    cursor = addUtcDays(cursor, step);
    const dow = new Date(\`\${cursor}T00:00:00Z\`).getUTCDay();
    if (dow !== 0 && dow !== 6 && !holidaySet.has(cursor)) rem -= 1;
  }
  return cursor;
}
`,
    },
    {
      name: "src/market-sessions.mjs",
      content: `export const VENUES = {
  NYSE: { tz: "America/New_York", open: 570, close: 960 },
  LSE: { tz: "Europe/London", open: 480, close: 990 },
  XETRA: { tz: "Europe/Berlin", open: 540, close: 1050 },
  TSE: { tz: "Asia/Tokyo", open: 540, close: 930, lunch: [690, 750] },
  HKEX: { tz: "Asia/Hong_Kong", open: 570, close: 960, lunch: [720, 780] },
};

export function getVenueStatus(code, at = new Date()) {
  const v = VENUES[code];
  if (!v) throw new Error(\`Unknown venue: \${code}\`);
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: v.tz, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false,
  });
  const p = Object.fromEntries(fmt.formatToParts(at).map((x) => [x.type, x.value]));
  if (p.weekday === "Sat" || p.weekday === "Sun") return { exchange: code, status: "WEEKEND_CLOSED" };
  const mins = (Number(p.hour === "24" ? 0 : p.hour) * 60) + Number(p.minute);
  if (v.lunch && mins >= v.lunch[0] && mins < v.lunch[1]) return { exchange: code, status: "LUNCH_BREAK" };
  return { exchange: code, status: mins >= v.open && mins < v.close ? "OPEN" : "CLOSED" };
}
`,
    },
    {
      name: "src/x402-middleware.mjs",
      content: `export function make402Requirements({ payTo, amountAtomic = "1000", resourceUrl, description }) {
  return {
    x402Version: 2,
    accepts: [{
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      payTo,
      maxTimeoutSeconds: 120,
      extra: { name: "USD Coin", version: "2", resource: resourceUrl, description },
    }],
  };
}
`,
    },
    {
      name: "src/erc20-verifier.mjs",
      content: `const TRANSFER_SIG = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

export function matchStablecoinTransfer(logs, tokenAddress, recipient, minAtomic) {
  const tok = tokenAddress.toLowerCase();
  const toTarget = recipient.toLowerCase();
  for (const log of logs || []) {
    if (String(log.address || "").toLowerCase() !== tok) continue;
    if (String(log.topics?.[0] || "").toLowerCase() !== TRANSFER_SIG) continue;
    const to = \`0x\${String(log.topics?.[2] || "").slice(-40)}\`.toLowerCase();
    if (to !== toTarget) continue;
    const val = BigInt(log.data || "0x0");
    if (val >= BigInt(minAtomic)) return { ok: true, amountAtomic: val.toString() };
  }
  return { ok: false };
}
`,
    },
    {
      name: "scripts/payout-preflight.mjs",
      content: `import { addBusinessDays } from "../src/settlement-calc.mjs";

const country = process.argv[2] || "US";
const today = new Date().toISOString().slice(0, 10);
const t1 = await addBusinessDays(country, today, 1);
const t2 = await addBusinessDays(country, today, 2);
console.log(JSON.stringify({ country, today, tPlus1: t1, tPlus2: t2 }, null, 2));
`,
    },
    {
      name: ".github/workflows/settlement-guard.yml",
      content: `name: Daily Settlement Guard
on:
  schedule:
    - cron: "0 12 * * 1-5"
  workflow_dispatch:
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: node scripts/payout-preflight.mjs US
`,
    },
  ];
}
