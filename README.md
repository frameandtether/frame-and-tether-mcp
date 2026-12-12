<p align="center"><img src="mark.svg" alt="Frame &amp; Tether" width="64" height="64"></p>

# Frame &amp; Tether Furniture MCP

Plan a custom furniture commission from the first reference design to a written inquiry. This Model Context Protocol server includes six read-only tools for design search, room layout, delivery access, shipping volume, quote comparison and drafting a brief.

[Try it in your browser](https://tools.frameandtether.com/) · [OpenAPI](https://tools.frameandtether.com/openapi.json) · [Example inputs](https://tools.frameandtether.com/examples.json) · [Frame &amp; Tether](https://frameandtether.com/)

Find [`com.frameandtether/furniture` in the official MCP Registry](https://registry.modelcontextprotocol.io/?q=com.frameandtether%2Ffurniture) or inspect the [published manifest](server.json).

## Connect an AI assistant

Add a **Streamable HTTP** server with the following URL and select **no authentication**.

```text
https://tools.frameandtether.com/mcp
```

For clients that read `mcpServers`, merge [this entry](client.example.json) into your configuration.

```json
{
  "mcpServers": {
    "frame-tether": {
      "type": "http",
      "url": "https://tools.frameandtether.com/mcp"
    }
  }
}
```

Try a complete task with your assistant.

> Find an arched upholstered bench and show me the Japanese design page. I want a custom piece 185 cm wide and 80 cm deep. Will it fit in a 320 × 260 cm room if I keep 50 cm clear on both sides and 90 cm clear in front? Draft an inquiry for one bench with removable parts.

The available floor area is 220 × 170 cm. The proposed footprint leaves 35 cm across the width and 90 cm in depth after those clearances. Review the draft before submitting it through the studio form.

## Tools

| MCP tool | HTTP POST | Result |
| --- | --- | --- |
| `find_furniture` | `/v1/furniture` | Search ten reference designs by type, feature or ID. Return localized names and links. |
| `check_room_fit` | `/v1/room-fit` | Check a rectangular footprint, optional height, clearances and 90° rotation. |
| `check_delivery_access` | `/v1/access` | Find the narrowest margins and blocked openings for a rigid package. |
| `calculate_shipping_cbm` | `/v1/cbm` | Sum carton volumes and gross weight. Optionally apply a carrier's air freight divisor. |
| `compare_furniture_quotes` | `/v1/quotes` | Compare up to five quotes in a single currency. Flag missing charges and unequal quantities. |
| `prepare_commission_brief` | `/v1/brief` | Draft an English inquiry with a checklist and a link to the relevant studio form. |

Use `mm`, `cm`, `m` or `in` for dimensions. Delivery checks cover straight openings only. Confirm turns, lift depth, handling and tolerances with the carrier. For quotes, use zero for included or inapplicable costs and omit unknown charges. Only complete quotes with equal quantities are ranked.

Set `language` on tools that return site links. Available codes are `en`, `ja`, `ko`, `es`, `de`, `sv`, `fi`, `nb`, `it`, `pt`, `fr`, `nl` and `cs`. Tool instructions and the draft are in English. The design directory contains reference designs without inventory or live pricing.

## Call the service directly

Send a JSON POST request to an HTTP tool route.

```sh
curl -sS https://tools.frameandtether.com/v1/cbm \
  -H 'Content-Type: application/json' \
  -d '{"unit":"cm","cartons":[{"length":120,"width":60,"height":50,"quantity":2,"weight":35}]}'
```

Two of these cartons total **0.72 m³** and **70 kg**. The same calculation is available over MCP.

```sh
curl -sS https://tools.frameandtether.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2025-11-25' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"calculate_shipping_cbm","arguments":{"unit":"cm","cartons":[{"length":120,"width":60,"height":50,"quantity":2,"weight":35}]}}}'
```

The MCP endpoint uses POST. Opening it with a browser GET returns HTTP 405. Use the [interactive page](https://tools.frameandtether.com/) for a browser session or [health endpoint](https://tools.frameandtether.com/health) to check availability.

## Run and test

The Worker uses standard JavaScript modules and Cloudflare's rate limiter. Run the offline suite with Node.js 22 or newer. No dependency installation, Cloudflare login or website checkout is required for this test.

```sh
node check.mjs
```

To run a local Worker, use Wrangler 4.

```sh
npx wrangler@4 dev --local --ip 127.0.0.1 --port 8791 --local-upstream 127.0.0.1 --upstream-protocol http
```

Run the HTTP integration checks in another terminal.

```sh
node check.mjs http://127.0.0.1:8791
```

The local API listens at `http://127.0.0.1:8791/mcp`. The setup link on the example page points to the hosted service. To adapt the project for another studio, review the directory in `directory.mjs`, the URLs and allowlist in `api.mjs`, `index.mjs`, `rpc.mjs` and `tools.mjs`, the page in `landing.mjs` and the sample deployment settings in `wrangler.jsonc`.

## Privacy and limits

The tools never send an inquiry or place an order. The Worker has no inquiry storage binding and does not persist request bodies. Omit names, contact details, medical information and confidential files. Links to the studio may have separate access requirements.

The service accepts up to 64 KiB of JSON per request. The hosted Worker configures an edge limit of 120 POST requests per IP per minute. Check the response's `Retry-After` header on HTTP 429. The offline suite simulates this binding.
