# CalendarPulse x402

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-calendarpulse-x402-7ed2d31a/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-calendarpulse-x402-7ed2d31a)

Zero-API-key global public & bank holidays (110+ countries via Nager.Date v3), holiday-aware T+1/T+2 business-day solver, and DST-safe global market session hours via Base USDC x402 & MCP.

- **Live:** https://calendar.psyverse.fun
- **MCP:** https://calendar.psyverse.fun/mcp
- **GitHub:** https://github.com/gewenbo01-debug/calendarpulse-x402
- **Sovereign AI Bundle ($59 for 63 kits):** https://sovereign-ai.psyverse.fun

## Paid x402 Endpoints (Base Mainnet USDC `eip155:8453`)

| Endpoint | Price | Description |
| --- | --- | --- |
| `GET/POST /api/calendar/holidays` | `$0.001` | 110+ country public & bank holidays + next-holiday countdown |
| `GET/POST /api/calendar/business-days` | `$0.001` | Holiday-aware business-day check, T+1/T+2 & date-range solver |
| `GET/POST /api/calendar/market-hours` | `$0.002` | DST-safe live session status across NYSE, NASDAQ, LSE, XETRA, TSE, HKEX, SSE, Fedwire & Crypto |

## CLI & Local stdio MCP

```bash
npx -y github:gewenbo01-debug/calendarpulse-x402 --sample
npx -y github:gewenbo01-debug/calendarpulse-x402 --holidays US 2026
npx -y github:gewenbo01-debug/calendarpulse-x402 --bizdays US 2026-12-24 2
npx -y github:gewenbo01-debug/calendarpulse-x402 --markets ALL
npx -y github:gewenbo01-debug/calendarpulse-x402 --stdio
```

## Self-Hosted $19 Settlement Ops Kit

Pay `$19` USDC/USDT on Base, Arbitrum, Optimism, Polygon, or Ethereum to `0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C` (`gewenbo.eth`) or via [PayPal](https://paypal.me/gewenbo888/19), then verify your `txHash` at `POST https://calendar.psyverse.fun/api/verify-tx` to download `calendarpulse-settlement-kit-v1.0.zip`.
