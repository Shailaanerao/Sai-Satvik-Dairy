
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,

  globalIgnores([
    // Root Next.js generated files
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",

    // Dependencies
    "node_modules/**",

    // Separate admin portal
    "admin-portal/**",

    // Other generated files
    "coverage/**",
    "dist/**",
  ]),
]);

export default eslintConfig;
