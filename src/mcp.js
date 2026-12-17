/**
 * Streamable HTTP & stdio MCP Server for CalendarPulse x402.
 */

import {
  CANONICAL_URL,
  EXCHANGES,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import {
  getSampleBusinessDays,
  getSampleHolidays,
  getSampleMarketHours,
  runBusinessDaysCalc,
  runHolidaysLookup,
  runMarketHours,
  validateBusinessDaysParams,
  validateHolidaysParams,
  validateMarketHoursParams,
} from "./calendarEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const EXCHANGE_ENUM = ["ALL", ...Object.keys(EXCHANGES)];

const TOOL_LIST = [
  {
    name: "get_public_holidays",
    description:
      "Fetch live public and bank holidays for any of 110+ countries via Nager.Date v3 with next-holiday countdown (or pass sample=true).",
    annotations: {
      title: "Global Public & Bank Holidays",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        country: { type: "string", minLength: 2, maxLength: 2, description: "ISO-3166 alpha-2 code (default US)" },
        year: { type: "integer", minimum: 2000, maximum: 2050, description: "Calendar year (default current UTC year)" },
        bankOnly: { type: "boolean", description: "Filter to global/bank/public holidays (default true)" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "calculate_business_days",
    description:
      "Check if a date is a business day, compute T+1/T+2 or addDays target date, and count business days between dates using live country bank holidays (or pass sample=true).",
    annotations: {
      title: "Holiday-Aware Business Day Solver",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        country: { type: "string", minLength: 2, maxLength: 2, description: "ISO-3166 alpha-2 code (default US)" },
        date: { type: "string", minLength: 10, maxLength: 10, description: "Start YYYY-MM-DD date (default today UTC)" },
        addDays: { type: "integer", minimum: -365, maximum: 365, description: "Business days to shift (default 1)" },
        endDate: { type: "string", minLength: 10, maxLength: 10, description: "Optional end YYYY-MM-DD date to count business days" },
        bankOnly: { type: "boolean", description: "Filter to bank/public holidays (default true)" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "get_market_hours",
    description:
      "Check DST-safe OPEN/PRE_MARKET/LUNCH_BREAK/AFTER_HOURS/HOLIDAY_CLOSED status across NYSE, NASDAQ, LSE, XETRA, TSE, HKEX, SSE, FEDWIRE & CRYPTO (or pass sample=true).",
    annotations: {
      title: "Global Exchange Market Hours",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        exchange: { type: "string", enum: EXCHANGE_ENUM, description: "Venue code or ALL (default ALL)" },
        at: { type: "string", maxLength: 40, description: "Optional ISO-8601 timestamp (default now)" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "get_public_holidays_paid",
    description:
      "Paid x402 endpoint ($0.001 Base USDC): live 110+ country public & bank holidays with SHA-256 auditReceipt.",
    annotations: {
      title: "Paid Global Holidays (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        country: { type: "string", minLength: 2, maxLength: 2 },
        year: { type: "integer", minimum: 2000, maximum: 2050 },
        bankOnly: { type: "boolean" },
      },
    },
  },
  {
    name: "calculate_business_days_paid",
    description:
      "Paid x402 endpoint ($0.001 Base USDC): holiday-aware business-day & T+1/T+2 settlement calculator with SHA-256 auditReceipt.",
    annotations: {
      title: "Paid Business Day Solver (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        country: { type: "string", minLength: 2, maxLength: 2 },
        date: { type: "string", minLength: 10, maxLength: 10 },
        addDays: { type: "integer", minimum: -365, maximum: 365 },
        endDate: { type: "string", minLength: 10, maxLength: 10 },
        bankOnly: { type: "boolean" },
      },
    },
  },
  {
    name: "get_market_hours_paid",
    description:
      "Paid x402 endpoint ($0.002 Base USDC): DST-safe global market hours & liquidity overlap flags with SHA-256 auditReceipt.",
    annotations: {
      title: "Paid Global Market Hours (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        exchange: { type: "string", enum: EXCHANGE_ENUM },
        at: { type: "string", maxLength: 40 },
      },
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonResult(data, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    isError,
  };
}

async function runPaidMcpTool({ args, headers, baseUrl, path, amountAtomic, description, validateFn, execFn }) {
  const paymentPayload = extractPaymentHeader(headers) || args?.paymentPayload;
  const resourceUrl = `${baseUrl}${path}`;
  if (!paymentPayload) {
    return jsonResult(
      {
        error: "x402 payment required",
        paymentRequired: buildPaymentRequiredBody({ amountAtomic, resourceUrl, description }),
      },
      true
    );
  }
  const chk = validateFn(args || {});
  if (!chk.ok) return jsonResult({ error: chk.error }, true);
  const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
  if (!settled.ok) return jsonResult({ error: settled.reason }, true);
  const data = await execFn(args || {});
  return jsonResult({ ...data, x402_settlement: settled.settlement });
}

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  const { id = null, method, params = {} } = rpc || {};

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: SERVICE_ID, version: SERVICE_VERSION, title: SERVICE_NAME },
      },
    };
  }

  if (method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOL_LIST } };
  }

  if (method === "tools/call") {
    const name = params.name;
    const args = params.arguments || {};
    try {
      let result;
      if (name === "get_public_holidays") {
        result = args.sample ? jsonResult(getSampleHolidays()) : jsonResult(await runHolidaysLookup(args));
      } else if (name === "calculate_business_days") {
        result = args.sample ? jsonResult(getSampleBusinessDays()) : jsonResult(await runBusinessDaysCalc(args));
      } else if (name === "get_market_hours") {
        result = args.sample ? jsonResult(getSampleMarketHours()) : jsonResult(await runMarketHours(args));
      } else if (name === "get_public_holidays_paid") {
        result = await runPaidMcpTool({
          args,
          headers,
          baseUrl,
          path: "/api/calendar/holidays",
          amountAtomic: PRICING.holidaysAtomic,
          description: "Global public & bank holidays ($0.001 Base USDC)",
          validateFn: validateHolidaysParams,
          execFn: runHolidaysLookup,
        });
      } else if (name === "calculate_business_days_paid") {
        result = await runPaidMcpTool({
          args,
          headers,
          baseUrl,
          path: "/api/calendar/business-days",
          amountAtomic: PRICING.businessDaysAtomic,
          description: "Holiday-aware business-day & T+1/T+2 solver ($0.001 Base USDC)",
          validateFn: validateBusinessDaysParams,
          execFn: runBusinessDaysCalc,
        });
      } else if (name === "get_market_hours_paid") {
        result = await runPaidMcpTool({
          args,
          headers,
          baseUrl,
          path: "/api/calendar/market-hours",
          amountAtomic: PRICING.marketHoursAtomic,
          description: "DST-safe global exchange market hours ($0.002 Base USDC)",
          validateFn: validateMarketHoursParams,
          execFn: runMarketHours,
        });
      } else {
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } };
      }
      return { jsonrpc: "2.0", id, result };
    } catch (err) {
      return { jsonrpc: "2.0", id, result: jsonResult({ error: err.message }, true) };
    }
  }

  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}
