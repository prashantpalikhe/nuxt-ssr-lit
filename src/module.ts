import { defineNuxtModule, addPlugin, createResolver, addVitePlugin, addComponent } from "@nuxt/kit";
import { name, version } from "../package.json";
import supressLitWarnings from "./runtime/plugins/supressLitWarnings";
import autoLitWrapper from "./runtime/plugins/autoLitWrapper";
import litElementHydrateSupport from "./runtime/plugins/litElementHydrateSupport";

export interface NuxtSsrLitOptions {
  litElementPrefix: string | string[];
  suppressedWarnings?: string[];
}

export default defineNuxtModule<NuxtSsrLitOptions>({
  meta: {
    name,
    version,
    configKey: "ssrLit"
  },
  defaults: {
    litElementPrefix: [],
    suppressedWarnings: []
  },
  async setup(options, nuxt) {
    nuxt.options.nitro.moduleSideEffects = nuxt.options.nitro.moduleSideEffects || [];
    nuxt.options.nitro.moduleSideEffects.push("@lit-labs/ssr/lib/render-lit-html.js");

    // Under strict node_modules layouts (e.g. pnpm), @vue/server-renderer gets bundled as CJS,
    // emitting `import require$$0 from "vue"` and crashing SSR with "vue ... no default export". #176
    nuxt.options.vite.ssr = nuxt.options.vite.ssr || {};
    const ssrExternal = nuxt.options.vite.ssr.external;
    if (Array.isArray(ssrExternal)) {
      if (!ssrExternal.includes("@vue/server-renderer")) {
        ssrExternal.push("@vue/server-renderer");
      }
    } else if (ssrExternal === undefined) {
      nuxt.options.vite.ssr.external = ["@vue/server-renderer"];
    }

    const { resolve, resolvePath } = createResolver(import.meta.url);

    addPlugin(resolve("./runtime/plugins/antiFouc.server"));
    addPlugin(resolve("./runtime/plugins/polyfill.client"));
    const hydrateSupportPlugin = await resolvePath("./runtime/plugins/hydrateSupport.client", {
      extensions: [".js", ".mjs", ".ts"]
    });
    addPlugin(hydrateSupportPlugin);
    addVitePlugin(
      litElementHydrateSupport({
        importer: hydrateSupportPlugin,
        sourcemap: !!nuxt.options.sourcemap.client
      })
    );

    await addComponent({
      name: "LitWrapper",
      filePath: resolve("./runtime/components/LitWrapper.vue")
    });

    await addComponent({
      name: "LitWrapperClient",
      filePath: resolve("./runtime/components/LitWrapperClient")
    });

    await addComponent({
      name: "LitWrapperServer",
      filePath: resolve("./runtime/components/LitWrapperServer")
    });

    const isCustomElement = nuxt.options.vue.compilerOptions.isCustomElement || (() => false);
    nuxt.options.vue.compilerOptions.isCustomElement = (tag) =>
      (Array.isArray(options.litElementPrefix)
        ? options.litElementPrefix.some((p) => tag.startsWith(p))
        : tag.startsWith(options.litElementPrefix)) || isCustomElement(tag);

    if (nuxt.options.dev || nuxt.options.test) {
      addVitePlugin(supressLitWarnings(options.suppressedWarnings));
    }

    addVitePlugin(
      autoLitWrapper({
        litElementPrefix: options.litElementPrefix,
        sourcemap: !!nuxt.options.sourcemap.server || !!nuxt.options.sourcemap.client
      })
    );
  }
});
