import js from "@eslint/js";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["dist/**", "node_modules/**", ".vite/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "simple-import-sort": simpleImportSort },
    rules: {
      // Order: side-effect imports, packages, @/ aliases, then ./ relative.
      // `npm run lint:fix` sorts them automatically.
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": "error",
      "sort-imports": "off",
    },
  },
  {
    // Util functions are arrow function expressions (see AGENTS.md).
    files: ["src/utils/**/*.ts", "src/test/testUtils.ts"],
    ignores: ["**/*.test.ts"],
    rules: { "func-style": ["error", "expression"] },
  },
);
