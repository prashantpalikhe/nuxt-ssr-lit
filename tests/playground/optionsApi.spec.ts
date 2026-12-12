import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { setup, createPage } from "@nuxt/test-utils";

describe("with Vue's Options API turned off", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("../../playground", import.meta.url)),
    browser: true,
    nuxtConfig: { vue: { optionsApi: false } }
  });

  it("hydrates the elements", async () => {
    const page = await createPage("/changed-on-mount");
    await page.waitForFunction(() => window.useNuxtApp?.().isHydrating === false);
    expect(await page.locator("[defer-hydration]").count()).toBe(0);
    expect(await page.locator("my-element button").textContent()).toBe('Lit button with name "client"');
    await page.close();
  });
});
