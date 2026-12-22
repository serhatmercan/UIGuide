import Device from "sap/ui/Device";
import Messaging from "sap/ui/core/Messaging";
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

	public init(): void {
		super.init();
		this.setModel(Messaging.getMessageModel(), "message");
		this.getRouter().initialize();
	}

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
