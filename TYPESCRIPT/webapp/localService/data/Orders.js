/* Mock logic for the entity set Orders of the local OData V4 service.
   The fe-mockserver middleware in ui5.yaml loads it next to Orders.json.
   It rejects a currency that the backend does not support, a check the
   client cannot make from the metadata. */
const SupportedCurrencies = ["EUR", "USD"];

module.exports = {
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
	}
};
