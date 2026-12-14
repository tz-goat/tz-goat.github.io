import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import maxClassnameLength from "./rules/max-classname-length.mjs";

/**
 * 注册本地自定义规则，供 Flat Config 通过 `pluginName/ruleName` 方式启用。
 */
const localRulesPlugin = {
  meta: {
    name: "local-rules",
  },
  rules: {
    "max-classname-length": maxClassnameLength,
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: {
      local: localRulesPlugin,
    },
    rules: {
      curly: ["error", "all"],
      "local/max-classname-length": [
        "warn",
        { maxUtilityCount: 14, maxCharLength: 200 },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
