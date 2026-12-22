import Messaging from "sap/ui/core/Messaging";
import type { Route$PatternMatchedEvent } from "sap/ui/core/routing/Route";
import type Context from "sap/ui/model/odata/v4/Context";
import ODataUtils from "sap/ui/model/odata/v4/ODataUtils";
import BaseController from "com/serhatmercan/orders/controller/BaseController";

/**
 * @name com.serhatmercan.orders.controller.Order
 */
export default class Order extends BaseController {
	public onInit(): void {
		this.getRouter().getRoute("Order")?.attachPatternMatched((event) => void this.onPatternMatched(event));
	}

	private async onPatternMatched(event: Route$PatternMatchedEvent): Promise<void> {
		const { orderId } = event.getParameter("arguments") as { orderId: string };
		const key = ODataUtils.formatLiteral(decodeURIComponent(orderId), "Edm.String");
		const view = this.getView();

		Messaging.removeAllMessages();
		view?.bindElement({ path: `/Orders(${key})` });
		try {
			const order: unknown = await (view?.getBindingContext() as Context).requestObject();

			if (!order) {
				this.showNotFound();
			}
		} catch (error) {
			if ((error as { status?: number }).status === 404) {
				Messaging.removeAllMessages();
				this.showNotFound();
			} else {
				this.showError(error);
			}
		}
	}

	private showNotFound(): void {
		void this.getRouter().getTargets()?.display("NotFound");
	}
}
