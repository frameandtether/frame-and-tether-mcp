<p align="center"><img src="mark.svg" alt="Frame &amp; Tether" width="64" height="64"></p>

# Frame &amp; Tether Furniture MCP

Plan a custom furniture commission from the first reference design to a written inquiry. This Model Context Protocol server includes 17 read-only tools for design search, reference dimensions and 4040/8080 extruded-aluminum profile specifications, free open DIY engineering plans, room layout, delivery access, shipping volume, quote comparison and drafting a brief.

[Try it in your browser](https://tools.frameandtether.com/) · [OpenAPI](https://tools.frameandtether.com/openapi.json) · [Example inputs](https://tools.frameandtether.com/examples.json) · [Design Gallery](https://frameandtether.com/products) · [Open Plans](https://frameandtether.com/open-plans) · [LLMs Full Index](https://frameandtether.com/llms-full.txt)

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
| `find_furniture` | `/v1/furniture` | Search ten reference designs by type, feature or ID. Return localized names, buyer category subtitles, reference sizes, aluminum profiles and links. |
| `check_room_fit` | `/v1/room-fit` | Check a rectangular footprint, optional height, clearances and 90° rotation. |
| `check_delivery_access` | `/v1/access` | Find the narrowest margins and blocked openings for a rigid package. |
| `calculate_shipping_cbm` | `/v1/cbm` | Sum carton volumes and gross weight. Optionally apply a carrier's air freight divisor. |
| `compare_furniture_quotes` | `/v1/quotes` | Compare up to five quotes in a single currency. Flag missing charges and unequal quantities. |
| `prepare_commission_brief` | `/v1/brief` | Prepare a localized preview, English draft, review checklist and form link. |
| `get_product_details` | `/v1/products/details` | Return a design guide, category subtitle, illustrative reference size, custom range, 4040/8080 profile spec, production stages, gallery, FAQ and study. |
| `recommend_furniture` | `/v1/recommend` | Rank designs by room, project type, kind and priorities with reasons. |
| `find_design_studies` | `/v1/studies` | Filter ten design studies by project type or design ID. |
| `compare_materials` | `/v1/materials` | Browse twelve references or compare up to four finishes and materials. |
| `explore_customization` | `/v1/customization` | Identify measurements, customization options and drawing decisions. |
| `get_privacy_options` | `/v1/privacy` | Check eight stages from confidential design to publication permission. |
| `get_shipping_information` | `/v1/shipping` | Check packing, transport and customer responsibilities. |
| `get_commission_process` | `/v1/process` | Review five stages and cost components. |
| `search_knowledge_base` | `/v1/journal` | Search 28 titles and summaries using public topic keywords. |
| `get_project_documents` | `/v1/documents` | Get public PDF and spreadsheet links for a language. |
| `get_open_plans` | `/v1/open-plans` | Read three CC BY-NC-SA 4.0 open plans, parts lists and PDF/XLSX/CSV download links. |

To retrieve the 47 parts-list rows and downloads for [Open Plan 03](https://frameandtether.com/open-plans/five-piece-aluminum-suite), send the following JSON to `POST /v1/open-plans` or pass it to `get_open_plans`.

```json
{"plan_id":"five-piece-aluminum-suite","language":"en","include_bom":true}
```

Use `mm`, `cm`, `m` or `in` for dimensions. Delivery checks cover straight openings only. Confirm turns, lift depth, handling and tolerances with the carrier. For quotes, use zero for included or inapplicable costs and omit unknown charges. Only complete quotes with equal quantities are ranked.

Set `language` on tools that return site links. Available codes are `en`, `ja`, `ko`, `es`, `de`, `sv`, `fi`, `nb`, `it`, `pt`, `fr`, `nl` and `cs`. The customer preview and catalog content follow the selected language. Tool instructions and the additional studio draft are in English. The design directory contains reference designs without inventory or live pricing.

## Reference Furniture Catalog (`find_furniture` & `get_product_details`)

All ten studio commission references indexed by this MCP server are available in 13 languages (`en`, `ja`, `ko`, `es`, `de`, `sv`, `fi`, `nb`, `it`, `pt`, `fr`, `nl`, `cs`) as both web pages and plain-text Markdown editions:

| `design_id` | Studio Name & Buyer Category | Illustrative Reference Size | Aluminum Profile System | Direct Links |
| --- | --- | --- | --- | --- |
| `arched-upholstered-bench` | **Arched upholstered bench** — Discreet Custom Aluminum Spanking Bench & Bedroom Bondage Bench | `1320 × 440 × 520 mm` | EU 4040 heavy 6063-T5/T6 (wall ≥ 2.0 mm) | [Page](https://frameandtether.com/products/arched-upholstered-bench) · [`.md`](https://frameandtether.com/products/arched-upholstered-bench.md) |
| `sectioned-upholstered-bench` | **Sectioned upholstered bench** — Custom Extruded-Aluminum Bondage Bench & Modular BDSM Restraint Bench | `1680 × 480 × 500 mm` | EU 4040 / 4080 heavy 6063-T5/T6 (wall ≥ 2.2 mm) | [Page](https://frameandtether.com/products/sectioned-upholstered-bench) · [`.md`](https://frameandtether.com/products/sectioned-upholstered-bench.md) |
| `burgundy-upholstered-chair` | **Burgundy upholstered chair** — Discreet D/s Throne Chair & BDSM Armchair with Concealed Cuff Drawer | `720 × 680 × 860 mm` | EU 4040 precision 6063-T5/T6 (wall ≥ 2.0 mm) | [Page](https://frameandtether.com/products/burgundy-upholstered-chair) · [`.md`](https://frameandtether.com/products/burgundy-upholstered-chair.md) |
| `inset-cushion-stool` | **Inset-cushion stool** — Discreet Custom Aluminum Queening Stool & Removable-Insert Dressing Stool | `460 × 460 × 470 mm` (`Ø 240 mm` insert) | EU 3030 / 4040 6063-T5/T6 (wall ≥ 2.0 mm) | [Page](https://frameandtether.com/products/inset-cushion-stool) · [`.md`](https://frameandtether.com/products/inset-cushion-stool.md) |
| `canopy-bed` | **Aluminum canopy bed** — Custom Aluminum Bondage Canopy Bed & Four-Poster BDSM Restraint Bed | `2160 × 1720 × 2120 mm` | EU 4080 / 8080 heavy 6063-T5/T6 (wall ≥ 2.5–3.0 mm) | [Page](https://frameandtether.com/products/canopy-bed) · [`.md`](https://frameandtether.com/products/canopy-bed.md) |
| `freestanding-frame` | **Freestanding furniture frame** — Freestanding Aluminum Bondage Frame & Modular BDSM Sling Rig | `2080 × 900 × 2140 mm` | EU 8080 heavy 6063-T5/T6 double-slot (wall ≥ 3.0 mm) | [Page](https://frameandtether.com/products/freestanding-frame) · [`.md`](https://frameandtether.com/products/freestanding-frame.md) |
| `suspended-daybed` | **Suspended daybed** — Custom Aluminum Suspended BDSM Daybed & Architectural Bondage Lounge Frame | `2140 × 1060 × 2180 mm` | EU 6060 / 8080 heavy 6063-T5/T6 (wall ≥ 2.5–3.0 mm) | [Page](https://frameandtether.com/products/suspended-daybed) · [`.md`](https://frameandtether.com/products/suspended-daybed.md) |
| `full-length-storage-mirror` | **Full-length storage mirror** — Discreet Hidden BDSM Storage Mirror & Concealed Restraint Harness Cabinet | `620 × 460 × 1780 mm` | EU 4040 6063-T5/T6 dark anodized perimeter & anti-tip foot base | [Page](https://frameandtether.com/products/full-length-storage-mirror) · [`.md`](https://frameandtether.com/products/full-length-storage-mirror.md) |
| `red-top-low-table` | **Red-top low table** — Discreet Bondage Coffee Table in Custom Extruded Aluminum | `1200 × 640 × 380 mm` | EU 4040 heavy 6063-T5/T6 matte black anodized chassis | [Page](https://frameandtether.com/products/red-top-low-table) · [`.md`](https://frameandtether.com/products/red-top-low-table.md) |
| `tabletop-brass-bell` | **Tabletop brass bell** — Custom D/s Ritual Brass Bell & BDSM Service Bell on Aluminum Stand | `220 × 120 × 260 mm` | Compact EU 2020 / 3030 6063-T5 dark anodized stand + brass bell | [Page](https://frameandtether.com/products/tabletop-brass-bell) · [`.md`](https://frameandtether.com/products/tabletop-brass-bell.md) |

## Changes in 2.0

The six original tool names and HTTP paths are unchanged. Each tool now declares an output schema shared with [OpenAPI](https://tools.frameandtether.com/openapi.json).

- Delivery access requires positive margin on both axes after the requested clearance. A previous exact fit now returns `no_margin` on the opening. Default checks keep the package upright. A potential side orientation requires carrier approval. Use `allow_tipping` only after approval.
- Quotes can separate `design_fee`, `material_upgrades`, `samples` and `local_handling`. If any quote uses one of these, the comparison checks all four for each quote. Avoid counting them twice in the furniture total or other charges.
- The catalog contains 51 labeled rendering links. Studies are design proposals. Confirm materials, samples, scheduling and costs for each commission.
- The studio arranges transport. Clients arrange clearance, duties, taxes, carry-in and installation. Neutral packaging still requires accurate customs records.

## Public resources

Use `resources/list` and follow each opaque `nextCursor` until none remains. Pass a listed URI to `resources/read`. Each of the 13 languages offers six JSON resources and seven public documents. For example, `frameandtether://public/ja/studies` returns Japanese studies. The 91 public document URIs use HTTPS and return base64 PDF or XLSX data. Clients without resource support can use the ordinary links returned by `get_project_documents`.

The [embeddable planners](https://tools.frameandtether.com/widgets) calculate room fit, delivery access and packed volume locally in a browser. See the [privacy notice](https://tools.frameandtether.com/privacy) for request handling.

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

The local API listens at `http://127.0.0.1:8791/mcp`. The setup link on the example page points to the hosted service. To adapt the project for another studio, review the public snapshots in `directory.mjs` and `library.mjs`, the ranking rules in `studio.mjs`, the URLs and allowlist in `api.mjs`, `index.mjs`, `rpc.mjs` and `tools.mjs`, the page in `landing.mjs` and the sample deployment settings in `wrangler.jsonc`.

## Privacy and limits

The tools never send an inquiry or place an order. The Worker has no inquiry storage binding and does not persist request bodies. Omit names, contact details, medical information and confidential files. Use short, public topic keywords for Journal searches. The resource reader accepts only the listed public URIs.

The service accepts up to 64 KiB of JSON per request. The hosted Worker configures an edge limit of 120 POST requests per IP per minute. Check the response's `Retry-After` header on HTTP 429. The offline suite simulates this binding.
