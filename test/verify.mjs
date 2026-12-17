import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  buildHolidayMap,
  checkBusinessDayFromMap,
  countBusinessDaysBetween,
  evaluateExchangeSession,
  filterBankHolidays,
  shiftBusinessDays,
  validateBusinessDaysParams,
  validateHolidaysParams,
  validateMarketHoursParams,
} from "../src/calendarEngine.js";
import { EXCHANGES, PAY_TO_ADDRESS } from "../src/config.js";
import { routeRequest } from "../src/router.js";
import { buildSampleZipBuffer, buildZipBuffer, inspectStablecoinLogs, issueKitToken, verifyKitToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test("validation and bankOnly holiday filtering handle edge cases", () => {
  assert.equal(validateHolidaysParams({ country: "US", year: 2026 }).ok, true);
  assert.equal(validateHolidaysParams({ country: "USA", year: 2026 }).ok, false);
  assert.equal(validateHolidaysParams({ country: "US", year: 1990 }).ok, false);

  assert.equal(validateBusinessDaysParams({ country: "US", date: "2026-12-24", addDays: 2 }).ok, true);
  assert.equal(validateBusinessDaysParams({ country: "US", date: "2026-02-30" }).ok, false);
  assert.equal(validateBusinessDaysParams({ country: "US", date: "2026-12-24", addDays: 500 }).ok, false);

  assert.equal(validateMarketHoursParams({ exchange: "NYSE" }).ok, true);
  assert.equal(validateMarketHoursParams({ exchange: "FAKE_EX" }).ok, false);

  const filtered = filterBankHolidays([
    { date: "2026-02-12", name: "Lincoln's Birthday", global: false, types: ["Observance"] },
    { date: "2026-01-01", name: "New Year's Day", global: true, types: ["Public", "Bank"] },
  ]);
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].date, "2026-01-01");
});

test("business-day solver skips Christmas + weekend + year-end and market session evaluates lunch/DST", () => {
  const map = buildHolidayMap(
    [
      { date: "2026-12-25", name: "Christmas Day", localName: "Christmas Day", global: true, types: ["Public", "Bank"] },
      { date: "2027-01-01", name: "New Year's Day", localName: "New Year's Day", global: true, types: ["Public", "Bank"] },
    ],
    true
  );

  const dec25 = checkBusinessDayFromMap("2026-12-25", map);
  assert.equal(dec25.isBusinessDay, false);
  assert.equal(dec25.reason, "PUBLIC_HOLIDAY");

  // 2026-12-24 (Thu) + 1 business day skips Fri Dec 25 + Sat Dec 26 + Sun Dec 27 -> Mon 2026-12-28
  const t1 = shiftBusinessDays("2026-12-24", 1, map);
  assert.equal(t1.targetDate, "2026-12-28");
  assert.equal(t1.skippedWeekends, 2);
  assert.equal(t1.skippedHolidays.length, 1);

  // Cross-year rollover: 2026-12-31 (Thu) + 1 business day skips Fri 2027-01-01 + Sat/Sun -> Mon 2027-01-04
  const ny = shiftBusinessDays("2026-12-31", 1, map);
  assert.equal(ny.targetDate, "2027-01-04");
  assert.equal(countBusinessDaysBetween("2026-12-24", "2026-12-29", map), 2);

  // TSE lunch break (12:00 JST = 03:00 UTC)
  const tseLunch = evaluateExchangeSession("TSE", EXCHANGES.TSE, new Date("2026-12-17T03:00:00Z"), new Map());
  assert.equal(tseLunch.status, "LUNCH_BREAK");
  assert.equal(tseLunch.isTradingOpen, false);

  // NYSE open (10:00 EST = 15:00 UTC in December)
  const nyseOpen = evaluateExchangeSession("NYSE", EXCHANGES.NYSE, new Date("2026-12-17T15:00:00Z"), new Map());
  assert.equal(nyseOpen.status, "OPEN");
  assert.equal(nyseOpen.isTradingOpen, true);
});

