import OrderRules from "com/serhatmercan/orders/model/OrderRules";

QUnit.module("OrderRules");

QUnit.test("reports customer and currency of an empty order", (assert) => {
	assert.deepEqual(OrderRules.getMissingFields({}), ["CustomerName", "Currency"]);
});

QUnit.test("reports customer and currency when there is no order", (assert) => {
	assert.deepEqual(OrderRules.getMissingFields(undefined), ["CustomerName", "Currency"]);
	assert.deepEqual(OrderRules.getMissingFields(null), ["CustomerName", "Currency"]);
});

QUnit.test("treats null and empty strings as missing", (assert) => {
	assert.deepEqual(OrderRules.getMissingFields({ CustomerName: null, Currency: "" }), ["CustomerName", "Currency"]);
});

QUnit.test("treats whitespace as missing", (assert) => {
	assert.deepEqual(OrderRules.getMissingFields({ CustomerName: "  ", Currency: "\t" }), ["CustomerName", "Currency"]);
});

QUnit.test("accepts a complete order", (assert) => {
	assert.deepEqual(OrderRules.getMissingFields({ CustomerName: "Customer 1", Currency: "EUR", NetAmount: "120.50" }), []);
});

QUnit.test("accepts an order without a net amount", (assert) => {
	const order = { CustomerName: "Customer 1", Currency: "EUR" };

	assert.deepEqual(OrderRules.getMissingFields(order), []);
	assert.deepEqual(OrderRules.getMissingFields({ ...order, NetAmount: null }), []);
	assert.deepEqual(OrderRules.getMissingFields({ ...order, NetAmount: " " }), []);
});

QUnit.test("accepts a net amount of zero", (assert) => {
	const order = { CustomerName: "Customer 1", Currency: "EUR" };

	assert.deepEqual(OrderRules.getMissingFields({ ...order, NetAmount: "0" }), []);
	assert.deepEqual(OrderRules.getMissingFields({ ...order, NetAmount: "0.00" }), []);
	assert.deepEqual(OrderRules.getMissingFields({ ...order, NetAmount: 0 }), []);
});

QUnit.test("reports a negative net amount", (assert) => {
	const order = { CustomerName: "Customer 1", Currency: "EUR" };

	assert.deepEqual(OrderRules.getMissingFields({ ...order, NetAmount: "-0.01" }), ["NetAmount"]);
	assert.deepEqual(OrderRules.getMissingFields({ ...order, NetAmount: -5 }), ["NetAmount"]);
});

QUnit.test("reports a net amount that is not a number", (assert) => {
	assert.deepEqual(OrderRules.getMissingFields({ CustomerName: "Customer 1", Currency: "EUR", NetAmount: "abc" }), ["NetAmount"]);
});

QUnit.test("reports every field in a fixed order", (assert) => {
	assert.deepEqual(OrderRules.getMissingFields({ CustomerName: "", Currency: null, NetAmount: "-1" }), ["CustomerName", "Currency", "NetAmount"]);
});
