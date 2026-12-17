/**
 * Discovery descriptors for CalendarPulse x402:
 * /.well-known/x402.json, /.well-known/mcp.json, /openapi.json, /llms.txt
 */

import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  CURATED_COUNTRIES,
  DEFAULT_COUNTRY,
  EXCHANGES,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { getSampleBusinessDays, getSampleHolidays, getSampleMarketHours } from "./calendarEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "GET",
      url: `${baseUrl}/api/calendar/holidays`,
      pricing: "$0.001 USDC (Base)",
      description:
        "Live 110+ country public & bank holidays via Nager.Date v3 with next-holiday countdown ($0.001 Base USDC)",
      accepts: buildAccept(
        PRICING.holidaysAtomic,
        "Global 110+ country public & bank holidays ($0.001 Base USDC)",
        `${baseUrl}/api/calendar/holidays`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/calendar/business-days`,
      pricing: "$0.001 USDC (Base)",
      description:
        "Holiday-aware business-day checker, T+1/T+2 settlement calculator & date-range counter ($0.001 Base USDC)",
      accepts: buildAccept(
        PRICING.businessDaysAtomic,
        "Holiday-aware business days & T+1/T+2 settlement solver ($0.001 Base USDC)",
        `${baseUrl}/api/calendar/business-days`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/calendar/market-hours`,
      pricing: "$0.002 USDC (Base)",
      description:
        "DST-safe live session status across NYSE, NASDAQ, LSE, XETRA, TSE, HKEX, SSE, Fedwire & Crypto ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.marketHoursAtomic,
        "DST-safe global market hours & liquidity overlap radar ($0.002 Base USDC)",
        `${baseUrl}/api/calendar/market-hours`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — Global Holidays, Business Days & Market Hours`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/business-days`,
    resources: [
      `${baseUrl}/api/calendar/holidays`,
      `${baseUrl}/api/calendar/business-days`,
      `${baseUrl}/api/calendar/market-hours`,
    ],
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Zero-API-key 110+ country public & bank holidays, holiday-aware T+1/T+2 business-day solver & DST-safe global exchange market hours.",
    url: baseUrl,
    remotes: [{ type: "streamable-http", url: `${baseUrl}/mcp` }],
    x402: {
      network: "eip155:8453",
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      endpoints: [
        { path: "/api/calendar/holidays", method: "GET", priceUsd: "0.001", amountAtomic: PRICING.holidaysAtomic },
        { path: "/api/calendar/business-days", method: "GET", priceUsd: "0.001", amountAtomic: PRICING.businessDaysAtomic },
        { path: "/api/calendar/market-hours", method: "GET", priceUsd: "0.002", amountAtomic: PRICING.marketHoursAtomic },
      ],
    },
    freeEndpoints: [
      "/api/health",
      "/api/countries",
      "/api/exchanges",
      "/api/sample/holidays",
      "/api/sample/business-days",
      "/api/sample/market-hours",
      "/api/sample-kit",
      "/mcp",
    ],
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const countryCodes = Object.keys(CURATED_COUNTRIES).join(", ");
  const exchangeCodes = Object.keys(EXCHANGES).join(", ");
  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "Zero-API-key global public & bank holidays (110+ countries via Nager.Date v3), T+1/T+2 business-day settlement solver, and DST-safe exchange market hours via Base USDC x402 & MCP.",
      contact: {
        name: "Psyverse",
        url: PAYMENT_PORTAL,
      },
      "x-guidance":
        `1. Test FREE /api/countries, /api/exchanges, /api/sample/holidays, /api/sample/business-days, /api/sample/market-hours, or /mcp first. 2. Paid x402 routes require EIP-3009 USDC on Base (eip155:8453) to ${PAY_TO_ADDRESS} via PAYMENT-SIGNATURE ($0.001-$0.002). 3. Curated hubs: ${countryCodes}; venues: ${exchangeCodes}. 4. Unlock the $19 CalendarPulse Settlement Ops Kit ZIP via POST /api/verify-tx.`,
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health & paid endpoint metadata",
          security: [],
          responses: { "200": { description: "Healthy" } },
        },
      },
      "/api/countries": {
        get: {
          operationId: "listCountries",
          summary: "List supported countries (110+ via Nager.Date + curated financial hubs)",
          security: [],
          responses: { "200": { description: "Country codes" } },
        },
      },
      "/api/exchanges": {
        get: {
          operationId: "listExchanges",
          summary: "List supported global exchanges & trading hours metadata",
          security: [],
          responses: { "200": { description: "Exchange metadata" } },
        },
      },
      "/api/sample/holidays": {
        get: {
          operationId: "sampleHolidays",
          summary: "Free calibrated US bank-holiday sample",
          security: [],
          responses: {
            "200": {
              description: "Sample holidays JSON",
              content: { "application/json": { example: getSampleHolidays() } },
            },
          },
        },
      },
      "/api/sample/business-days": {
        get: {
          operationId: "sampleBusinessDays",
          summary: "Free calibrated T+1/T+2 holiday-aware business-days sample",
          security: [],
          responses: {
            "200": {
              description: "Sample business-days JSON",
              content: { "application/json": { example: getSampleBusinessDays() } },
            },
          },
        },
      },
      "/api/sample/market-hours": {
        get: {
          operationId: "sampleMarketHours",
          summary: "Free calibrated global exchange session hours sample",
          security: [],
          responses: {
            "200": {
              description: "Sample market-hours JSON",
              content: { "application/json": { example: getSampleMarketHours() } },
            },
          },
        },
      },
      "/api/calendar/holidays": {
        get: {
          operationId: "getHolidaysX402",
          summary: "Live 110+ country public & bank holidays ($0.001 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.001", currency: "USD" },
          },
          parameters: [
            { name: "country", in: "query", required: false, schema: { type: "string", default: DEFAULT_COUNTRY } },
            { name: "year", in: "query", required: false, schema: { type: "string", default: "2026" } },
            { name: "bankOnly", in: "query", required: false, schema: { type: "string", default: "true" } },
          ],
          responses: {
            "200": {
              description: "Normalized public & bank holidays",
              content: { "application/json": { example: getSampleHolidays() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postHolidaysX402",
          summary: "Live 110+ country public & bank holidays via POST ($0.001 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.001", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    country: { type: "string", default: DEFAULT_COUNTRY },
                    year: { type: "number", default: 2026 },
                    bankOnly: { type: "boolean", default: true },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Normalized public & bank holidays",
              content: { "application/json": { example: getSampleHolidays() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/api/calendar/business-days": {
        get: {
          operationId: "getBusinessDaysX402",
          summary: "Holiday-aware business-day checker & T+1/T+2 calculator ($0.001 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.001", currency: "USD" },
          },
          parameters: [
            { name: "country", in: "query", required: false, schema: { type: "string", default: DEFAULT_COUNTRY } },
            { name: "date", in: "query", required: false, schema: { type: "string", default: "2026-12-24" } },
            { name: "addDays", in: "query", required: false, schema: { type: "string", default: "1" } },
            { name: "endDate", in: "query", required: false, schema: { type: "string" } },
          ],
          responses: {
            "200": {
              description: "Business day resolution & T+1/T+2 settlement dates",
              content: { "application/json": { example: getSampleBusinessDays() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postBusinessDaysX402",
          summary: "Holiday-aware business-day checker via POST ($0.001 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.001", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    country: { type: "string", default: DEFAULT_COUNTRY },
                    date: { type: "string", default: "2026-12-24" },
                    addDays: { type: "number", default: 1 },
                    endDate: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Business day resolution & T+1/T+2 settlement dates",
              content: { "application/json": { example: getSampleBusinessDays() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/api/calendar/market-hours": {
        get: {
          operationId: "getMarketHoursX402",
          summary: "DST-safe live session hours across 9 global venues ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          parameters: [
            { name: "exchange", in: "query", required: false, schema: { type: "string", default: "ALL" } },
            { name: "at", in: "query", required: false, schema: { type: "string" } },
          ],
          responses: {
            "200": {
              description: "Global market hours & liquidity overlap flags",
              content: { "application/json": { example: getSampleMarketHours() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postMarketHoursX402",
          summary: "DST-safe live session hours via POST ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    exchange: { type: "string", default: "ALL" },
                    at: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Global market hours & liquidity overlap flags",
              content: { "application/json": { example: getSampleMarketHours() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/mcp": {
        post: {
          operationId: "mcpEndpoint",
          summary: "Streamable HTTP MCP server (6 read-only tools)",
          security: [],
          responses: { "200": { description: "JSON-RPC 2.0 MCP response" } },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Zero-API-key global public & bank holidays (110+ countries via Nager.Date), holiday-aware T+1/T+2 business-day solver, and DST-safe global market hours via Base USDC x402 & MCP.

## Base URL
${baseUrl}

## Paid x402 Endpoints (Base USDC eip155:8453)
- GET/POST ${baseUrl}/api/calendar/holidays ($0.001) — Public & bank holidays for 110+ countries + next-holiday countdown
- GET/POST ${baseUrl}/api/calendar/business-days ($0.001) — Holiday-aware business-day check, T+1/T+2 settlement & date-range counter
- GET/POST ${baseUrl}/api/calendar/market-hours ($0.002) — DST-safe session status across NYSE, NASDAQ, LSE, XETRA, TSE, HKEX, SSE, Fedwire & Crypto

## Free Endpoints & MCP
- GET ${baseUrl}/api/countries
- GET ${baseUrl}/api/exchanges
- GET ${baseUrl}/api/sample/holidays
- GET ${baseUrl}/api/sample/business-days
- GET ${baseUrl}/api/sample/market-hours
- POST ${baseUrl}/mcp (Streamable HTTP MCP · 6 read-only tools)
- GET ${baseUrl}/api/sample-kit (Free 2-file starter ZIP)

## $19 CalendarPulse Settlement Ops Kit ZIP (8 production files)
Pay $19 USDC/USDT on Base, Arbitrum, Optimism, Polygon, or Ethereum to ${PAY_TO_ADDRESS} (gewenbo.eth), or $19 via PayPal (https://paypal.me/gewenbo888/19), then verify txHash at POST ${baseUrl}/api/verify-tx.
Or unlock all kits in the $59 Sovereign AI Bundle at ${HUB_URL}.
`;
}
