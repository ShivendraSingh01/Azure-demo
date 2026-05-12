import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

describe("app scaffold", () => {
  it("includes a static app shell", async () => {
    const html = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
    assert.match(html, /Azure Container App Smoke Test/);
    assert.match(html, /\/app\.js/);
  });
});
