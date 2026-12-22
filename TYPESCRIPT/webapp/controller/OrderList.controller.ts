import type { ListBase$UpdateFinishedEvent } from "sap/m/ListBase";
import type { ListItemBase$PressEvent } from "sap/m/ListItemBase";
import type Title from "sap/m/Title";
import type Context from "sap/ui/model/odata/v4/Context";
import BaseController from "com/serhatmercan/orders/controller/BaseController";

/**
 * @name com.serhatmercan.orders.controller.OrderList
 */
export default class OrderList extends BaseController {
	public onUpdateFinishedOrders(event: ListBase$UpdateFinishedEvent): void {
		const total = event.getParameter("total") ?? 0;

		(this.byId("OrdersTitle") as Title).setText(this.getText("ordersCount", [total]));
	}

	public onPressOrder(event: ListItemBase$PressEvent): void {
		const context = event.getSource().getBindingContext() as Context;
		const orderId = context.getProperty("OrderID") as string;

		this.getRouter().navTo("Order", { orderId: encodeURIComponent(orderId) });
	}
}
