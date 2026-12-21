import Device from "sap/ui/Device";
import UIComponent from "sap/ui/core/UIComponent";

/**
 * @name com.serhatmercan.orders.Component
 */
export default class Component extends UIComponent {
	public static metadata = {
		manifest: "json",
		interfaces: ["sap.ui.core.IAsyncContentCreation"]
	};

	private contentDensityClass?: string;

	public getContentDensityClass(): string {
		if (this.contentDensityClass === undefined) {
			const bodyClasses = document.body.classList;

			if (bodyClasses.contains("sapUiSizeCozy") || bodyClasses.contains("sapUiSizeCompact")) {
				this.contentDensityClass = "";
			} else if (!Device.support.touch) {
				this.contentDensityClass = "sapUiSizeCompact";
			} else {
				this.contentDensityClass = "sapUiSizeCozy";
			}
		}
		return this.contentDensityClass;
	}
}