test("txVerifier ZIP builders, HMAC tokens, and Arbitrum USDT verification work", () => {
  const proZip = buildZipBuffer();
  assert.equal(proZip.readUInt32LE(0), 0x04034b50);
  const sampleZip = buildSampleZipBuffer();
  assert.equal(sampleZip.readUInt32LE(0), 0x04034b50);

  const tok = issueKitToken({ payer: "0xabc", chain: "arbitrum", tokenSymbol: "USDT", txHash: "0x1", amountUsd: 19 });
  assert.equal(verifyKitToken(tok).valid, true);
  assert.equal(verifyKitToken(`${tok}x`).valid, false);

  const transferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
  const logs = [
    {
      address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
      topics: [
        transferTopic,
        "0x0000000000000000000000001111111111111111111111111111111111111111",
        `0x000000000000000000000000${PAY_TO_ADDRESS.slice(2).toLowerCase()}`,
      ],
      data: "0x" + (19_000_000).toString(16).padStart(64, "0"),
    },
  ];
  const inspected = inspectStablecoinLogs({ chainKey: "arbitrum", logs });
  assert.equal(inspected.matched, true);
  assert.equal(inspected.tokenSymbol, "USDT");
  assert.equal(inspected.amountUsd, 19);
});

test("HTTP router serves HTML/discovery/402-first/MCP/CLI endpoints cleanly", async () => {
  const server = http.createServer((req, res) => routeRequest(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  try {
    for (const p of [
      "/",
      "/api/health",
      "/api/exchanges",
      "/api/sample/holidays",
      "/api/sample/business-days",
      "/api/sample/market-hours",
      "/api/sample-kit",
      "/api/kit-manifest",
      "/.well-known/x402.json",
      "/.well-known/mcp.json",
      "/openapi.json",
      "/llms.txt",
      "/sitemap.xml",
      "/robots.txt",
      "/badge.svg",
      "/report",
      "/guides/zero-key-business-days-holidays-api",
    ]) {
      const r = await fetch(`${base}${p}`);
      assert.equal(r.status, 200, `${p} expected 200, got ${r.status}`);
      const rh = await fetch(`${base}${p}`, { method: "HEAD" });
      assert.equal(rh.status, 200, `HEAD ${p} expected 200, got ${rh.status}`);
    }

    for (const paid of ["/api/calendar/holidays", "/api/calendar/business-days", "/api/calendar/market-hours"]) {
      const r = await fetch(`${base}${paid}`);
      assert.equal(r.status, 402, `${paid} expected 402`);
      const hdr = r.headers.get("payment-required");
      assert.ok(hdr, `${paid} missing PAYMENT-REQUIRED header`);
      const body = await r.json();
      assert.equal(body.accepts[0].payTo, PAY_TO_ADDRESS);
      assert.ok(body.extensions?.bazaar?.schema?.properties?.input);
    }

    const bad400 = await fetch(`${base}/api/calendar/business-days?date=bad-date`, {
      headers: { "PAYMENT-SIGNATURE": JSON.stringify({ x402Version: 2 }) },
    });
    assert.equal(bad400.status, 400);

    const mcpList = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    assert.equal(mcpList.status, 200);
    const listJson = await mcpList.json();
    assert.equal(listJson.result.tools.length, 6);
    for (const t of listJson.result.tools) {
      assert.equal(t.annotations.readOnlyHint, true);
      assert.equal(t.inputSchema.additionalProperties, false);
    }

    const mcpCall = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "calculate_business_days", arguments: { sample: true } },
      }),
    });
    const callJson = await mcpCall.json();
    const parsed = JSON.parse(callJson.result.content[0].text);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.sample, true);

    const cliRes = await new Promise((resolve, reject) => {
      const child = spawn("node", [path.resolve(__dirname, "..", "bin", "cli.mjs"), "--stdio"]);
      let out = "";
      child.stdout.on("data", (d) => {
        out += d.toString();
        if (out.includes("\n")) {
          child.kill();
          resolve(out.trim());
        }
      });
      child.on("error", reject);
      child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 9, method: "initialize" }) + "\n");
    });
    const initObj = JSON.parse(cliRes);
    assert.equal(initObj.result.serverInfo.name, "calendarpulse-x402");
  } finally {
    server.close();
  }
});
