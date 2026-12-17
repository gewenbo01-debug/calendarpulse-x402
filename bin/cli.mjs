#!/usr/bin/env node
/**
 * CalendarPulse x402 CLI & local stdio MCP server.
 */

import readline from "node:readline";
import { CANONICAL_URL, DEFAULT_COUNTRY } from "../src/config.js";
import { handleMcpRequest } from "../src/mcp.js";
import {
  getSampleBusinessDays,
  getSampleHolidays,
  getSampleMarketHours,
  runBusinessDaysCalc,
  runHolidaysLookup,
  runMarketHours,
} from "../src/calendarEngine.js";

function runStdioMcp() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const res = await handleMcpRequest(rpc, { baseUrl: CANONICAL_URL, headers: {} });
      if (res !== null) process.stdout.write(`${JSON.stringify(res)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--stdio")) {
    runStdioMcp();
    return;
  }

  if (args.includes("--sample")) {
    console.log(
      JSON.stringify(
        {
          holidays: getSampleHolidays(),
          businessDays: getSampleBusinessDays(),
          marketHours: getSampleMarketHours(),
        },
        null,
        2
      )
    );
    return;
  }

  const hIdx = args.indexOf("--holidays");
  if (hIdx >= 0) {
    const country = args[hIdx + 1] && !args[hIdx + 1].startsWith("--") ? args[hIdx + 1] : DEFAULT_COUNTRY;
    const year = args[hIdx + 2] && !args[hIdx + 2].startsWith("--") ? Number(args[hIdx + 2]) : new Date().getUTCFullYear();
    console.log(JSON.stringify(await runHolidaysLookup({ country, year }), null, 2));
    return;
  }

  const bIdx = args.indexOf("--bizdays");
  if (bIdx >= 0) {
    const country = args[bIdx + 1] && !args[bIdx + 1].startsWith("--") ? args[bIdx + 1] : DEFAULT_COUNTRY;
    const date = args[bIdx + 2] && !args[bIdx + 2].startsWith("--") ? args[bIdx + 2] : new Date().toISOString().slice(0, 10);
    const addDays = args[bIdx + 3] && !args[bIdx + 3].startsWith("--") ? Number(args[bIdx + 3]) : 1;
    console.log(JSON.stringify(await runBusinessDaysCalc({ country, date, addDays }), null, 2));
    return;
  }

  const mIdx = args.indexOf("--markets");
  if (mIdx >= 0) {
    const exchange = args[mIdx + 1] && !args[mIdx + 1].startsWith("--") ? args[mIdx + 1] : "ALL";
    console.log(JSON.stringify(await runMarketHours({ exchange }), null, 2));
    return;
  }

  console.log(`CalendarPulse x402 CLI (${CANONICAL_URL})
Usage:
  calendarpulse-x402 --sample
  calendarpulse-x402 --holidays [country] [year]
  calendarpulse-x402 --bizdays [country] [YYYY-MM-DD] [addDays]
  calendarpulse-x402 --markets [exchange|ALL]
  calendarpulse-x402 --stdio`);
}

main().catch((err) => {
  console.error(JSON.stringify({ error: err.message }));
  process.exit(1);
});
