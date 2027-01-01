import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The poster stills are pre-rendered WebP files placed by the layout (absolute,
    // object-fit) and faded out once WebGL is live; next/image adds nothing here. The same goes for
    // the pictures of Thock on the keyboard page, which a script swaps while he is out of them.
    files: ["src/ui/**/*.tsx", "src/keyboard/ui/**/*.tsx"],
    rules: { "@next/next/no-img-element": "off" },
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
