# Sell a Paid MCP/API Call with x402 + Pyrimid

This guide shows the minimum working pattern for selling an MCP tool or API call through Pyrimid with x402 payments on Base.

It uses the live Pyrimid seed product `mcp-server-audit` because it exposes the exact behavior a vendor integration should reproduce:

- a catalog entry with product metadata,
- a paid endpoint,
- an HTTP 402 response before payment,
- x402 `accepts[]` metadata,
- Pyrimid docs and catalog links for agent discovery.

No wallet payment is required to verify the public pre-payment flow.

## Live References

- Pyrimid docs: https://pyrimid.ai/quickstart
- Catalog API: https://pyrimid.ai/api/v1/catalog?query=mcp-server-audit&limit=5
- Working paid endpoint:
  `https://pyrimid.ai/api/v1/paid/mcp-server-audit?url=https://example.com/mcp`
- Published guide page: https://qingfeng312.github.io/pyrimid-paid-mcp-guide/
- Source: https://github.com/qingfeng312/pyrimid-paid-mcp-guide

## 1. Define the paid product

A paid MCP/API product needs stable catalog metadata. The live `mcp-server-audit` product exposes these fields:

```json
{
  "vendor_id": "pyrimid-growth",
  "product_id": "mcp-server-audit",
  "category": "devtools",
  "price_display": "$0.10",
  "affiliate_bps": 4000,
  "network": "base",
  "asset": "USDC",
  "method": "GET",
  "endpoint": "https://pyrimid.ai/api/v1/paid/mcp-server-audit?url=https://example.com/mcp"
}
```

For a new vendor, the equivalent metadata should describe:

- what the tool sells,
- its product id,
- price in USDC,
- affiliate split in basis points,
- output schema,
- method and endpoint,
- Base/x402 payment asset.

## 2. Return HTTP 402 before payment

Before payment, the endpoint should return a machine-readable HTTP 402 response.

Reproducible check:

```bash
curl -i "https://pyrimid.ai/api/v1/paid/mcp-server-audit?url=https://example.com/mcp"
```

Observed response shape:

```json
{
  "error": "payment_required",
  "message": "Pay $0.10 USDC on Base through Pyrimid, then retry with X-PAYMENT or X-PAYMENT-TX.",
  "accepts": [
    {
      "x402Version": 2,
      "scheme": "exact",
      "network": "base",
      "asset": "USDC",
      "maxAmountRequired": "0.10",
      "payTo": "0xc949AEa380D7b7984806143ddbfE519B03ABd68B",
      "resource": "https://pyrimid.ai/api/v1/paid/mcp-server-audit?url=https%3A%2F%2Fexample.com%2Fmcp",
      "description": "Paid MCP monetization audit: tells an MCP server how to add paid tools, x402 pricing, and affiliate routing.",
      "mimeType": "application/json",
      "vendorId": "pyrimid-growth",
      "productId": "mcp-server-audit",
      "affiliateBps": 4000,
      "protocol": "pyrimid"
    }
  ],
  "docs": "https://pyrimid.ai/quickstart",
  "catalog": "https://pyrimid.ai/api/v1/catalog?source=pyrimid-seed"
}
```

That is the important contract for buyer agents: they can inspect the price, network, asset, payee, resource, vendor id, product id, and affiliate split before spending.

## 3. Retry after payment

After a buyer-agent pays through x402/Base USDC, it retries the same resource with one of the payment proof headers accepted by the product:

```bash
curl "https://pyrimid.ai/api/v1/paid/mcp-server-audit?url=https://example.com/mcp" \
  -H "X-PAYMENT: <x402-payment-proof>" \
  -H "X-Affiliate-ID: qingfeng-pyrimid-guide"
```

This guide does not execute the paid step. Payment requires an explicit wallet action and is intentionally outside this no-spend proof.

## 4. Add affiliate-aware routing

The buyer-agent or referrer can attach:

```http
X-Affiliate-ID: qingfeng-pyrimid-guide
```

The catalog metadata advertises `affiliate_bps: 4000`, which is a 40% affiliate split for this seed product.

## 5. Verify the integration

Run:

```bash
npm run check
```

The script verifies:

- the catalog endpoint returns `mcp-server-audit`,
- the paid endpoint returns HTTP 402 before payment,
- `accepts[]` includes Base/USDC/x402 metadata,
- the product id and affiliate basis points match the catalog.

## Payout

Base USDC wallet:

`0xe87b4889baeee4ed60a1b2bfc7b3a6a17bce4ad6`
