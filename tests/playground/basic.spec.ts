// basic.test.js
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { setup, $fetch } from "@nuxt/test-utils";
import * as cheerio from "cheerio";

describe("ssr", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("../../playground", import.meta.url))
  });

  it("renders the index page with a single simple element", async () => {
    const html = await $fetch("/");
    expect(html).toContain(
      '<my-element defer-hydration="true"><template shadowrootmode="open" shadowroot="open"><style>'
    );
    expect(html).toContain("<!--/lit-part--></template>I am a SSR-ed Lit element</my-element>");
  });

  it("renders multiple different element tags when supplied", async () => {
    const html = await $fetch("/multiple-different-element-tags");
    expect(html).toContain(
      '<my-element defer-hydration="true"><template shadowrootmode="open" shadowroot="open"><style>'
    );
    expect(html).toContain("<!--/lit-part--></template>I am a SSR-ed Lit element</my-element>");
    expect(html).toContain(
      '<simple-button defer-hydration="true"><template shadowrootmode="open" shadowroot="open"><style>'
    );
    expect(html).toContain("<!--/lit-part--></template>And so am I</simple-button>");
  });

  it("renders nested lit components", async () => {
    const html = await $fetch("/nested-lit-element-in-slot");
    expect(html).toContain(
      '<my-element defer-hydration="true"><template shadowrootmode="open" shadowroot="open"><style>'
    );
    expect(html).toContain(
      '<!--/lit-part--></template><div slot="prepend">I am a Lit element within another Lit element</div></my-element>'
    );
  });

  it("renders component attributes", async () => {
    const html = await $fetch("/simple-element");
    expect(html).toContain(
      '<simple-button disabled defer-hydration="true"><template shadowrootmode="open" shadowroot="open"><style>'
    );
  });

  it("renders boolean property correctly on server", async () => {
    const html = await $fetch("/");
    const $ = cheerio.load(html);

    expect($(".accordion-item__content").eq(0).attr()?.hidden).toBeUndefined();
    expect($(".accordion-item__content").eq(1).attr()?.hidden).toBeDefined();
  });

  it("renders provide/inject correctly on server", async () => {
    const html = await $fetch("/with-provide-inject");

    const $ = cheerio.load(html);
    expect($("#injectedVariable").text()).toBe("I am injected");
  });

  it("renders the fallthrough attributes correctly on server", async () => {
    const html = await $fetch("/fallthrough-attributes");

    const $ = cheerio.load(html);

    expect($(".this-class-should-exist").length).toBe(1);
    expect($(".this-class-should-also-exist").length).toBe(1);
    expect($("[data-attr-should-exist]").length).toBe(1);
    expect($("[data-attr-should-also-exist]").length).toBe(1);
  });

  it("renders the shadow root options declared by the element", async () => {
    const html = await $fetch("/delegates-focus");
    expect(html).toContain(
      '<simple-field defer-hydration="true"><template shadowrootmode="open" shadowroot="open" shadowrootdelegatesfocus><style>'
    );
  });

  it("renders the attributes an element sets on itself", async () => {
    const html = await $fetch("/attributes-set-by-element");
    expect(html).toContain(
      '<my-badge id="default" role="status" hydrate-internals-role="status" tone="neutral" defer-hydration="true">'
    );
    expect(html).toContain(
      '<my-badge id="alert" tone="alert" role="status" hydrate-internals-role="status" defer-hydration="true">'
    );
  });

  it("keeps an attribute the page set over the one the element sets", async () => {
    const html = await $fetch("/attributes-set-by-element");
    expect(html).toContain('<my-badge id="note" role="note" tone="neutral" defer-hydration="true">');
  });

  it("keeps the value of an attribute Vue would render as a boolean", async () => {
    const html = await $fetch("/attributes-set-by-element");
    expect(html).toContain('<my-tabs selected="first" defer-hydration="true">');
  });

  it("does not render the event listeners of an element as attributes", async () => {
    const html = await $fetch("/with-vue-bindings");
    expect(html).toContain('<my-element name="foo" defer-hydration="true">');
  });

  it("renders element with child that should defer hydration", async () => {
    const html = await $fetch("/simple-parent");
    expect(html).toContain("<simple-child defer-hydration>");
  });
});
