/**
 * Core configuration for CalendarPulse x402 (Global Holidays, Business Days & Market Hours).
 */

export const SERVICE_ID = "calendarpulse-x402";
export const SERVICE_NAME = "CalendarPulse x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://calendar.psyverse.fun";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/calendarpulse-x402";
export const GLAMA_CONNECTOR_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/calendarpulse-x402";
export const GLAMA_BADGE_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/calendarpulse-x402/badges/score.svg";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";

export const LICENSE_SIGNING_SECRET =
  process.env.CALENDARPULSE_LICENSE_SECRET || "calendarpulse-x402-settlement-secret-2026";

export const PRICING = {
  holidaysAtomic: "1000", // $0.001 USDC on Base
  businessDaysAtomic: "1000", // $0.001 USDC on Base
  marketHoursAtomic: "2000", // $0.002 USDC on Base
  kitUsd: 19,
  kitAtomic: 19_000_000,
};

export const NAGER_PUBLIC_HOLIDAYS_URL = "https://date.nager.at/api/v3/PublicHolidays";
export const NAGER_COUNTRIES_URL = "https://date.nager.at/api/v3/AvailableCountries";
export const CALENDAR_USER_AGENT = "CalendarPulse/1.0 (https://calendar.psyverse.fun)";
export const DEFAULT_COUNTRY = "US";

export const CURATED_COUNTRIES = {
  US: { name: "United States", currency: "USD", timezone: "America/New_York" },
  GB: { name: "United Kingdom", currency: "GBP", timezone: "Europe/London" },
  DE: { name: "Germany", currency: "EUR", timezone: "Europe/Berlin" },
  FR: { name: "France", currency: "EUR", timezone: "Europe/Paris" },
  CH: { name: "Switzerland", currency: "CHF", timezone: "Europe/Zurich" },
  JP: { name: "Japan", currency: "JPY", timezone: "Asia/Tokyo" },
  CN: { name: "China", currency: "CNY", timezone: "Asia/Shanghai" },
  HK: { name: "Hong Kong", currency: "HKD", timezone: "Asia/Hong_Kong" },
  SG: { name: "Singapore", currency: "SGD", timezone: "Asia/Singapore" },
  CA: { name: "Canada", currency: "CAD", timezone: "America/Toronto" },
  AU: { name: "Australia", currency: "AUD", timezone: "Australia/Sydney" },
  IN: { name: "India", currency: "INR", timezone: "Asia/Kolkata" },
  BR: { name: "Brazil", currency: "BRL", timezone: "America/Sao_Paulo" },
  KR: { name: "South Korea", currency: "KRW", timezone: "Asia/Seoul" },
  AE: { name: "United Arab Emirates", currency: "AED", timezone: "Asia/Dubai" },
  NL: { name: "Netherlands", currency: "EUR", timezone: "Europe/Amsterdam" },
};

