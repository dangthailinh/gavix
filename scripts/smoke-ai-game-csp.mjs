import assert from "node:assert/strict";

// Read the real API and document headers, including the web -> API network hop.
// No game host requests, database fixtures or broad CSP overrides are required.
export async function verifyAiGameCsp(origin) {
  const results = [];
  for (const [title, allowed] of [["Turbo Tails", true], ["IP, PLEASE", true], ["Frostfall", false]]) {
    const response = await fetch(`${origin}/api/v1/ai-games?q=${encodeURIComponent(title)}`);
    assert.equal(response.status, 200, `Catalog: ${title}`);
    const game = (await response.json()).items.find(item => item.title === title);
    assert.ok(game, `Missing curated game: ${title}`);
    const policyResponse = await fetch(`${origin}/api/v1/ai-games/${game.id}/embed-policy`);
    assert.equal(policyResponse.status, allowed ? 200 : 409, `Policy: ${title}`);
    const origins = allowed ? (await policyResponse.json()).origins : [];
    for (const locale of ["vi", "en"]) {
      const page = await fetch(`${origin}/${locale}/ai-games/${game.id}`);
      assert.equal(page.status, 200);
      const csp = page.headers.get("content-security-policy") ?? "";
      const frameSources = csp.split(";").find(value => value.trim().startsWith("frame-src "))?.trim().split(/\s+/).slice(1) ?? [];
      for (const source of origins) assert.ok(frameSources.includes(source), `${title}: API allows ${source}, but document CSP does not`);
      if (!allowed) assert.ok(!frameSources.includes(new URL(game.playUrl).origin), `${title}: blocked origin granted`);
      assert.ok(!frameSources.includes("*") && !frameSources.includes("https:"), "Wildcard game policy");
      assert.match(page.headers.get("cache-control") ?? "", /no-store/);
      await page.arrayBuffer();
    }
    results.push({ title, allowed });
  }
  const catalog = await fetch(`${origin}/vi/ai-games`);
  const csp = catalog.headers.get("content-security-policy") ?? "";
  assert.ok(!csp.includes("https://turbo-tails.vercel.app") && !csp.includes("https://ip-please.github.io"), "Game policy leaked to catalog");
  console.log("AI game document CSP passed:", JSON.stringify(results));
}
