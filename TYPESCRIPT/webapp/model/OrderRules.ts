export type OrderField = "CustomerName" | "Currency" | "NetAmount";

export interface OrderData {
	CustomerName?: string | null;
	Currency?: string | null;
	NetAmount?: string | number | null;
}

const RequiredFields = ["CustomerName", "Currency"] as const;

function isEmpty(value: string | number | null | undefined): boolean {
	return value === undefined || value === null || String(value).trim() === "";
}

export default {
	// Edm.Decimal arrives as a string; an amount that is set must be a number of zero or more
	getMissingFields(order?: OrderData | null): OrderField[] {
		const missingFields: OrderField[] = RequiredFields.filter((field) => isEmpty(order?.[field]));
		const amount = order?.NetAmount;

		if (!isEmpty(amount) && !(Number(amount) >= 0)) {
			missingFields.push("NetAmount");
		}
		return missingFields;
	}
};
