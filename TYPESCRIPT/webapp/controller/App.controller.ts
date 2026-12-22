import BaseController from "com/serhatmercan/orders/controller/BaseController";
import type Component from "com/serhatmercan/orders/Component";

/**
 * @name com.serhatmercan.orders.controller.App
 */
export default class App extends BaseController {
	public onInit(): void {
		const component = this.getOwnerComponent() as Component;

		this.getView()?.addStyleClass(component.getContentDensityClass());
	}
}
