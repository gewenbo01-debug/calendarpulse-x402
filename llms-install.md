# Install CalendarPulse x402 MCP

## Remote Streamable HTTP (Zero Keys)

```json
{
  "mcpServers": {
    "calendarpulse-x402": {
      "type": "streamable-http",
      "url": "https://calendar.psyverse.fun/mcp"
    }
  }
}
```

## Local stdio MCP via npx

```json
{
  "mcpServers": {
    "calendarpulse-x402": {
      "command": "npx",
      "args": ["-y", "github:gewenbo01-debug/calendarpulse-x402", "--stdio"]
    }
  }
}
```
