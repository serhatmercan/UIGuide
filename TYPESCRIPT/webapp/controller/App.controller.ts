import Controller from "sap/ui/core/mvc/Controller";
import type Component from "com/serhatmercan/orders/Component";

/**
 * @name com.serhatmercan.orders.controller.App
 */
export default class App extends Controller {
	public onInit(): void {
		const component = this.getOwnerComponent() as Component;

		this.getView()?.addStyleClass(component.getContentDensityClass());
	}
}
