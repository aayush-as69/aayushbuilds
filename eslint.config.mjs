import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
});

const eslintConfig = [
  // ESLint skips .jsx files unless they are named here.
  { files: ["**/*.{js,jsx,mjs}"] },
  {
    ignores: ["node_modules/**", ".next/**", "out/**", "public/**"],
  },
  ...compat.extends("next/core-web-vitals"),
];

export default eslintConfig;
