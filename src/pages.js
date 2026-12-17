/**
 * Server-rendered CalendarPulse x402 UI, shareable reports, SVG badges, and SEO guide pages.
 */

import {
  CALENDAR_GUIDES,
  CANONICAL_URL,
  CURATED_COUNTRIES,
  EVM_PAYMENT_CHAINS,
  EXCHANGES,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SERVICE_NAME,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#07131f" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #07131f; --card: #0d2137; --bd: #164e63; --ink: #f0f9ff; --muted: #bae6fd; --accent: #2dd4bf; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #0b3b4c 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #5eead4; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p { color: var(--muted); margin: 0 0 12px; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #155e75; background: #040c14; color: #fff; font-size: 0.92rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #04131f; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #155e75; color: #bae6fd; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #0e7490; color: #5eead4; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #040c14; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e0f2fe; white-space: pre-wrap; word-break: break-word; }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">📅 ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/zero-key-business-days-holidays-api">Guides</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Bundle</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        <strong>${esc(SERVICE_NAME)}</strong> · Zero-Key 110+ Country Holidays, T+1/T+2 & Market Hours ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">psyverse.fun/payment</a>
      </div>
      <div>
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
          <img src="${esc(GLAMA_BADGE_URL)}" alt="CalendarPulse x402 MCP Connector" height="20" style="vertical-align:middle;" />
        </a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage(baseUrl = CANONICAL_URL) {
  const kit = getKitManifest();
  const countryOptions = Object.entries(CURATED_COUNTRIES)
    .map(([code, c]) => `<option value="${esc(code)}">${esc(c.name)} (${esc(code)})</option>`)
    .join("");
  const exchangeOptions = [
    `<option value="ALL">ALL 9 Global Venues</option>`,
    ...Object.entries(EXCHANGES).map(([code, ex]) => `<option value="${esc(code)}">${esc(code)} — ${esc(ex.name)}</option>`),
  ].join("");
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${esc(k)}">${esc(v.name)} (${Object.keys(v.tokens).join("/")})</option>`)
    .join("");

  const jsonLd = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SERVICE_NAME,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    url: baseUrl,
    offers: { "@type": "Offer", price: "0.001", priceCurrency: "USD" },
  })}</script>`;

  const bodyHtml = `
    <section class="card">
      <span class="pill">110+ Countries (Nager.Date)</span>
      <span class="pill">T+1 / T+2 Settlement</span>
      <span class="pill">9 Exchange Sessions</span>
      <span class="pill">x402 Base USDC ($0.001)</span>
      <span class="pill">6 Read-Only MCP Tools</span>
      <h1>Stop burning $39/mo on holiday APIs or blowing T+2 deadlines—verify business days & market hours for $0.001</h1>
      <p>
        Across 30 days and 1,200+ settlement checks, LLM date guesses break on Easter and year-end wires while SaaS calendar keys drain $39/mo—so CalendarPulse delivers 110+ country Nager.Date bank holidays, T+1/T+2 math, and DST-safe hours across 9 exchanges 2x cheaper at $0.001 Base USDC with zero keys.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="btn" href="#sandbox">Run Live Calendar Solver</a>
        <a class="btn btn-ghost" href="#kit">Unlock $19 Settlement Kit</a>
        <a class="btn btn-ghost" href="/api/sample-kit">Download Free Sample ZIP</a>
        <a class="btn btn-ghost" href="/report">Sample Audit Report</a>
      </div>
    </section>

    <section id="sandbox" class="card">
      <h2>Live Holiday, T+1/T+2 Settlement & Market Hours Sandbox</h2>
      <p>Test live Nager.Date bank holidays, settlement rollovers, and DST-safe exchange clocks before calling <span class="mono">/api/calendar/*</span> or <span class="mono">/mcp</span>.</p>
      <div class="grid">
        <div>
          <label class="mono">Calendar Mode</label>
          <select id="mode">
            <option value="business-days">T+1 / T+2 Business-Day Solver</option>
            <option value="holidays">110+ Country Public & Bank Holidays</option>
            <option value="market-hours">Live Global Exchange Market Hours</option>
          </select>
        </div>
        <div>
          <label class="mono">Jurisdiction (ISO-2)</label>
          <select id="countrySelect">
            ${countryOptions}
          </select>
        </div>
        <div>
          <label class="mono">Start Date (YYYY-MM-DD) & Add Days</label>
          <div style="display:flex;gap:8px;">
            <input id="dateInput" value="2026-12-24" placeholder="YYYY-MM-DD" />
            <input id="addDaysInput" value="2" style="max-width:86px;" placeholder="add" />
          </div>
        </div>
        <div>
          <label class="mono">Exchange (Market Hours Mode)</label>
          <select id="exchangeSelect">
            ${exchangeOptions}
          </select>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <button id="runLive">Run Live Calendar Check</button>
        <button id="loadSample" class="btn-ghost">Load Calibrated Sample</button>
      </div>
      <pre id="out" style="margin-top:14px;">Click "Run Live Calendar Check" to inspect live Nager.Date bank holidays, T+1/T+2 dates, and market sessions...</pre>
    </section>

    <section class="grid">
      <div class="card">
        <h2>3 Paid x402 Endpoints (2x Cheaper)</h2>
        <p class="mono">GET/POST /api/calendar/holidays — $0.001</p>
        <p>Live 110+ country public & bank holidays with regional observance filtering and next-holiday countdown.</p>
        <p class="mono">GET/POST /api/calendar/business-days — $0.001</p>
        <p>Holiday-aware business-day checker, T+1/T+2 settlement rollover across year boundaries, and date-range counter.</p>
        <p class="mono">GET/POST /api/calendar/market-hours — $0.002</p>
        <p>DST-safe OPEN, PRE_MARKET, LUNCH_BREAK, AFTER_HOURS & HOLIDAY_CLOSED across 9 global venues + SHA-256 auditReceipt.</p>
      </div>
      <div class="card">
        <h2>Remote MCP & Local npx CLI</h2>
        <p>Wire Claude Desktop, Cursor, or Cline with zero API keys:</p>
        <pre>{
  "mcpServers": {
    "calendarpulse-x402": {
      "type": "streamable-http",
      "url": "${esc(baseUrl)}/mcp"
    }
  }
}</pre>
        <p class="mono">npx -y github:gewenbo01-debug/calendarpulse-x402 --bizdays US 2026-12-24 2</p>
      </div>
    </section>

    <section id="kit" class="card">
      <h2>$${kit.priceUsd} Self-Hosted Settlement Ops Kit (${kit.totalFiles} Files · ${kit.totalLines} Lines)</h2>
      <p>
        Deploy the zero-dependency Nager.Date client, cross-year T+1/T+2 business-day solver, DST-safe market session tracker, and GitHub Action settlement guard on your own infra—or unlock all 63 kits in the <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Sovereign AI Bundle</a>.
      </p>
      <p class="mono">Pay $${kit.priceUsd} USDC/USDT on Base, Arbitrum, Optimism, Polygon, or Ethereum to: ${esc(PAY_TO_ADDRESS)} (gewenbo.eth)</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0;">
        <a class="btn" href="${esc(PAYPAL_URL)}" target="_blank" rel="noopener">Pay $${kit.priceUsd} via PayPal</a>
        <a class="btn btn-ghost" href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">WeChat / Alipay / Multi-Chain</a>
        <a class="btn btn-ghost" href="/api/sample-kit">Free 2-File Sample ZIP</a>
      </div>
      <div class="grid" style="margin-top:12px;">
        <div>
          <label class="mono">Payment Chain</label>
          <select id="chain">${chainOptions}</select>
        </div>
        <div>
          <label class="mono">Transaction Hash (0x...)</label>
          <input id="txHash" placeholder="0x..." />
        </div>
      </div>
      <div style="margin-top:12px;">
        <button id="verifyTx">Verify Tx & Unlock ZIP</button>
      </div>
      <pre id="txOut" style="margin-top:12px;">Paste a confirmed $${kit.priceUsd}+ USDC/USDT txHash to unlock ${esc(kit.kitName)} ZIP immediately.</pre>
    </section>

    <section class="card">
      <h2>Settlement Calendar & Market Hours Guides</h2>
      <div class="grid">
        ${CALENDAR_GUIDES.map(
          (g) => `<div><a href="/guides/${esc(g.slug)}"><strong>${esc(g.title)}</strong></a><p>${esc(g.description)}</p></div>`
        ).join("")}
      </div>
    </section>

    <script>
      const out = document.getElementById("out");
      document.getElementById("runLive").addEventListener("click", async () => {
        out.textContent = "Querying live CalendarPulse engine...";
        const mode = document.getElementById("mode").value;
        const country = document.getElementById("countrySelect").value;
        const date = document.getElementById("dateInput").value.trim();
        const addDays = Number(document.getElementById("addDaysInput").value || 1);
        const exchange = document.getElementById("exchangeSelect").value;
        const res = await fetch("/api/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode, country, date, addDays, exchange, year: Number(date.slice(0, 4)) || 2026 }),
        });
        out.textContent = JSON.stringify(await res.json(), null, 2);
      });
      document.getElementById("loadSample").addEventListener("click", async () => {
        const mode = document.getElementById("mode").value;
        const path = mode === "holidays" ? "/api/sample/holidays" : mode === "market-hours" ? "/api/sample/market-hours" : "/api/sample/business-days";
        const res = await fetch(path);
        out.textContent = JSON.stringify(await res.json(), null, 2);
      });
      document.getElementById("verifyTx").addEventListener("click", async () => {
        const txOut = document.getElementById("txOut");
        txOut.textContent = "Verifying on-chain receipt...";
        const res = await fetch("/api/verify-tx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chain: document.getElementById("chain").value,
            txHash: document.getElementById("txHash").value.trim(),
          }),
        });
        txOut.textContent = JSON.stringify(await res.json(), null, 2);
      });
    </script>
  `;

  return layoutHtml({
    title: `${SERVICE_NAME} — Zero-Key Global Holidays, Business Days & Market Hours`,
    description:
      "Query 110+ country public & bank holidays, T+1/T+2 settlement dates, and DST-safe market hours across 9 global venues via Base USDC x402 ($0.001) and MCP.",
    canonicalUrl: `${baseUrl}/`,
    extraHead: jsonLd,
    bodyHtml,
  });
}

export function renderGuidePage(guide, baseUrl = CANONICAL_URL) {
  const faqSchema = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  })}</script>`;

  const bodyHtml = `
    <article class="card">
      <a href="/" class="mono">← Back to ${esc(SERVICE_NAME)}</a>
      <h1 style="margin-top:12px;">${esc(guide.title)}</h1>
      <p>${esc(guide.description)}</p>
      <p>${esc(guide.summary)}</p>
      <h2>Frequently Asked Questions</h2>
      ${guide.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}
      <div style="margin-top:18px;">
        <a class="btn" href="/#sandbox">Test Live Calendar Solver</a>
        <a class="btn btn-ghost" href="/#kit">Get $19 Settlement Kit</a>
      </div>
    </article>
  `;
  return layoutHtml({
    title: `${guide.title} | ${SERVICE_NAME}`,
    description: guide.description,
    canonicalUrl: `${baseUrl}/guides/${guide.slug}`,
    extraHead: faqSchema,
    bodyHtml,
  });
}

export function renderReportPage(sample, baseUrl = CANONICAL_URL) {
  const bodyHtml = `
    <section class="card">
      <a href="/" class="mono">← Back to ${esc(SERVICE_NAME)}</a>
      <h1 style="margin-top:12px;">Shareable Global Settlement & Market Calendar Audit</h1>
      <p>Deterministic Nager.Date Bank Holidays + T+1/T+2 Settlement Rollover + Market Hours snapshot with SHA-256 <span class="mono">auditReceipt</span>.</p>
      <pre>${esc(JSON.stringify(sample, null, 2))}</pre>
    </section>
  `;
  return layoutHtml({
    title: `Settlement & Calendar Report | ${SERVICE_NAME}`,
    description: "Shareable Nager.Date bank holidays, T+1/T+2 business-day solver, and global market hours audit.",
    canonicalUrl: `${baseUrl}/report`,
    bodyHtml,
  });
}

export function renderBadgeSvg(label = "CalendarPulse", value = "110+ Countries") {
  const l = esc(label);
  const v = esc(value);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="232" height="22" role="img" aria-label="${l}: ${v}">
  <rect width="108" height="22" rx="4" fill="#07131f"/>
  <rect x="108" width="124" height="22" rx="4" fill="#2dd4bf"/>
  <text x="54" y="15" fill="#f0f9ff" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle">${l}</text>
  <text x="170" y="15" fill="#04131f" font-family="Verdana,sans-serif" font-size="11" font-weight="bold" text-anchor="middle">${v}</text>
</svg>`;
}
