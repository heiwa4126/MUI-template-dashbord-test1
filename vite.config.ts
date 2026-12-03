import react from "@vitejs/plugin-react";
import { minify } from "html-minifier-next";
import { defineConfig, loadEnv, lazyPlugins, type ConfigEnv, type Plugin } from "vite-plus";

const htmlMinifyPlugin: Plugin = {
  name: "html-minifier-next",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html) {
      return minify(html, {
        removeComments: true,
        collapseWhitespace: true,
        collapseBooleanAttributes: true,
        removeAttributeQuotes: false,
        removeEmptyAttributes: true,
        minifyCSS: true,
        minifyJS: true,
        minifyURLs: true,
      });
    },
  },
};

// https://vitejs.dev/config/
export default ({ mode }: ConfigEnv) => {
  // Load app-level env vars to node-level env vars.
  process.env = { ...process.env, ...loadEnv(mode, process.cwd()) };

  return defineConfig({
    staged: {
      "*": "vp check --fix",
    },
    fmt: {},
    lint: {
      jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
      rules: { "vite-plus/prefer-vite-plus-imports": "error" },
      options: { typeAware: true, typeCheck: true },
    },
    plugins: lazyPlugins(() => [react(), htmlMinifyPlugin]),
    base: process.env.VITE_BASE_URL || "/",
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: "r", test: /node_modules[\\/](react|react-dom)([\\/]|$)/ },
              { name: "c", test: /node_modules[\\/]recharts([\\/]|$)/ },
              { name: "e", test: /node_modules[\\/]@emotion[\\/](react|styled)([\\/]|$)/ },
              { name: "m", test: /node_modules[\\/]@mui[\\/](material|icons-material)([\\/]|$)/ },
            ],
          },
        },
      },
    },
  });
};