export const EXCHANGES = {
  NYSE: {
    name: "New York Stock Exchange",
    country: "US",
    timezone: "America/New_York",
    openMin: 9 * 60 + 30,
    closeMin: 16 * 60,
    preOpenMin: 4 * 60,
    afterCloseMin: 20 * 60,
    lunchStartMin: null,
    lunchEndMin: null,
    alwaysOpen: false,
  },
  NASDAQ: {
    name: "NASDAQ Stock Market",
    country: "US",
    timezone: "America/New_York",
    openMin: 9 * 60 + 30,
    closeMin: 16 * 60,
    preOpenMin: 4 * 60,
    afterCloseMin: 20 * 60,
    lunchStartMin: null,
    lunchEndMin: null,
    alwaysOpen: false,
  },
  FEDWIRE: {
    name: "Federal Reserve Fedwire Funds",
    country: "US",
    timezone: "America/New_York",
    openMin: 0,
    closeMin: 19 * 60,
    preOpenMin: null,
    afterCloseMin: null,
    lunchStartMin: null,
    lunchEndMin: null,
    alwaysOpen: false,
  },
  LSE: {
    name: "London Stock Exchange",
    country: "GB",
    timezone: "Europe/London",
    openMin: 8 * 60,
    closeMin: 16 * 60 + 30,
    preOpenMin: 7 * 60 + 50,
    afterCloseMin: 16 * 60 + 35,
    lunchStartMin: null,
    lunchEndMin: null,
    alwaysOpen: false,
  },
  XETRA: {
    name: "Frankfurt XETRA",
    country: "DE",
    timezone: "Europe/Berlin",
    openMin: 9 * 60,
    closeMin: 17 * 60 + 30,
    preOpenMin: 8 * 60,
    afterCloseMin: 20 * 60,
    lunchStartMin: null,
    lunchEndMin: null,
    alwaysOpen: false,
  },
  TSE: {
    name: "Tokyo Stock Exchange",
    country: "JP",
    timezone: "Asia/Tokyo",
    openMin: 9 * 60,
    closeMin: 15 * 60 + 30,
    preOpenMin: 8 * 60,
    afterCloseMin: null,
    lunchStartMin: 11 * 60 + 30,
    lunchEndMin: 12 * 60 + 30,
    alwaysOpen: false,
  },
  HKEX: {
    name: "Hong Kong Stock Exchange",
    country: "HK",
    timezone: "Asia/Hong_Kong",
    openMin: 9 * 60 + 30,
    closeMin: 16 * 60,
    preOpenMin: 9 * 60,
    afterCloseMin: null,
    lunchStartMin: 12 * 60,
    lunchEndMin: 13 * 60,
    alwaysOpen: false,
  },
  SSE: {
    name: "Shanghai Stock Exchange",
    country: "CN",
    timezone: "Asia/Shanghai",
    openMin: 9 * 60 + 30,
    closeMin: 15 * 60,
    preOpenMin: 9 * 60 + 15,
    afterCloseMin: null,
    lunchStartMin: 11 * 60 + 30,
    lunchEndMin: 13 * 60,
    alwaysOpen: false,
  },
  CRYPTO: {
    name: "Global Spot & Perps (24/7)",
    country: "GLOBAL",
    timezone: "UTC",
    openMin: 0,
    closeMin: 24 * 60,
    preOpenMin: null,
    afterCloseMin: null,
    lunchStartMin: null,
    lunchEndMin: null,
    alwaysOpen: true,
  },
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    name: "Base Mainnet",
    chainId: 8453,
    rpcUrl: "https://mainnet.base.org",
    rpcUrls: ["https://mainnet.base.org", "https://base-rpc.publicnode.com", "https://1rpc.io/base"],
    tokens: { USDC: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 } },
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    name: "Arbitrum One",
    chainId: 42161,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    rpcUrls: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com", "https://1rpc.io/arb"],
    tokens: {
      USDC: { address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 },
      USDT: { address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6 },
    },
    explorer: "https://arbiscan.io/tx/",
  },
  optimism: {
    name: "Optimism",
    chainId: 10,
    rpcUrl: "https://mainnet.optimism.io",
    rpcUrls: ["https://mainnet.optimism.io", "https://optimism-rpc.publicnode.com", "https://1rpc.io/op"],
    tokens: {
      USDC: { address: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", decimals: 6 },
      USDT: { address: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", decimals: 6 },
    },
    explorer: "https://optimistic.etherscan.io/tx/",
  },
  polygon: {
    name: "Polygon PoS",
    chainId: 137,
    rpcUrl: "https://polygon-bor-rpc.publicnode.com",
    rpcUrls: ["https://polygon-bor-rpc.publicnode.com", "https://1rpc.io/matic", "https://polygon-rpc.com"],
    tokens: {
      USDC: { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 },
      USDT: { address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6 },
    },
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    name: "Ethereum Mainnet",
    chainId: 1,
    rpcUrl: "https://ethereum-rpc.publicnode.com",
    rpcUrls: ["https://ethereum-rpc.publicnode.com", "https://1rpc.io/eth", "https://cloudflare-eth.com"],
    tokens: {
      USDC: { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
      USDT: { address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
    },
    explorer: "https://etherscan.io/tx/",
  },
};

export const CALENDAR_GUIDES = [
  {
    slug: "zero-key-business-days-holidays-api",
    title: "Zero-Key Business Days & Public Holidays API for AI Agents ($0.001/Call)",
    description:
      "Replace error-prone LLM date guessing and $49/mo holiday APIs with live 110+ country Nager.Date bank holidays and deterministic business-day math.",
    summary:
      "LLMs routinely hallucinate floating holidays like Thanksgiving, Good Friday, and Lunar New Year. CalendarPulse queries Nager.Date across 110+ jurisdictions, filters regional observances from national bank holidays, and charges $0.001 Base USDC per call.",
    faqs: [
      {
        q: "How many countries does CalendarPulse support for public holidays?",
        a: "CalendarPulse supports all 110+ jurisdictions served by Nager.Date v3 plus deterministic offline fallback tables for major financial hubs.",
      },
      {
        q: "Why does filtering bankOnly holidays matter for payment settlement?",
        a: "Observances like Lincoln's Birthday in the US are not federal bank holidays. Filtering for global or Bank/Public holidays prevents false settlement delays.",
      },
    ],
  },
  {
    slug: "t-plus-1-t-plus-2-settlement-date-math",
    title: "How to Compute Holiday-Aware T+1 and T+2 Settlement Dates Across Borders",
    description:
      "Calculate exact settlement dates across US, UK, EU, Japan, and Singapore bank calendars while skipping weekends and year-end holidays.",
    summary:
      "Cross-border treasury, invoicing, and payroll agents break around December 31 and Easter when naive date-addition ignores bank closures. CalendarPulse walks multi-year holiday sets to resolve exact T+1, T+2, and Net-30 business dates.",
    faqs: [
      {
        q: "Does /api/calendar/business-days handle year-boundary rollovers?",
        a: "Yes. If adding business days or counting between startDate and endDate crosses into the next calendar year, CalendarPulse automatically fetches both years' holiday tables.",
      },
      {
        q: "Can agents subtract business days with negative addDays?",
        a: "Yes. Pass any integer between -365 and 365 in addDays to calculate prior T-1 or T-2 cutoffs.",
      },
    ],
  },
  {
    slug: "dst-safe-global-exchange-market-hours",
    title: "DST-Safe Market Hours API: NYSE, NASDAQ, LSE, XETRA, TSE, HKEX & Fedwire",
    description:
      "Check live OPEN, PRE_MARKET, LUNCH_BREAK, AFTER_HOURS, and HOLIDAY_CLOSED status across 9 global venues without hardcoded UTC offsets.",
    summary:
      "Hardcoding UTC offsets breaks twice every year when US and European Daylight Saving Time shifts on different weekends. CalendarPulse evaluates IANA timezones dynamically alongside live country bank holidays.",
    faqs: [
      {
        q: "Which exchanges include midday lunch-break detection?",
        a: "TSE (11:30-12:30 JST), HKEX (12:00-13:00 HKT), and SSE (11:30-13:00 CST) automatically report LUNCH_BREAK during midday halts.",
      },
      {
        q: "Does market-hours detect cross-market liquidity overlaps?",
        a: "Yes. The response includes usEuOverlapActive and asiaEuOverlapActive flags plus activeVenuesCount.",
      },
    ],
  },
  {
    slug: "preventing-llm-date-hallucinations-in-mcp",
    title: "Why Financial & Legal AI Agents Need Deterministic Calendar Tools via MCP",
    description:
      "Eliminate weekend invoice deadlines, invalid SLA dates, and missed wire cutoffs using read-only MCP calendar tools.",
    summary:
      "Even frontier LLMs miscount weekday sequences across 30/31-day boundaries or leap years. Wiring CalendarPulse /mcp gives Claude Desktop, Cursor, and autonomous agents deterministic date verification with SHA-256 audit receipts.",
    faqs: [
      {
        q: "Are CalendarPulse MCP tools safe for automated agent loops?",
        a: "Yes. All 6 MCP tools carry readOnlyHint: true, destructiveHint: false, and additionalProperties: false JSON schemas.",
      },
      {
        q: "Can developers run CalendarPulse locally via stdio MCP?",
        a: "Yes. Run npx -y github:gewenbo01-debug/calendarpulse-x402 --stdio for zero-config local MCP.",
      },
    ],
  },
  {
    slug: "x402-calendar-api-vs-saas-pricing",
    title: "Pay-Per-Call x402 Calendar Intelligence ($0.001) vs $29-$79/mo Enterprise APIs",
    description:
      "Cost comparison showing how autonomous agents save 93%+ on holiday and settlement lookups using Base USDC x402 micropayments.",
    summary:
      "Enterprise business-calendar APIs lock simple holiday endpoints behind $29-$79/mo plans and rate-limited API keys. CalendarPulse charges $0.001 per query via Base USDC—or $19 once for the full self-hosted Settlement Ops Kit.",
    faqs: [
      {
        q: "How much does 5,000 business-day checks cost on CalendarPulse?",
        a: "At $0.001 per call, 5,000 calls cost $5.00 total in Base USDC with zero monthly subscription lock-in.",
      },
      {
        q: "How do teams unlock the $19 self-hosted kit?",
        a: "Send $19 USDC/USDT on Base, Arbitrum, Optimism, Polygon, or Ethereum to 0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C and verify txHash at POST /api/verify-tx.",
      },
    ],
  },
];
