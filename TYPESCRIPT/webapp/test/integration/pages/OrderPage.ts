import type Input from "sap/m/Input";
import type Title from "sap/m/Title";
import type UI5Element from "sap/ui/core/Element";
import Opa5 from "sap/ui/test/Opa5";

const viewName = "com.serhatmercan.orders.view.Order";

export default class OrderPage extends Opa5 {
	// Assertions
	// The list page stores the pressed order while the queue runs, so read it there too
	iShouldSeeThePressedOrder() {
		const getOrderId = () => (Opa5.getContext() as { orderId?: string }).orderId;

		return this.waitFor({
			id: "OrderTitle",
			viewName,
			matchers: (control: UI5Element) => (control as Title).getText() === getOrderId(),
			success: () => Opa5.assert.ok(true, `The title shows order ${getOrderId()}`),
			errorMessage: "The title does not show the pressed order"
		});
	}

	iShouldSeeTheNewOrder(customerName: string) {
		return this.waitFor({
			id: "OrderTitle",
			viewName,
			matchers: (control: UI5Element) => {
				const orderId = (control as Title).getText();

				return orderId !== "" && Opa5.getHashChanger().getHash() === `orders/${orderId}`;
			},
			success: (control: UI5Element | UI5Element[]) => {
				Opa5.assert.ok(true, `The title and the hash show the new order ${(control as Title).getText()}`);
				this.waitFor({
					id: "CustomerName",
					viewName,
					matchers: (control: UI5Element) => (control as Input).getValue() === customerName,
					success: () => Opa5.assert.ok(true, `The order belongs to ${customerName}`),
					errorMessage: "The new order shows another customer"
				});
			},
			errorMessage: "The title or the hash does not show a new order"
		});
	}
}
