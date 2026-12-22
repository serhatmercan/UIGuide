/* Mock logic for the entity set Items of the local OData V4 service.
   The backend assigns the item number, in steps of 10 per order; the
   mock server has already filled a generated key into the new entry. */
module.exports = {
	async addEntry(mockEntry, odataRequest) {
		const items = await this.base.getAllEntries(odataRequest);
		const numbers = items
			.filter((item) => item.OrderID === mockEntry.OrderID)
			.map((item) => Number(item.ItemID))
			.filter((number) => !Number.isNaN(number));

		mockEntry.ItemID = String(Math.max(0, ...numbers) + 10).padStart(6, "0");
		return this.base.addEntry(mockEntry, odataRequest);
	}
};
