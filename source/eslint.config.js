import { createRequire } from "node:module";

const requireFromWeb = createRequire(
  new URL("./frontend/package.json", import.meta.url),
);

function resolveDefault(moduleValue) {
  return moduleValue.default ?? moduleValue;
}

const js = resolveDefault(requireFromWeb("@eslint/js"));
const globals = resolveDefault(requireFromWeb("globals"));
const reactHooks = resolveDefault(requireFromWeb("eslint-plugin-react-hooks"));
const reactRefresh = resolveDefault(
  requireFromWeb("eslint-plugin-react-refresh"),
);

export default [
  {
    ignores: [
      "dist/**",
      "node_modules/**",
      "backend/.tmp/**",
    ],
  },
  js.configs.recommended,
  {
    files: ["frontend/src/**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      sourceType: "module",
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^[A-Z_]",
        },
      ],
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
    },
  },
  {
    files: ["scripts/**/*.{js,mjs}", "frontend/*.config.js", "*.config.js"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      sourceType: "module",
    },
  },
  {
    files: ["backend/wwwroot/admin/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: globals.browser,
      sourceType: "module",
    },
  },
];
