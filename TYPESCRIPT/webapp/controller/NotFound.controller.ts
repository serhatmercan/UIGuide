import BaseController from "com/serhatmercan/orders/controller/BaseController";

/**
 * @name com.serhatmercan.orders.controller.NotFound
 */
export default class NotFound extends BaseController {
	public onPressOrderList(): void {
		this.getRouter().navTo("OrderList", {}, true);
	}
}
