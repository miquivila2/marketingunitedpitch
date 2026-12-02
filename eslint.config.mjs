import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored Oblivion design system (copied from the Oblivion Morphed Shell canvas; see public/oblivion/MANIFEST.json).
    "public/oblivion/**",
    "components/oblivion/vendor/**",
    // Kokonut UI (MIT), added with shadcn; kept as upstream wrote it apart from two label props.
    "components/kokonutui/**",
    // Stageshow (MIT, benjitaylor/skills): the skill and its kit, kept as upstream wrote them. Our demos live in components/stageshow/shows.
    ".claude/skills/stageshow/**",
    "components/stageshow/kit/**",
  ]),
]);

export default eslintConfig;
