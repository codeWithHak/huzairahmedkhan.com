// Checks the live MCP server the way an outside client would use it.
//   node scripts/check-mcp.mjs [url]     default: http://localhost:3000/mcp
import assert from "node:assert/strict";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

const url = process.argv[2] ?? "http://localhost:3000/mcp";
const ok = (what) => console.log(`ok  ${what}`);
const connect = async (headers = {}) => {
  const client = new Client({ name: "check-mcp", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers } }));
  return client;
};
const raw = (body, headers = {}) =>
  fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const c = await connect();
assert.match(c.getInstructions() ?? "", /demo/i);
assert.match(c.getInstructions() ?? "", /saves nothing/);
ok(`connected to ${c.getServerVersion()?.name}`);

const { tools } = await c.listTools();
const tool = Object.fromEntries(tools.map((t) => [t.name, t]));
assert.deepEqual(Object.keys(tool).sort(), ["approve_action", "draft_action", "get_record", "list_attention"]);
assert.equal(tool.approve_action.annotations.readOnlyHint, false);
assert.deepEqual(tool.approve_action._meta.ui.visibility, ["app"]);
for (const n of ["list_attention", "get_record", "draft_action"]) assert.equal(tool[n].annotations.readOnlyHint, true);
const uri = tool.list_attention._meta.ui.resourceUri;
ok(`4 tools, only approve_action is a write and only the screen may call it`);

const { resources } = await c.listResources();
assert.ok(resources.some((r) => r.uri === uri));
const { contents } = await c.readResource({ uri });
assert.equal(contents[0].mimeType, "text/html;profile=mcp-app");
const view = await fetch(new URL("/mcp-view", url));
assert.equal(await view.text(), contents[0].text);
assert.equal(view.headers.get("x-frame-options"), null);
assert.match(view.headers.get("content-security-policy"), /frame-ancestors 'self'/);
ok(`${uri} is the same page as /mcp-view, ${(contents[0].text.length / 1024).toFixed(1)} KB`);

const totals = { crm: 133500, helpdesk: 72, store: 6390, projects: 10 };
for (const kind of Object.keys(totals)) {
  const list = await c.callTool({ name: "list_attention", arguments: { kind, product: "Q" } });
  const s = list.structuredContent;
  assert.equal(s.product, "Q");
  assert.equal(s.records.length, 5);
  assert.equal(s.records.reduce((n, r) => n + r.amount, 0), totals[kind]);
  assert.ok(list.content[0].text.includes(totals[kind].toLocaleString("en-US")));
  for (const r of s.records) {
    const got = await c.callTool({ name: "get_record", arguments: { kind, id: r.id } });
    assert.equal(got.structuredContent.record.title, r.title);
    const d = await c.callTool({ name: "draft_action", arguments: { kind, id: r.id } });
    assert.ok(d.structuredContent.draft.body.length > 80);
    const done = await c.callTool({ name: "approve_action", arguments: { kind, id: r.id, draftId: d.structuredContent.draft.id } });
    assert.match(done.structuredContent.receipt.audit, /nothing was saved/);
  }
  ok(`${kind}: list, open, draft and approve for 5 records, total ${totals[kind].toLocaleString("en-US")}`);
}

const dirty = await c.callTool({ name: "list_attention", arguments: { kind: "crm", product: "<img src=x onerror=1>" } });
assert.doesNotMatch(dirty.structuredContent.product, /[<>="]/);
const thai = await c.callTool({ name: "list_attention", arguments: { kind: "crm", product: "ร้านน้ำ हिन्दी" } });
assert.equal(thai.structuredContent.product, "ร้านน้ำ हिन्दी");
const fails = async (name, args) => {
  try {
    return (await c.callTool({ name, arguments: args })).isError === true;
  } catch {
    return true;
  }
};
assert.ok(await fails("list_attention", { kind: "crm", product: "x".repeat(25) }));
assert.ok(await fails("list_attention", { kind: "payroll" }));
assert.ok(await fails("get_record", { kind: "crm", id: "nobody" }));
assert.ok(await fails("get_record", { kind: "crm", id: "../etc" }));
assert.ok(await fails("approve_action", { kind: "crm", id: "marrowby", draftId: "draft-sandry" }));
ok("bad names, kinds, ids and drafts are refused");
await c.close();

const call = { jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "list_attention", arguments: { kind: "crm" } } };
const expired = await raw(call, { "x-demo-session": "expired" });
assert.equal(expired.status, 401);
assert.match(expired.headers.get("www-authenticate"), /invalid_token/);
const e = await expired.json();
assert.equal(e.id, 7);
assert.equal(e.error.code, -32001);
await assert.rejects(connect({ "x-demo-session": "expired" }));
ok(`expired sign-in: 401, "${e.error.message}"`);

const batch = await raw(Array.from({ length: 40 }, (_, id) => ({ jsonrpc: "2.0", id, method: "resources/read", params: { uri } })));
assert.equal(batch.status, 400);
const batchText = await batch.text();
assert.equal(JSON.parse(batchText).error.code, -32600);
assert.ok(batchText.length < 300);
assert.equal((await raw([call], { "x-demo-session": "expired" })).status, 400);
const broken = await raw("{");
assert.equal(broken.status, 400);
assert.equal((await broken.json()).error.code, -32700);
ok("batches 400 with a short answer, broken JSON 400");

assert.equal((await raw("x".repeat(9000))).status, 413);
assert.equal((await raw(JSON.stringify("é".repeat(4500)))).status, 413);
assert.equal((await raw(call, { origin: "https://example.com" })).status, 200);
assert.equal((await fetch(url)).status, 405);
ok("large bodies 413, other origins 200, GET 405");
console.log("All checks passed.");
