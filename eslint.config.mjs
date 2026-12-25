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
  // Every picture is saved at the size it is shown at (see scripts/draw-pictures.mjs), so none needs next/image.
  { rules: { "@next/next/no-img-element": "off" } },
];

export default eslintConfig;
