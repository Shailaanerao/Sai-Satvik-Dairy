import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,

  {
    rules: {
      // Existing admin pages load data through useEffect.
      // Keep other React Hooks checks enabled.
      "react-hooks/set-state-in-effect": "off",
    },
  },

  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "node_modules/**",
    "coverage/**",
    "dist/**",

    // Do not lint the old products backup file.
    "**/*.backup.js",
  ]),
]);

export default eslintConfig;