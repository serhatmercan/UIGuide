import type Table from "sap/m/Table";
import type UI5Element from "sap/ui/core/Element";
import type Context from "sap/ui/model/odata/v4/Context";
import Opa5 from "sap/ui/test/Opa5";
import EnterText from "sap/ui/test/actions/EnterText";
import Press from "sap/ui/test/actions/Press";
import AggregationFilled from "sap/ui/test/matchers/AggregationFilled";

const viewName = "com.serhatmercan.orders.view.OrderList";

export default class OrderListPage extends Opa5 {
	// Actions
	iPressTheFirstOrder() {
		return this.waitFor({
			id: "Orders",
			viewName,
			matchers: new AggregationFilled({ name: "items" }),
			actions: (control: UI5Element | null) => {
				const item = (control as Table).getItems()[0];

				(Opa5.getContext() as { orderId?: string }).orderId = (item.getBindingContext() as Context).getProperty("OrderID") as string;
				new Press().executeOn(item);
			},
			errorMessage: "The order list shows no order"
		});
	}

	iPressCreate() {
		return this.waitFor({
			id: "CreateButton",
			viewName,
			actions: new Press(),
			errorMessage: "Did not find the Create button"
		});
	}

	iEnterTheCustomerName(customerName: string) {
		return this.waitFor({
			id: "NewCustomerName",
			viewName,
			actions: new EnterText({ text: customerName }),
			errorMessage: "Did not find the customer field of the CreateOrder dialog"
		});
	}

	iPressSaveInTheDialog() {
		return this.waitFor({
			id: "CreateOrderSaveButton",
			viewName,
			actions: new Press(),
			errorMessage: "Did not find the Save button of the CreateOrder dialog"
		});
	}

	// Assertions
	iShouldSeeTheOrders() {
		return this.waitFor({
			id: "Orders",
			viewName,
			matchers: new AggregationFilled({ name: "items" }),
			success: () => Opa5.assert.ok(true, "The order list shows orders"),
			errorMessage: "The order list shows no order"
		});
	}
}
