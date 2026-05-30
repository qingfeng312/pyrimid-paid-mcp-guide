const catalogUrl = "https://pyrimid.ai/api/v1/catalog?query=mcp-server-audit&limit=5";
const paidUrl = "https://pyrimid.ai/api/v1/paid/mcp-server-audit?url=https://example.com/mcp";

const catalogResponse = await fetch(catalogUrl, { headers: { accept: "application/json" } });
const catalog = await catalogResponse.json();
const product = catalog.products?.find((entry) => entry.product_id === "mcp-server-audit");

const paidResponse = await fetch(paidUrl, { headers: { accept: "application/json" } });
const paymentRequirement = await paidResponse.json();
const accepts = paymentRequirement.accepts?.[0];

const checks = [
  ["catalog status", catalogResponse.status === 200],
  ["catalog product", Boolean(product)],
  ["paid endpoint returns 402", paidResponse.status === 402],
  ["x402 version", accepts?.x402Version === 2],
  ["network base", accepts?.network === "base"],
  ["asset usdc", accepts?.asset === "USDC"],
  ["product id", accepts?.productId === "mcp-server-audit"],
  ["affiliate bps", accepts?.affiliateBps === product?.affiliate_bps],
  ["docs link", paymentRequirement.docs === "https://pyrimid.ai/quickstart"],
];

const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
const result = {
  ok: failed.length === 0,
  catalog_status: catalogResponse.status,
  paid_endpoint_status: paidResponse.status,
  product_id: product?.product_id,
  price_display: product?.price_display,
  affiliate_bps: product?.affiliate_bps,
  accepts_network: accepts?.network,
  accepts_asset: accepts?.asset,
  failed,
};

console.log(JSON.stringify(result, null, 2));
if (!result.ok) process.exit(1);
