// Legacy Pattern: sap.ui.controller() (deprecated since 1.56) — use Controller.extend(), see UI Rule 1.2
sap.ui.controller("com.serhatmercan.ext.controller.ObjectPageExt", {

	onGoToExternalPage(oEvent) {
		// Legacy Pattern: getService("CrossApplicationNavigation") (deprecated since 1.120) — use getServiceAsync("Navigation"), see UI Rule 14.4
		const oService = sap.ushell.Container.getService("CrossApplicationNavigation");
		const sID = oEvent.getSource().getBindingContext().getProperty("ID");

		oService.toExternal({
			target: {
				semanticObject: "SM_FIORI_APP",
				action: "display"
			},
			params: { sID }
		});
	}

});