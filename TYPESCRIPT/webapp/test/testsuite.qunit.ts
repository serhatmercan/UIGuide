import type { SuiteConfiguration } from "sap/ui/test/starter/config";

export default {
	name: "QUnit test suite for the orders app",
	defaults: {
		page: "ui5://test-resources/com/serhatmercan/orders/Test.qunit.html?testsuite={suite}&test={name}",
		qunit: {
			version: 2
		},
		ui5: {
			theme: "sap_horizon"
		},
		loader: {
			paths: {
				"com/serhatmercan/orders": "../"
			}
		}
	},
	tests: {
		"unit/unitTests": {
			title: "Orders: unit tests"
		},
		"integration/opaTests": {
			title: "Orders: integration tests"
		}
	}
} satisfies SuiteConfiguration;
