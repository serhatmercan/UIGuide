import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
	{ ignores: ["dist/**", "node_modules/**"] },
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
		files: ["webapp/localService/**/*.js"],
		extends: [tseslint.configs.disableTypeChecked],
		languageOptions: {
			sourceType: "commonjs",
			globals: {
				module: "writable",
				require: "readonly"
			}
		}
	}
);
