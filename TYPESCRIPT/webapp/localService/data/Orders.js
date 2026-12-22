/* Mock logic for the entity set Orders of the local OData V4 service.
   The fe-mockserver middleware in ui5.yaml loads it next to Orders.json.
   It assigns the order number, approves an order once, and rejects a
   currency that the backend does not support: checks the client cannot
   make from the metadata. */
const SupportedCurrencies = ["EUR", "USD"];
const StatusApproved = "A";

module.exports = {
	async addEntry(mockEntry, odataRequest) {
		const orders = await this.base.getAllEntries(odataRequest);
		const numbers = orders.map((order) => Number(order.OrderID)).filter((number) => !Number.isNaN(number));

		mockEntry.OrderID = String(Math.max(0, ...numbers) + 1).padStart(10, "0");
		return this.base.addEntry(mockEntry, odataRequest);
	},

	onBeforeUpdateEntry(keyValues, updatedData) {
		if (updatedData.Currency !== undefined && !SupportedCurrencies.includes(updatedData.Currency)) {
			const message = `Currency ${updatedData.Currency} is not supported. Use ${SupportedCurrencies.join(" or ")}.`;

			this.throwError(message, 400, {
				error: {
					code: "ORDERS/CURRENCY_NOT_SUPPORTED",
					message,
					target: "Currency"
				}
			});
		}
	},

	async executeAction(actionDefinition, actionData, keys, odataRequest) {
		if (actionDefinition.name !== "Approve") {
			this.throwError(`Action ${actionDefinition.name} is not mocked.`, 501);
		}

		const [order] = await this.base.fetchEntries(keys, odataRequest);

		if (order.Status === StatusApproved) {
			const message = `Order ${order.OrderID} is already approved.`;

			this.throwError(message, 400, {
				error: {
					code: "ORDERS/ALREADY_APPROVED",
					message
				}
			});
		}
		await this.base.updateEntry(keys, { Status: StatusApproved, Comment: actionData.Comment ?? "" }, odataRequest);
		return (await this.base.fetchEntries(keys, odataRequest))[0];
	}
};
