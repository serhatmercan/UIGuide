import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
	{ ignores: ["dist/**", "node_modules/**", "report/**"] },
	js.configs.recommended,
	tseslint.configs.recommendedTypeChecked,
	{
		languageOptions: {
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname
			}
		}
	},
	{
		files: ["**/*.mjs"],
		extends: [tseslint.configs.disableTypeChecked]
	},
	{
		files: ["webapp/localService/**/*.js", "**/*.cjs"],
		extends: [tseslint.configs.disableTypeChecked],
		languageOptions: {
			sourceType: "commonjs",
			globals: {
				module: "writable",
				process: "readonly",
				require: "readonly"
			}
		},
		rules: {
			"@typescript-eslint/no-require-imports": "off"
		}
	}
);
